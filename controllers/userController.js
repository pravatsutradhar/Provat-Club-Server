const User = require('../models/User');
const Booking = require('../models/Booking'); // To handle cascading deletes if a user is deleted

// @desc    Get all users (Admin only route in future)
// @route   GET /api/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
    try {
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
        const user = await User.findById(req.user.id);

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
            res.status(404).json({ success: false, message: 'User profile not found.' });
        }
    } catch (error) {
        console.error('Error fetching user profile:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching user profile.' });
    }
};

// @desc    Update current logged in user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        if (req.body.name) user.name = req.body.name;
        if (req.body.image) user.image = req.body.image;
        // Add more fields as needed
        await user.save();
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
    } catch (error) {
        console.error('Error updating user profile:', error.message);
        res.status(500).json({ success: false, message: 'Server error updating user profile.' });
    }
};

// NEW: @desc Delete a user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        // Prevent admin from deleting themselves or other admins accidentally
        if (user.role === 'admin' && req.user.id !== user._id.toString()) {
             return res.status(403).json({ success: false, message: 'Cannot delete another admin account.' });
        }
         if (user.role === 'admin' && req.user.id === user._id.toString()) {
             return res.status(400).json({ success: false, message: 'Cannot delete your own admin account. Please ask another admin.' });
        }

        // Optional: Remove associated bookings/payments or reassign them
        // For simplicity, we'll just delete the user, and associated bookings
        // will remain in DB linked to a non-existent user (can be handled by more complex logic)
        // Or you can delete them:
        await Booking.deleteMany({ user: user._id }); // Delete all bookings associated with this user
        // You might also delete related payments here depending on business logic

        await user.deleteOne(); // Use deleteOne() on the document instance

        res.status(200).json({ success: true, message: 'User deleted successfully.', data: {} });

    } catch (error) {
        console.error('Error deleting user:', error.message);
        res.status(500).json({ success: false, message: 'Server error deleting user.' });
    }
};