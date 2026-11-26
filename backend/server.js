
const express = require('express');
const path = require('path');
require('dotenv').config();

const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Allow the server to receive JSON data
app.use(express.json());

// Serve existing frontend files
app.use(express.static(
    path.join(__dirname, '../frontend')
));

// Test backend connectivity
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend is running'
    });
});

// Test database connectivity
app.get('/api/database-test', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT CURRENT_DATABASE() AS database, NOW() AS server_time'
        );

        res.json({
            message: 'Database connection successful',
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'Database connection failed'
        });
    }
});

// Patient management routes
app.use('/api/patients', require('./routes/patients'));


// Start the local server
app.listen(PORT, 'localhost', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
