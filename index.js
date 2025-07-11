require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const courtRoutes = require('./routes/courtRoutes');


const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Body parser for JSON
app.use(morgan('dev')); // Logger

// Database Connection
connectDB();

// Basic Route
app.get('/', (req, res) => {
  res.send('Club API is running!');
});

// User Routes
app.use('/api/users', userRoutes);
// Authentication Routes
app.use('/api/auth', authRoutes);
// Court Routes
app.use('/api/courts', courtRoutes);

// Error Handling Middleware (will be more robust later)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});