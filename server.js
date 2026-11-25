
require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');

const routes = require('./routes');

const PORT = 3000;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check API
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is healthy    ',
        status: 'OK',
        timestamp: new Date()
    });
});

// Database
connectDB();

// Routes
app.use('/api', routes);

// Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
