const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false // Do not return password in queries by default
    },
    image: {
        type: String, // URL to user's profile image
        default: 'https://via.placeholder.com/150' // Placeholder image
    },
    role: {
        type: String,
        enum: ['user', 'member', 'admin'],
        default: 'user'
    },
    registrationDate: {
        type: Date,
        default: Date.now
    },
    memberSince: {
        type: Date,
        required: function() {
            return this.role === 'member'; // Only required if role is 'member'
        }
    }
}, {
    timestamps: true // Adds createdAt and updatedAt timestamps
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with hashed password in DB
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);