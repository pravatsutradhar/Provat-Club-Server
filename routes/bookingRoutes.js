const express = require('express');
const { createBooking, getMyBookings, cancelBooking, getBookingRequests, updateBookingStatus, getConfirmedBookings } = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware'); // Import auth middleware

const router = express.Router();

// User/Member routes
router.route('/').post(protect, createBooking); // Protected for logged-in users

// Future: User/Member dashboard routes
// router.route('/my').get(protect, getMyBookings);
// router.route('/:id/cancel').put(protect, cancelBooking);

// Future: Admin routes
// router.route('/admin').get(protect, authorizeRoles('admin'), getBookingRequests);
// router.route('/:id/status').put(protect, authorizeRoles('admin'), updateBookingStatus);
// router.route('/confirmed').get(protect, authorizeRoles('admin'), getConfirmedBookings);

module.exports = router;