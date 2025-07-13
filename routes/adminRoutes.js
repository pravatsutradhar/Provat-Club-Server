const express = require('express');
const { getDashboardStats } = require('../controllers/adminDashboardController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin Dashboard Stats
router.route('/stats').get(protect, authorizeRoles('admin'), getDashboardStats);

module.exports = router;