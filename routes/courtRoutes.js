const express = require('express');
const { getCourts, addCourt, updateCourt, deleteCourt } = require('../controllers/courtController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware'); // Import middleware

const router = express.Router();

router.route('/').get(getCourts); // Public route for all users

// Admin routes (uncommented and protected)
router.route('/').post(protect, authorizeRoles('admin'), addCourt);
router.route('/:id')
  .put(protect, authorizeRoles('admin'), updateCourt)
  .delete(protect, authorizeRoles('admin'), deleteCourt);

module.exports = router;