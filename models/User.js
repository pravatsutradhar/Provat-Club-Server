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
        default: 'https://via.placeholder.com/150/CCCCCC/FFFFFF?text=User' // Improved placeholder text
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
        // Only required if role is 'member', but it's optional for now as it's set on approval
        // We'll handle setting this when a user becomes a member (admin approves first booking)
        // For strict validation, you might change this: required: function() { return this.role === 'member'; }
        // But for initial creation, it's fine if it's not present for a 'user' becoming a 'member' later.
        default: null // Explicitly set default to null if not a member
    }
}, {
    timestamps: true // Adds createdAt and updatedAt timestamps
});

// Encrypt password before saving
userSchema.pre('save', async function(next) {
    // Only hash if password field is being modified or is new
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare entered password with hashed password in DB
userSchema.methods.matchPassword = async function(enteredPassword) {
    // 'this.password' refers to the hashed password in the database
    // which might not be selected by default (select: false)
    // Ensure it's explicitly included in the find query if this method is called after a find().select('-password')
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);