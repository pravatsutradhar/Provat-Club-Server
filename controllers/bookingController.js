const Booking = require('../models/Booking');
const Court = require('../models/Court');
const User = require('../models/User'); // Required to check user existence or info

// Helper function to validate time slots (e.g., ensure they are valid times)
const isValidTimeSlot = (slot) => {
    // A more robust validation would check format like "HH:MM AM/PM - HH:MM AM/PM"
    // For now, a simple non-empty string check
    return typeof slot === 'string' && slot.trim() !== '';
};

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (User)
exports.createBooking = async (req, res) => {
    const { courtId, selectedSlots, bookingDate } = req.body;
    const userId = req.user.id; // Get user ID from authenticated request (assuming JWT protection)

    // Basic validation
    if (!courtId || !selectedSlots || selectedSlots.length === 0 || !bookingDate) {
        return res.status(400).json({ success: false, message: 'Please provide court, slots, and date' });
    }

    // Validate if slots are in a valid format
    if (!Array.isArray(selectedSlots) || !selectedSlots.every(isValidTimeSlot)) {
        return res.status(400).json({ success: false, message: 'Invalid session slots format' });
    }

    try {
        // 1. Check if court exists and get its price
        const court = await Court.findById(courtId);
        if (!court) {
            return res.status(404).json({ success: false, message: 'Court not found' });
        }

        // 2. Check for overlapping bookings for the selected court, date, and slots
        // This is a simplified check. A robust system would track court availability minute-by-minute.
        const existingBookings = await Booking.find({
            court: courtId,
            bookingDate: new Date(bookingDate), // Match exact date
            status: { $in: ['pending', 'approved', 'confirmed'] } // Consider these statuses as occupied
        });

        const requestedSlots = new Set(selectedSlots);
        const overlapFound = existingBookings.some(booking =>
            booking.selectedSlots.some(existingSlot => requestedSlots.has(existingSlot))
        );

        if (overlapFound) {
            return res.status(409).json({ success: false, message: 'Some selected slots are already booked for this date.' });
        }

        // 3. Create the booking
        const booking = await Booking.create({
            user: userId,
            court: courtId,
            selectedSlots,
            bookingDate: new Date(bookingDate),
            pricePerSessionAtBooking: court.pricePerSession, // Store price at time of booking
            totalPrice: selectedSlots.length * court.pricePerSession, // Calculate total price
            status: 'pending', // Default status
            paymentStatus: 'pending' // Default payment status
        });

        res.status(201).json({
            success: true,
            message: 'Booking request sent successfully! Awaiting admin approval.',
            data: booking
        });

    } catch (error) {
        console.error('Error creating booking:', error);
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error creating booking', error: error.message });
    }
};

// --- User/Member Dashboard functions (future implementation) ---
// @desc    Get bookings for authenticated user
// @route   GET /api/bookings/my
// @access  Private (User/Member)
exports.getMyBookings = async (req, res) => {
    // ... logic to get bookings by req.user.id ...
    res.status(501).json({ success: false, message: 'Get user bookings not implemented yet' });
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private (User/Member)
exports.cancelBooking = async (req, res) => {
    // ... logic to update booking status to cancelled ...
    res.status(501).json({ success: false, message: 'Cancel booking not implemented yet' });
};


// --- Admin functions (future implementation) ---
// @desc    Get all booking requests (for admin approval)
// @route   GET /api/bookings/admin
// @access  Private (Admin)
exports.getBookingRequests = async (req, res) => {
    // ... logic for admin to view pending bookings ...
    res.status(501).json({ success: false, message: 'Get booking requests not implemented yet' });
};

// @desc    Approve/Reject a booking
// @route   PUT /api/bookings/:id/status
// @access  Private (Admin)
exports.updateBookingStatus = async (req, res) => {
    // ... logic to change booking status to approved/rejected ...
    res.status(501).json({ success: false, message: 'Update booking status not implemented yet' });
};

// @desc    Get all confirmed bookings (for admin)
// @route   GET /api/bookings/confirmed
// @access  Private (Admin)
exports.getConfirmedBookings = async (req, res) => {
    // ... logic for admin to view confirmed bookings ...
    res.status(501).json({ success: false, message: 'Get confirmed bookings not implemented yet' });
};