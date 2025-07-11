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
        type: [String], // Array of time strings, e.g., ["09:00 AM - 10:00 AM", "10:00 AM - 11:00 AM"]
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
    // We can add a field to store court's price at the time of booking
    // This helps if court price changes in future, booked price is retained
    pricePerSessionAtBooking: {
        type: Number,
        required: true
    },
    // Adding duration per slot (e.g., 60 minutes) to easily calculate total price
    // Or we assume pricePerSession is for a fixed slot duration
}, {
    timestamps: true // Adds createdAt and updatedAt timestamps
});

// Middleware to calculate total price before saving
bookingSchema.pre('save', function(next) {
    if (this.isModified('selectedSlots') || this.isModified('pricePerSessionAtBooking')) {
        // Assuming each selected slot is equivalent to one session
        this.totalPrice = this.selectedSlots.length * this.pricePerSessionAtBooking;
    }
    next();
});

module.exports = mongoose.model('Booking', bookingSchema);