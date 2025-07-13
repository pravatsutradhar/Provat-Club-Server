const User = require('../models/User');

// @desc    Get all users (Admin only route in future)
// @route   GET /api/users
// @access  Private (Admin) - Currently Public for easy testing
exports.getUsers = async (req, res) => {
    try {
        // Exclude password from results for all users
        const users = await User.find().select('-password');
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        console.error('Error fetching all users:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching users.' });
    }
};

// @desc    Get current logged in user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
    try {
        // req.user is populated by the protect middleware, which already selects -password
        const user = await User.findById(req.user.id); // No need for .select('-password') again

        if (user) {
            res.status(200).json({
                success: true,
                data: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    role: user.role,
                    registrationDate: user.registrationDate,
                    memberSince: user.memberSince
                }
            });
        } else {
            // This case should ideally not happen if protect middleware successfully ran
            res.status(404).json({ success: false, message: 'User profile not found.' });
        }
    } catch (error) {
        console.error('Error fetching user profile:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching user profile.' });
    }
};