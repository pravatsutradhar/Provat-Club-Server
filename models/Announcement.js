const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Announcement title is required'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    content: {
        type: String,
        required: [true, 'Announcement content is required'],
        maxlength: [1000, 'Content cannot be more than 1000 characters']
    },
    author: { // Reference to the admin who created the announcement
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    publishedDate: {
        type: Date,
        default: Date.now
    },
    isActive: { // Can be used to toggle visibility
        type: Boolean,
        default: true
    }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

module.exports = mongoose.model('Announcement', announcementSchema);