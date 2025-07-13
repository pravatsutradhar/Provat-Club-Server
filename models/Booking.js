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
        type: [String],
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
    pricePerSessionAtBooking: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

// Pre-save hook to ensure totalPrice is calculated
bookingSchema.pre('save', function(next) {
    if (this.isModified('selectedSlots') || this.isModified('pricePerSessionAtBooking') || this.isNew) {
        // Ensure pricePerSessionAtBooking is available for calculation
        if (this.pricePerSessionAtBooking === undefined || this.pricePerSessionAtBooking === null) {
            // This case should ideally be caught by validation or earlier logic,
            // but as a fallback, prevent calculation if price is missing.
            // If `pricePerSessionAtBooking` is explicitly required, it will fail validation if not set.
            return next();
        }
        this.totalPrice = this.selectedSlots.length * this.pricePerSessionAtBooking;
    }
    next();
});

module.exports = mongoose.model('Booking', bookingSchema);