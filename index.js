require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db'); 

// Import Routes
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const courtRoutes = require('./routes/courtRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const couponRoutes = require('./routes/couponRoutes'); // New import
const paymentRoutes = require('./routes/paymentRoutes'); // New import
const announcementRoutes = require('./routes/announcementRoutes'); // New import
const adminRoutes = require('./routes/adminRoutes');


// Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for all origins (for development)
app.use(express.json()); // Body parser for JSON
app.use(morgan('dev')); // HTTP request logger

// Database Connection
connectDB();

// Basic Route for API health check
app.get('/', (req, res) => {
  res.send('Club API is running!');
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/payments', paymentRoutes); 
app.use('/api/announcements', announcementRoutes); 
app.use('/api/admin', adminRoutes);


// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack); // Log the stack trace for debugging
    // Default to 500 if status code is not set
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Something went wrong!',
        // In development, send error details. In production, avoid sending sensitive info.
        // stack: process.env.NODE_ENV === 'development' ? err.stack : null
    });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});