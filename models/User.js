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
        type: String,
        default: 'https://res.cloudinary.com/dvf40dnhv/image/upload/v1720815147/user-profile-icon-png-removebg-preview_ev3n4s.png' // Updated default user image placeholder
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
        default: null // Explicitly set default to null for users not yet members
    }
}, {
    timestamps: true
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