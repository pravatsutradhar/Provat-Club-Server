const express = require('express');
const { createBooking, getMyBookings, cancelBooking, getBookingRequests, updateBookingStatus, getConfirmedBookings } = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// User/Member routes
router.route('/').post(protect, createBooking); // Protected for logged-in users

// User/Member dashboard routes
router.route('/my').get(protect, getMyBookings); // Protected: Get bookings for the authenticated user
router.route('/:id/cancel').put(protect, cancelBooking); // Protected: Cancel a specific booking

// Admin routes (uncommented and protected)
router.route('/admin/requests').get(protect, authorizeRoles('admin'), getBookingRequests); // Get all pending/approved requests
router.route('/admin/status/:id').put(protect, authorizeRoles('admin'), updateBookingStatus); // Update status of a booking
router.route('/admin/confirmed').get(protect, authorizeRoles('admin'), getConfirmedBookings); // Get all confirmed bookings

module.exports = router;