const Coupon = require('../models/Coupon');

exports.validateCoupon = async (req, res) => {
    const { code } = req.params;

    if (!code) {
        return res.status(400).json({ success: false, message: 'Coupon code is required.' });
    }

    try {
        const coupon = await Coupon.findOne({ code: code.toUpperCase() });

        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Coupon not found.' });
        }

        if (!coupon.isActive) {
            return res.status(400).json({ success: false, message: 'Coupon is inactive.' });
        }

        if (coupon.expirationDate && new Date() > coupon.expirationDate) {
            return res.status(400).json({ success: false, message: 'Coupon has expired.' });
        }

        if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({ success: false, message: 'Coupon has reached its usage limit.' });
        }

        res.status(200).json({
            success: true,
            message: 'Coupon is valid!',
            data: {
                code: coupon.code,
                discountPercentage: coupon.discountPercentage
            }
        });

    } catch (error) {
        console.error('Error validating coupon:', error.message);
        res.status(500).json({ success: false, message: 'Server error validating coupon.' });
    }
};

exports.getCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: coupons.length, data: coupons });
    } catch (error) {
        console.error('Error fetching coupons:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching coupons.' });
    }
};

exports.addCoupon = async (req, res) => {
    try {
        const newCoupon = await Coupon.create(req.body);
        res.status(201).json({ success: true, message: 'Coupon added successfully', data: newCoupon });
    } catch (error) {
        console.error('Error adding coupon:', error.message);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'A coupon with this code already exists.' });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error adding coupon.', error: error.message });
    }
};

exports.updateCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Coupon not found.' });
        }
        res.status(200).json({ success: true, message: 'Coupon updated successfully', data: coupon });
    } catch (error) {
        console.error('Error updating coupon:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error updating coupon.' });
    }
};

exports.deleteCoupon = async (req, res) => {
    try {
        const coupon = await Coupon.findById(req.params.id);
        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Coupon not found.' });
        }
        await coupon.deleteOne();
        res.status(200).json({ success: true, message: 'Coupon deleted successfully', data: {} });
    } catch (error) {
        console.error('Error deleting coupon:', error.message);
        res.status(500).json({ success: false, message: 'Server error deleting coupon.' });
    }
};