const express = require('express');
const { getUsers, getUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware'); // Import protect middleware

const router = express.Router();

router.route('/').get(getUsers); // Public (for now, will be admin only later)
router.route('/profile').get(protect, getUserProfile); // Protected route for user's own profile

module.exports = router;