const Booking = require('../models/Booking');
const Court = require('../models/Court');
const User = require('../models/User');
const Payment = require('../models/Payment'); // Import Payment model
// No changes to isValidTimeSlot or createBooking (keeping previous state)

// Helper function to validate time slots (keep from previous step)
const isValidTimeSlot = (slot) => {
    const timeSlotRegex = /^(0[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)\s-\s(0[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/;
    return typeof slot === 'string' && timeSlotRegex.test(slot);
};

// @desc    Create a new booking (kept from previous step)
// @route   POST /api/bookings
// @access  Private (User)
exports.createBooking = async (req, res) => {
    const { courtId, selectedSlots, bookingDate } = req.body;
    const userId = req.user.id;

    if (!courtId || !selectedSlots || selectedSlots.length === 0 || !bookingDate) {
        return res.status(400).json({ success: false, message: 'Please provide court, slots, and date.' });
    }
    if (!Array.isArray(selectedSlots) || !selectedSlots.every(isValidTimeSlot)) {
        return res.status(400).json({ success: false, message: 'Invalid session slots format. Please use HH:MM AM/PM - HH:MM AM/PM.' });
    }

    try {
        const court = await Court.findById(courtId);
        if (!court) {
            return res.status(404).json({ success: false, message: 'Court not found.' });
        }

        const parsedBookingDate = new Date(bookingDate);
        if (isNaN(parsedBookingDate.getTime())) {
            return res.status(400).json({ success: false, message: 'Invalid booking date format.' });
        }
        parsedBookingDate.setUTCHours(0, 0, 0, 0);

        const existingBookings = await Booking.find({
            court: courtId,
            bookingDate: {
                $gte: parsedBookingDate,
                $lt: new Date(parsedBookingDate.getTime() + 24 * 60 * 60 * 1000)
            },
            status: { $in: ['pending', 'approved', 'confirmed'] }
        });

        const requestedSlotsSet = new Set(selectedSlots);
        const overlapFound = existingBookings.some(booking =>
            booking.selectedSlots.some(existingSlot => requestedSlotsSet.has(existingSlot))
        );

        if (overlapFound) {
            const overlappingSlots = [];
            existingBookings.forEach(booking => {
                booking.selectedSlots.forEach(existingSlot => {
                    if (requestedSlotsSet.has(existingSlot)) {
                        overlappingSlots.push(existingSlot);
                    }
                });
            });
            const uniqueOverlappingSlots = [...new Set(overlappingSlots)];
            return res.status(409).json({ success: false, message: `Some selected slots are already booked for this date: ${uniqueOverlappingSlots.join(', ')}.` });
        }

        const booking = await Booking.create({
            user: userId,
            court: courtId,
            selectedSlots,
            bookingDate: parsedBookingDate,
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
        console.error('Error creating booking:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error creating booking.' });
    }
};

// @desc    Get bookings for authenticated user (keep from previous step)
// @route   GET /api/bookings/my
// @access  Private (User/Member)
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user.id })
            .populate('court', 'name type pricePerSession')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        console.error('Error fetching user bookings:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching bookings.' });
    }
};

// @desc    Cancel a booking (keep from previous step)
// @route   PUT /api/bookings/:id/cancel
// @access  Private (User/Member)
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }
        if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking.' });
        }
        if (booking.status === 'confirmed' || booking.paymentStatus === 'paid') {
            return res.status(400).json({ success: false, message: 'Cannot cancel a confirmed or paid booking.' });
        }

        booking.status = 'cancelled';
        await booking.save();

        res.status(200).json({ success: true, message: 'Booking cancelled successfully.', data: booking });

    } catch (error) {
        console.error('Error cancelling booking:', error.message);
        res.status(500).json({ success: false, message: 'Server error cancelling booking.' });
    }
};


// NEW: @desc Get approved bookings for authenticated member
// @route GET /api/bookings/my/approved
// @access Private (Member)
exports.getMyApprovedBookings = async (req, res) => {
    try {
        const approvedBookings = await Booking.find({
            user: req.user.id,
            status: 'approved',
            paymentStatus: 'pending' // Only show those not yet paid
        })
        .populate('court', 'name type pricePerSession')
        .sort({ bookingDate: 1, createdAt: 1 }); // Sort by booking date then creation date

        res.status(200).json({
            success: true,
            count: approvedBookings.length,
            data: approvedBookings
        });
    } catch (error) {
        console.error('Error fetching approved bookings:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching approved bookings.' });
    }
};


// NEW: @desc Get confirmed bookings for authenticated member
// @route GET /api/bookings/my/confirmed
// @access Private (Member)
exports.getMyConfirmedBookings = async (req, res) => {
    try {
        const confirmedBookings = await Booking.find({
            user: req.user.id,
            status: 'confirmed',
            paymentStatus: 'paid'
        })
        .populate('court', 'name type pricePerSession')
        .sort({ bookingDate: -1, createdAt: -1 }); // Latest confirmed first

        res.status(200).json({
            success: true,
            count: confirmedBookings.length,
            data: confirmedBookings
        });
    } catch (error) {
        console.error('Error fetching confirmed bookings:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching confirmed bookings.' });
    }
};

// NEW: @desc Mark a booking as paid and confirmed
// @route PUT /api/bookings/:id/pay-confirm
// @access Private (Member) - Called after payment gateway success
exports.updateBookingToPaidAndConfirmed = async (req, res) => {
    const { paymentId, transactionId, paymentMethod } = req.body; // Payment data from frontend/gateway

    // Basic validation
    if (!paymentId || !transactionId || !paymentMethod) {
        return res.status(400).json({ success: false, message: 'Payment details are missing.' });
    }

    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        // Ensure booking belongs to the authenticated user OR user is admin
        if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to confirm payment for this booking.' });
        }

        // Only allow payment confirmation for approved bookings that are not yet paid/confirmed
        if (booking.status !== 'approved' || booking.paymentStatus === 'paid') {
            return res.status(400).json({ success: false, message: 'Booking is not in a state to be paid (must be approved and pending payment).' });
        }

        // Update booking status
        booking.status = 'confirmed';
        booking.paymentStatus = 'paid';
        await booking.save();

        // Create a payment record (linking to the booking)
        const payment = await Payment.create({
            user: req.user.id,
            booking: booking._id,
            amount: booking.totalPrice, // Original total price from booking
            finalAmount: booking.totalPrice, // Assuming no further discounts at this stage
            transactionId,
            paymentMethod
            // couponUsed and discountAmount would be set if applicable during payment processing
        });

        res.status(200).json({
            success: true,
            message: 'Booking confirmed and payment recorded successfully!',
            booking: booking,
            payment: payment
        });

    } catch (error) {
        console.error('Error confirming payment for booking:', error.message);
        // Handle potential unique constraint violation for transactionId if it's already used
        if (error.code === 11000) { // MongoDB duplicate key error
            return res.status(400).json({ success: false, message: 'Transaction ID already used. Please use a unique one.' });
        }
        res.status(500).json({ success: false, message: 'Server error confirming payment.' });
    }
};


// Admin functions (kept from previous step, minor message improvements)
// @desc    Get all booking requests (for admin approval)
// @route   GET /api/bookings/admin/requests
// @access  Private (Admin)
exports.getBookingRequests = async (req, res) => {
    try {
        const bookingRequests = await Booking.find({ status: { $in: ['pending', 'approved'] } })
            .populate('user', 'name email')
            .populate('court', 'name type pricePerSession')
            .sort({ createdAt: 1 });

        res.status(200).json({ success: true, count: bookingRequests.length, data: bookingRequests });
    } catch (error) {
        console.error('Error fetching booking requests for admin:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching booking requests.' });
    }
};

// @desc    Approve/Reject a booking
// @route   PUT /api/bookings/admin/status/:id
// @access  Private (Admin)
exports.updateBookingStatus = async (req, res) => {
    const { status } = req.body;

    if (!['approved', 'cancelled'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status provided. Must be "approved" or "cancelled".' });
    }

    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        if (booking.paymentStatus === 'paid' && status !== 'cancelled') {
             return res.status(400).json({ success: false, message: 'Cannot change status of a paid booking except to cancel.' });
        }

        if (status === 'approved' && booking.user) {
            const user = await User.findById(booking.user);
            if (user && user.role === 'user') { // Only promote if currently a 'user'
                user.role = 'member';
                user.memberSince = new Date();
                await user.save();
                res.status(200).json({ success: true, message: `User ${user.email} promoted to member.`}); // Optional log/toast
            }
        }

        booking.status = status;
        await booking.save();

        res.status(200).json({ success: true, message: `Booking status updated to ${status} successfully.`, data: booking });

    } catch (error) {
        console.error('Error updating booking status:', error.message);
        res.status(500).json({ success: false, message: 'Server error updating booking status.' });
    }
};

// @desc    Get all confirmed bookings (for admin)
// @route   GET /api/bookings/admin/confirmed
// @access  Private (Admin)
exports.getConfirmedBookings = async (req, res) => {
    try {
        const confirmedBookings = await Booking.find({ status: 'confirmed', paymentStatus: 'paid' })
            .populate('user', 'name email')
            .populate('court', 'name type')
            .sort({ bookingDate: -1, createdAt: -1 });

        res.status(200).json({ success: true, count: confirmedBookings.length, data: confirmedBookings });
    } catch (error) {
        console.error('Error fetching confirmed bookings for admin:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching confirmed bookings.' });
    }
};