const jwt = require('jsonwebtoken');

/**
 * @desc    Generates a JWT token for a user
 * @param   {string} id - The user's ID
 * @returns {string} JWT token
 */
const generateToken = (id) => {
    // Using process.env.JWT_SECRET is correct
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '1h',
    });
};

module.exports = generateToken;