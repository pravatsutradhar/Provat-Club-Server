const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({ success: false, message: 'Not authorized, user not found.' });
            }

            next();
        } catch (error) {
            console.error('Auth middleware error:', error.message);
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({ success: false, message: 'Not authorized, token expired.' });
            }
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({ success: false, message: 'Not authorized, invalid token.' });
            }
            res.status(401).json({ success: false, message: 'Not authorized, token failed.' });
        }
    } else {
        res.status(401).json({ success: false, message: 'Not authorized, no token provided.' });
    }
};

exports.authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            // This case should ideally be caught by 'protect' middleware already
            return res.status(401).json({ success: false, message: 'Not authorized, user data missing from request.' });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ success: false, message: `Access denied. Your role (${req.user.role}) is not authorized to access this route.` });
        }
        next();
    };
};