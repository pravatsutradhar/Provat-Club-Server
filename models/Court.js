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
        enum: ['Tennis', 'Badminton', 'Squash', 'Basketball', 'Volleyball', 'Table Tennis', 'Padel'],
        trim: true
    },
    image: {
        type: String,
        default: 'https://res.cloudinary.com/dvf40dnhv/image/upload/v1720815147/court-placeholder-removebg-preview_ayw56l.png' // Updated default court image placeholder
    },
    pricePerSession: {
        type: Number,
        required: [true, 'Please add a price per session'],
        min: [0, 'Price cannot be negative']
    },
    capacity: {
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