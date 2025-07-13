const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    booking: {
        type: mongoose.Schema.ObjectId,
        ref: 'Booking',
        required: true,
        unique: true // A booking should only have one successful payment record
    },
    amount: { // Original amount of the booking(s) before any discounts
        type: Number,
        required: [true, 'Payment amount is required'],
        min: [0, 'Amount cannot be negative']
    },
    couponUsed: {
        type: String, // Store the code of the coupon used, if any
        default: null
    },
    discountAmount: { // The amount deducted due to coupon
        type: Number,
        default: 0
    },
    finalAmount: { // The actual amount paid after discounts
        type: Number,
        required: [true, 'Final amount is required'],
        min: [0, 'Final amount cannot be negative']
    },
    paymentDate: {
        type: Date,
        default: Date.now
    },
    transactionId: { // ID from the payment gateway
        type: String,
        unique: true, // Assuming transaction IDs are unique per payment (not globally necessarily, but fine for this scope)
        required: [true, 'Transaction ID is required']
    },
    paymentMethod: {
        type: String,
        enum: ['Credit Card', 'Debit Card', 'Mobile Banking', 'Bank Transfer', 'Other'],
        required: [true, 'Payment method is required']
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);