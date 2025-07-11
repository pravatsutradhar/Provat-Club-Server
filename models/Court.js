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
        enum: ['Tennis', 'Badminton', 'Squash', 'Basketball', 'Volleyball', 'Table Tennis'], // Example types
        trim: true
    },
    image: {
        type: String, // URL to court image
        default: 'https://cdn.pixabay.com/photo/2017/02/12/14/00/justice-2060093_1280.jpg' // Placeholder image
    },
    pricePerSession: {
        type: Number,
        required: [true, 'Please add a price per session'],
        min: [0, 'Price cannot be negative']
    },
    // We'll manage available slots more dynamically with Booking model later.
    // For now, this could represent general operating hours or capacity.
    capacity: {
        type: Number,
        default: 1, // Number of people or groups the court can accommodate per session
        min: [1, 'Capacity must be at least 1']
    },
    description: {
        type: String,
        maxlength: [500, 'Description can not be more than 500 characters'],
        default: 'A well-maintained court for your favorite sport.'
    }
}, {
    timestamps: true // Adds createdAt and updatedAt timestamps
});

module.exports = mongoose.model('Court', courtSchema);