const express = require('express');
const { validateCoupon, getCoupons, addCoupon, updateCoupon, deleteCoupon } = require('../controllers/couponController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/validate/:code').get(validateCoupon); // Public or private based on app logic

// Admin routes for managing coupons
router.route('/')
    .get(protect, authorizeRoles('admin'), getCoupons)
    .post(protect, authorizeRoles('admin'), addCoupon);

router.route('/:id')
    .put(protect, authorizeRoles('admin'), updateCoupon)
    .delete(protect, authorizeRoles('admin'), deleteCoupon);

module.exports = router;