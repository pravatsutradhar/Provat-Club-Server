const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    court: {
        type: mongoose.Schema.ObjectId,
        ref: 'Court',
        required: true
    },
    selectedSlots: {
        type: [String], // Array of time strings, e.g., ["09:00 AM - 10:00 AM"]
        required: [true, 'Please select at least one session slot']
    },
    bookingDate: {
        type: Date,
        required: [true, 'Please select a booking date']
    },
    totalPrice: {
        type: Number,
        required: [true, 'Total price is required'],
        min: [0, 'Total price cannot be negative']
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'confirmed', 'cancelled'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending'
    },
    pricePerSessionAtBooking: { // Store price at time of booking for historical accuracy
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

// Pre-save hook to ensure totalPrice is calculated
bookingSchema.pre('save', function(next) {
    // Only recalculate if selectedSlots or pricePerSessionAtBooking are modified
    // or if it's a new document (isNew) and totalPrice is not set
    if (this.isModified('selectedSlots') || this.isModified('pricePerSessionAtBooking') || (this.isNew && this.totalPrice === 0)) {
        this.totalPrice = this.selectedSlots.length * this.pricePerSessionAtBooking;
    }
    next();
});

module.exports = mongoose.model('Booking', bookingSchema);