const Court = require('../models/Court');

// @desc    Get all courts with pagination
// @route   GET /api/courts
// @access  Public
exports.getCourts = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1; // Parse integer with radix 10
        const limit = parseInt(req.query.limit, 10) || 6;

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
        console.error('Error fetching courts:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching courts.', error: error.message });
    }
};

// --- Admin functions (future implementation) ---

// @desc    Add a new court
// @route   POST /api/courts
// @access  Private (Admin)
exports.addCourt = async (req, res) => {
    try {
        const newCourt = await Court.create(req.body);
        res.status(201).json({ success: true, message: 'Court added successfully', data: newCourt });
    } catch (error) {
        console.error('Error adding court:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error adding court.', error: error.message });
    }
};

// @desc    Update a court
// @route   PUT /api/courts/:id
// @access  Private (Admin)
exports.updateCourt = async (req, res) => {
    try {
        const court = await Court.findByIdAndUpdate(req.params.id, req.body, {
            new: true, // Return the updated document
            runValidators: true // Run schema validators
        });

        if (!court) {
            return res.status(404).json({ success: false, message: 'Court not found' });
        }

        res.status(200).json({ success: true, message: 'Court updated successfully', data: court });
    } catch (error) {
        console.error('Error updating court:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error updating court.', error: error.message });
    }
};

// @desc    Delete a court
// @route   DELETE /api/courts/:id
// @access  Private (Admin)
exports.deleteCourt = async (req, res) => {
    try {
        const court = await Court.findById(req.params.id);

        if (!court) {
            return res.status(404).json({ success: false, message: 'Court not found' });
        }

        await court.deleteOne(); // Use deleteOne() on the document instance
        res.status(200).json({ success: true, message: 'Court deleted successfully', data: {} });
    } catch (error) {
        console.error('Error deleting court:', error.message);
        res.status(500).json({ success: false, message: 'Server error deleting court.', error: error.message });
    }
};