const User = require('../models/User');
const Court = require('../models/Court');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

exports.getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalMembers = await User.countDocuments({ role: 'member' });
        const totalAdmins = await User.countDocuments({ role: 'admin' });
        const totalCourts = await Court.countDocuments();
        const totalBookings = await Booking.countDocuments();
        const pendingBookings = await Booking.countDocuments({ status: 'pending' });
        const approvedBookings = await Booking.countDocuments({ status: 'approved', paymentStatus: 'pending' });
        const confirmedBookings = await Booking.countDocuments({ status: 'confirmed', paymentStatus: 'paid' });
        const totalPayments = await Payment.countDocuments();
        const totalRevenueResult = await Payment.aggregate([
            { $group: { _id: null, total: { $sum: '$finalAmount' } } }
        ]);

        const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0;

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalMembers,
                totalAdmins,
                totalCourts,
                totalBookings,
                pendingBookings,
                approvedBookings,
                confirmedBookings,
                totalPayments,
                totalRevenue
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching dashboard stats.' });
    }
};