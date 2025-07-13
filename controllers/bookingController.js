const Booking = require('../models/Booking');
const Court = require('../models/Court');
const User = require('../models/User');
const Payment = require('../models/Payment');

const isValidTimeSlot = (slot) => {
    const timeSlotRegex = /^(0[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)\s-\s(0[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/;
    return typeof slot === 'string' && timeSlotRegex.test(slot);
};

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
        // Normalize booking date to start of day for comparison to avoid time zone issues
        // This makes sure bookings for the same date are recognized regardless of exact time or client timezone differences
        const startOfDay = new Date(parsedBookingDate);
        startOfDay.setUTCHours(0, 0, 0, 0); // Set to UTC midnight for consistent comparison

        const endOfDay = new Date(startOfDay);
        endOfDay.setUTCDate(startOfDay.getUTCDate() + 1); // Get start of next day

        const existingBookings = await Booking.find({
            court: courtId,
            bookingDate: {
                $gte: startOfDay,
                $lt: endOfDay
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
            bookingDate: startOfDay, // Store the normalized date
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

exports.getMyApprovedBookings = async (req, res) => {
    try {
        const approvedBookings = await Booking.find({
            user: req.user.id,
            status: 'approved',
            paymentStatus: 'pending'
        })
        .populate('court', 'name type pricePerSession')
        .sort({ bookingDate: 1, createdAt: 1 });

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

exports.getMyConfirmedBookings = async (req, res) => {
    try {
        const confirmedBookings = await Booking.find({
            user: req.user.id,
            status: 'confirmed',
            paymentStatus: 'paid'
        })
        .populate('court', 'name type pricePerSession')
        .sort({ bookingDate: -1, createdAt: -1 });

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

exports.updateBookingToPaidAndConfirmed = async (req, res) => {
    const { paymentId, transactionId, paymentMethod, couponCode } = req.body;
    const userId = req.user.id;

    if (!paymentId || !transactionId || !paymentMethod) { // 'paymentId' doesn't seem to be used; transactionId is key.
        return res.status(400).json({ success: false, message: 'Transaction ID and payment method are required.' });
    }

    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        if (booking.user.toString() !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to confirm payment for this booking.' });
        }

        if (booking.status !== 'approved' || booking.paymentStatus === 'paid') {
            return res.status(400).json({ success: false, message: 'Booking is not in a state to be paid (must be approved and pending payment).' });
        }

        // Logic for coupon (moved to paymentController createPayment for better separation)
        // This controller only updates booking status. PaymentController handles payment record and coupon logic.

        booking.status = 'confirmed';
        booking.paymentStatus = 'paid';
        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Booking status updated to paid and confirmed.', // Payment record creation handled separately
            booking: booking
        });

    } catch (error) {
        console.error('Error confirming payment for booking:', error.message);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Transaction ID already used. Please use a unique one.' });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error confirming payment.' });
    }
};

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
            if (user && user.role === 'user') {
                user.role = 'member';
                user.memberSince = new Date();
                await user.save();
                // No explicit response needed here, primary response is about booking status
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