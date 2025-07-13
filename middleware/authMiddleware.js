const jwt = require('jsonwebtoken');
const User = require('../models/User');

// @desc    Protect routes
exports.protect = async (req, res, next) => {
    let token;

    // Check if token is in headers.authorization (Bearer token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find user by ID from token payload and attach to request
            // Select '-'password' ensures we don't accidentally expose it
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                // If user somehow not found after token verification (e.g., deleted user)
                return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
            }

            next();
        } catch (error) {
            console.error('Auth middleware error:', error.message); // Log error message
            // Handle specific JWT errors
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ success: false, message: 'Not authorized, token expired' });
            }
            if (error.name === 'JsonWebTokenError') {
                // This covers invalid signature, malformed token etc.
                return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
            }
            // Generic catch-all for other auth errors
            res.status(401).json({ success: false, message: 'Not authorized, token failed' });
        }
    } else { // No token provided in header
        res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }
};

// @desc    Authorize users by role
exports.authorizeRoles = (...roles) => {
    return (req, res, next) => {
        // Ensure req.user exists (protect middleware should have run)
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Not authorized, no user data in request' });
        }
        // Check if user's role is included in the allowed roles
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ success: false, message: `Access denied. Your role (${req.user.role}) is not authorized to access this route` });
        }
        next();
    };
};