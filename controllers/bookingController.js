const Booking = require('../models/Booking');
const Court = require('../models/Court');
const User = require('../models/User');

// Helper function (from previous step, keep it)
const isValidTimeSlot = (slot) => {
    return typeof slot === 'string' && slot.trim() !== '';
};

// @desc    Create a new booking (keep this from previous step)
// @route   POST /api/bookings
// @access  Private (User)
exports.createBooking = async (req, res) => {
    const { courtId, selectedSlots, bookingDate } = req.body;
    const userId = req.user.id; // Get user ID from authenticated request

    if (!courtId || !selectedSlots || selectedSlots.length === 0 || !bookingDate) {
        return res.status(400).json({ success: false, message: 'Please provide court, slots, and date' });
    }
    if (!Array.isArray(selectedSlots) || !selectedSlots.every(isValidTimeSlot)) {
        return res.status(400).json({ success: false, message: 'Invalid session slots format' });
    }

    try {
        const court = await Court.findById(courtId);
        if (!court) {
            return res.status(404).json({ success: false, message: 'Court not found' });
        }

        const existingBookings = await Booking.find({
            court: courtId,
            bookingDate: new Date(bookingDate),
            status: { $in: ['pending', 'approved', 'confirmed'] }
        });

        const requestedSlots = new Set(selectedSlots);
        const overlapFound = existingBookings.some(booking =>
            booking.selectedSlots.some(existingSlot => requestedSlots.has(existingSlot))
        );

        if (overlapFound) {
            return res.status(409).json({ success: false, message: 'Some selected slots are already booked for this date.' });
        }

        const booking = await Booking.create({
            user: userId,
            court: courtId,
            selectedSlots,
            bookingDate: new Date(bookingDate),
            pricePerSessionAtBooking: court.pricePerSession,
            totalPrice: selectedSlots.length * court.pricePerSession,
            status: 'pending',
            paymentStatus: 'pending'
        });

        res.status(201).json({
            success: true,
            message: 'Booking request sent successfully! Awaiting admin approval.',
            data: booking
        });

    } catch (error) {
        console.error('Error creating booking:', error);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error creating booking', error: error.message });
    }
};

// @desc    Get bookings for authenticated user
// @route   GET /api/bookings/my
// @access  Private (User/Member)
exports.getMyBookings = async (req, res) => {
    try {
        // Find bookings associated with the authenticated user's ID
        // Populate 'court' to get court details and 'user' for user details (though user is already in req.user)
        const bookings = await Booking.find({ user: req.user.id })
            .populate('court', 'name type pricePerSession') // Only get specific court fields
            .sort({ createdAt: -1 }); // Latest bookings first

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ success: false, message: 'Server error fetching bookings', error: error.message });
    }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private (User/Member)
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        // Ensure user is the owner of the booking or an admin
        if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
        }

        // Only allow cancellation if status is pending or approved, and not paid
        if (booking.status === 'confirmed' || booking.paymentStatus === 'paid') {
            return res.status(400).json({ success: false, message: 'Cannot cancel a confirmed or paid booking' });
        }

        booking.status = 'cancelled';
        await booking.save();

        res.status(200).json({ success: true, message: 'Booking cancelled successfully', data: booking });

    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.status(500).json({ success: false, message: 'Server error cancelling booking', error: error.message });
    }
};


// --- Admin functions (future implementation, from previous step, keep it) ---
// exports.getBookingRequests = async (req, res) => { ... };
// exports.updateBookingStatus = async (req, res) => { ... };
// exports.getConfirmedBookings = async (req, res) => { ... };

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