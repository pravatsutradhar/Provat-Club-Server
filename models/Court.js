const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a court name'],
        unique: true,
        trim: true,
        maxlength: [50, 'Name can not be more than 50 characters']
    },
    type: {
        type: String,
        required: [true, 'Please add a court type (e.g., Tennis, Badminton, Squash)'],
        enum: ['Tennis', 'Badminton', 'Squash', 'Basketball', 'Volleyball', 'Table Tennis', 'Padel'], // Added 'Padel' as a common court type example
        trim: true
    },
    image: {
        type: String, // URL to court image
        default: 'https://via.placeholder.com/600x400/0000FF/FFFFFF?text=Court+Image' // Improved placeholder image
    },
    pricePerSession: {
        type: Number,
        required: [true, 'Please add a price per session'],
        min: [0, 'Price cannot be negative']
    },
    capacity: { // Max players or groups per session
        type: Number,
        default: 1,
        min: [1, 'Capacity must be at least 1']
    },
    description: {
        type: String,
        maxlength: [500, 'Description can not be more than 500 characters'],
        default: 'A well-maintained court for your favorite sport.'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Court', courtSchema);