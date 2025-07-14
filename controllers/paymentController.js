const Payment = require('../models/Payment');
const Booking = require('../models/Booking'); // To potentially update booking status
const Coupon = require('../models/Coupon'); // To update coupon used count

// @desc    Create a new payment record and update booking status
// @route   POST /api/payments
// @access  Private (Member) - Called after a successful payment transaction
exports.createPayment = async (req, res) => {
    const { bookingId, transactionId, paymentMethod, couponCode } = req.body;
    const userId = req.user.id; // From authenticated user

    if (!bookingId || !transactionId || !paymentMethod) {
        return res.status(400).json({ success: false, message: 'Booking ID, transaction ID, and payment method are required.' });
    }

    try {
        // 1. Find the associated booking
        const booking = await Booking.findById(bookingId).populate('user'); // Populate user to check role if needed

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        // Ensure booking belongs to the authenticated user OR user is admin
        if (booking.user._id.toString() !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to process payment for this booking.' });
        }

        // Only allow payment if booking is approved and not yet paid
        if (booking.status !== 'approved' || booking.paymentStatus === 'paid') {
            return res.status(400).json({ success: false, message: 'Booking is not in a state to be paid (must be approved and pending payment).' });
        }

        let coupon = null;
        let discountAmount = 0;
        let finalAmount = booking.totalPrice;
        let couponToUpdate = null;

        // 2. Validate coupon if provided (but do not increment usage yet)
        if (couponCode) {
            coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });

            if (!coupon) {
                return res.status(400).json({ success: false, message: 'Invalid coupon code.' });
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

            discountAmount = (booking.totalPrice * coupon.discountPercentage) / 100;
            finalAmount = booking.totalPrice - discountAmount;
            couponToUpdate = coupon; // Save for later update
        }

        // 3. Create the payment record
        const payment = await Payment.create({
            user: userId,
            booking: bookingId,
            amount: booking.totalPrice,
            couponUsed: couponCode || null,
            discountAmount: discountAmount,
            finalAmount: finalAmount,
            transactionId,
            paymentMethod
        });

        // 4. Only now increment coupon usage if coupon was used
        if (couponToUpdate) {
            couponToUpdate.usedCount += 1;
            await couponToUpdate.save();
        }

        // 5. Update booking status to 'confirmed' and paymentStatus to 'paid'
        booking.status = 'confirmed';
        booking.paymentStatus = 'paid';
        await booking.save();

        res.status(201).json({
            success: true,
            message: 'Payment processed and booking confirmed successfully!',
            data: payment,
            booking: booking
        });
    } catch (error) {
        console.error('Error creating payment:', error.message);
        if (error.code === 11000) { // Duplicate key error (for transactionId or booking)
            return res.status(400).json({ success: false, message: 'Transaction ID or booking already paid.' });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error processing payment.' });
    }
};

// @desc    Get payment history for authenticated user
// @route   GET /api/payments/my
// @access  Private (Member)
exports.getPaymentHistory = async (req, res) => {
    try {
        const payments = await Payment.find({ user: req.user.id })
            .populate({
                path: 'booking',
                populate: { path: 'court', select: 'name type' } // Nested populate to get court name/type
            })
            .sort({ paymentDate: -1 }); // Latest payments first

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments
        });
    } catch (error) {
        console.error('Error fetching payment history:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching payment history.' });
    }
};

// --- Admin functions for Payments (future implementation) ---

// @desc    Get all payments (for admin)
// @route   GET /api/payments/admin
// @access  Private (Admin)
exports.getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate('user', 'name email')
            .populate({
                path: 'booking',
                populate: { path: 'court', select: 'name type' }
            })
            .sort({ paymentDate: -1 });
        res.status(200).json({ success: true, count: payments.length, data: payments });
    } catch (error) {
        console.error('Error fetching all payments for admin:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching all payments.' });
    }
};