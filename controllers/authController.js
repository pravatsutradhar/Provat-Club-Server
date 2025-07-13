const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Please enter all required fields (name, email, password).' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
        return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    try {
        // Create user (password hashing is handled by pre-save hook in User model)
        const user = await User.create({
            name,
            email,
            password,
            role: 'user', // Default role
        });

        if (user) {
            // Do not send the hashed password back
            res.status(201).json({
                success: true,
                message: 'Registration successful! You can now log in.',
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    image: user.image,
                },
                token: generateToken(user._id), // Optionally send token on registration if auto-login is desired
            });
        } else {
            res.status(400).json({ success: false, message: 'Invalid user data provided.' });
        }
    } catch (error) {
        console.error('Error during registration:', error.message);
        // Handle Mongoose validation errors for email format, minlength etc.
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Please enter both email and password.' });
    }

    try {
        // Explicitly select password because it has 'select: false' in schema
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials. Email not found.' });
        }

        // Check password
        const isMatch = await user.matchPassword(password); // Using the method defined in User model

        if (isMatch) {
            res.status(200).json({
                success: true,
                message: 'Login successful!',
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    image: user.image,
                },
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
        }
    } catch (error) {
        console.error('Error during login:', error.message);
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
};