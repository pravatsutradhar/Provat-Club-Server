const express = require('express');
const { getUsers, getUserProfile, deleteUser, updateUserProfile } = require('../controllers/userController'); // Import deleteUser
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, authorizeRoles('admin'), getUsers); // Protected: Only admins can get all users
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.route('/:id').delete(protect, authorizeRoles('admin'), deleteUser); // New: Delete user by ID, protected for admin

module.exports = router;