const express = require('express');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const pool = require('./db');
const requireRole = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Allow the server to receive JSON data
app.use(express.json());

// Session management
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 60 * 60 * 1000
    }
}));

// Prevent caching of API responses
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Serve existing frontend files
app.use(express.static(
    path.join(__dirname, '../frontend')
));

// Serve Chart.js
app.use('/chartjs', express.static(
    path.join(__dirname, '../node_modules/chart.js/dist')
));

// Test backend connectivity
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend is running'
    });
});

// Test database connectivity
app.get('/api/database-test', requireRole('Administrator'), async (req, res) => {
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


// Authentication routes
app.use('/api/auth', require('./routes/auth'));

// Patient management routes
app.use(
    '/api/patients',
    requireRole('Administrator', 'Provider', 'Receptionist'),
    require('./routes/patients')
);

// Provider management routes
app.use(
    '/api/providers',
    requireRole('Administrator', 'Provider', 'Receptionist'),
    require('./routes/providers')
);

// Appointment management routes
app.use(
    '/api/appointments',
    requireRole('Administrator', 'Provider', 'Receptionist'),
    require('./routes/appointments')
);

// Medication inventory management routes
app.use(
    '/api/medications',
    requireRole('Administrator', 'Provider', 'Pharmacist'),
    require('./routes/medications')
);

// Prescription management routes
app.use(
    '/api/prescriptions',
    requireRole('Administrator', 'Provider', 'Pharmacist'),
    require('./routes/prescriptions')
);

// Refill request management routes
app.use(
    '/api/refills',
    requireRole('Administrator', 'Provider', 'Pharmacist'),
    require('./routes/refills')
);

// Staff management routes
app.use(
    '/api/staff',
    requireRole('Administrator'),
    require('./routes/staff')
);

// Dashboard routes
app.use(
    '/api/dashboard',
    requireRole('Administrator', 'Provider'),
    require('./routes/dashboard')
);

// Database report routes
app.use(
    '/api/reports',
    requireRole('Administrator'),
    require('./routes/reports')
);

// External holiday API routes
app.use(
    '/api/holidays',
    requireRole('Administrator'),
    require('./routes/holidays')
);

// Start the local server
app.listen(PORT, 'localhost', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
