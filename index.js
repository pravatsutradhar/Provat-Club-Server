const express = require('express');
const app = express();
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');
const port = process.env.PORT || 3000; 

// Middleware to parse JSON bodies
app.use(cors()); 
app.use(express.json());


// Basic route to test the server
app.get('/', (req, res) => {
  res.send('Hello from the Backend!');
});

// Start the server
app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});