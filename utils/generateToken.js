const jwt = require('jsonwebtoken');

/**
 * @desc    Generates a JWT token for a user
 * @param   {string} id - The user's ID
 * @returns {string} JWT token
 */
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1h', // Token expires in 1 hour
    });
};

module.exports = generateToken;