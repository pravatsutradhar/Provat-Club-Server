const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Coupon code is required'],
        unique: true,
        trim: true,
        uppercase: true
    },
    discountPercentage: {
        type: Number,
        required: [true, 'Discount percentage is required'],
        min: [0, 'Discount cannot be negative'],
        max: [100, 'Discount cannot exceed 100%']
    },
    expirationDate: {
        type: Date,
        required: [true, 'Expiration date is required']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    usageLimit: { // Optional: how many times this coupon can be used overall
        type: Number,
        min: [0, 'Usage limit cannot be negative'],
        default: null // Null means no limit
    },
    usedCount: { // Tracks how many times it has been used
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Coupon', couponSchema);