const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Public (for now, will be admin only later)
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password'); // Exclude passwords
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};