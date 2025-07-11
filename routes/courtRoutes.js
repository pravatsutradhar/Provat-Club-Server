const express = require('express');
const { getCourts, addCourt, updateCourt, deleteCourt } = require('../controllers/courtController');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware'); // Will use later for admin routes

const router = express.Router();

router.route('/').get(getCourts); // Public route for now

// Admin routes (will be uncommented and protected later)
// router.route('/').post(protect, authorizeRoles('admin'), addCourt);
// router.route('/:id')
//   .put(protect, authorizeRoles('admin'), updateCourt)
//   .delete(protect, authorizeRoles('admin'), deleteCourt);

module.exports = router;