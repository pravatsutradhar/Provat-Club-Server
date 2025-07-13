const Announcement = require('../models/Announcement');

exports.getAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find({ isActive: true })
            .populate('author', 'name email')
            .sort({ publishedDate: -1 });

        res.status(200).json({ success: true, count: announcements.length, data: announcements });
    } catch (error) {
        console.error('Error fetching announcements:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching announcements.' });
    }
};

exports.getAllAnnouncementsAdmin = async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .populate('author', 'name email')
            .sort({ publishedDate: -1 });

        res.status(200).json({ success: true, count: announcements.length, data: announcements });
    } catch (error) {
        console.error('Error fetching all announcements for admin:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching all announcements.' });
    }
};

exports.createAnnouncement = async (req, res) => {
    const { title, content, isActive } = req.body;
    const author = req.user.id;

    try {
        const announcement = await Announcement.create({
            title,
            content,
            author,
            isActive: isActive !== undefined ? isActive : true
        });

        res.status(201).json({ success: true, message: 'Announcement created successfully.', data: announcement });
    } catch (error) {
        console.error('Error creating announcement:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error creating announcement.' });
    }
};

exports.updateAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!announcement) {
            return res.status(404).json({ success: false, message: 'Announcement not found.' });
        }

        res.status(200).json({ success: true, message: 'Announcement updated successfully.', data: announcement });
    } catch (error) {
        console.error('Error updating announcement:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, message: messages.join(', ') });
        }
        res.status(500).json({ success: false, message: 'Server error updating announcement.' });
    }
};

exports.deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findById(req.params.id);

        if (!announcement) {
            return res.status(404).json({ success: false, message: 'Announcement not found.' });
        }

        await announcement.deleteOne();
        res.status(200).json({ success: true, message: 'Announcement deleted successfully.', data: {} });
    } catch (error) {
        console.error('Error deleting announcement:', error.message);
        res.status(500).json({ success: false, message: 'Server error deleting announcement.' });
    }
};