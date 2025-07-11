const Court = require('../models/Court');

// @desc    Get all courts with pagination
// @route   GET /api/courts
// @access  Public
exports.getCourts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 6; // Default to 6 items per page for cards

        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;

        const totalCourts = await Court.countDocuments();
        const courts = await Court.find()
            .skip(startIndex)
            .limit(limit)
            .sort({ name: 1 }); // Sort by name ascending

        // Pagination result
        const pagination = {};

        if (endIndex < totalCourts) {
            pagination.next = {
                page: page + 1,
                limit
            };
        }

        if (startIndex > 0) {
            pagination.prev = {
                page: page - 1,
                limit
            };
        }

        res.status(200).json({
            success: true,
            count: courts.length,
            total: totalCourts,
            pagination,
            data: courts
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// --- Admin functions (future implementation) ---

// @desc    Add a new court
// @route   POST /api/courts
// @access  Private (Admin)
exports.addCourt = async (req, res) => {
    // ... logic for adding a court ...
    res.status(501).json({ success: false, message: 'Add court not implemented yet' });
};

// @desc    Update a court
// @route   PUT /api/courts/:id
// @access  Private (Admin)
exports.updateCourt = async (req, res) => {
    // ... logic for updating a court ...
    res.status(501).json({ success: false, message: 'Update court not implemented yet' });
};

// @desc    Delete a court
// @route   DELETE /api/courts/:id
// @access  Private (Admin)
exports.deleteCourt = async (req, res) => {
    // ... logic for deleting a court ...
    res.status(501).json({ success: false, message: 'Delete court not implemented yet' });
};