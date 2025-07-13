const express = require('express');
const { createBooking, getMyBookings, cancelBooking, getBookingRequests, updateBookingStatus, getConfirmedBookings, getMyApprovedBookings, getMyConfirmedBookings, updateBookingToPaidAndConfirmed } = require('../controllers/bookingController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// User/Member routes
router.route('/').post(protect, createBooking);
router.route('/my').get(protect, getMyBookings);
router.route('/:id/cancel').put(protect, cancelBooking);
router.route('/my/approved').get(protect, authorizeRoles('member', 'admin'), getMyApprovedBookings); // Protected
router.route('/my/confirmed').get(protect, authorizeRoles('member', 'admin'), getMyConfirmedBookings); // Protected
// updateBookingToPaidAndConfirmed should be linked to the payment endpoint, not directly a booking endpoint
// As per discussion, paymentController will call this internally after successful payment.
// So, this is likely redundant here as a direct route unless needed for specific admin flow.
// router.route('/:id/pay-confirm').put(protect, authorizeRoles('member', 'admin'), updateBookingToPaidAndConfirmed); // This route is not needed, handled by PaymentController

// Admin routes
router.route('/admin/requests').get(protect, authorizeRoles('admin'), getBookingRequests);
router.route('/admin/status/:id').put(protect, authorizeRoles('admin'), updateBookingStatus);
router.route('/admin/confirmed').get(protect, authorizeRoles('admin'), getConfirmedBookings);

module.exports = router;