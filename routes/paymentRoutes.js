const express = require('express');
const { createPayment, getPaymentHistory, getAllPayments } = require('../controllers/paymentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Member/User routes
router.route('/').post(protect, createPayment); // Process payment and confirm booking
router.route('/my').get(protect, getPaymentHistory); // Get user's payment history

// Admin routes
router.route('/admin').get(protect, authorizeRoles('admin'), getAllPayments); // Get all payments for admin

module.exports = router;