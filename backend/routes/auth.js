
const express = require('express');
const router = express.Router();
const pool = require('../db');

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body || {};

    if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            error: 'Enter username and password'
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                u.user_id,
                u.username,
                r.role_name AS role
            FROM public.users u
            JOIN public.roles r
                ON u.role_id = r.role_id
            WHERE u.username = $1
                AND u.password = $2
        `, [username.trim(), password]);

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                error: 'Incorrect username or password'
            });
        }

        if (![
            'Administrator',
            'Provider',
            'Receptionist',
            'Pharmacist'
        ].includes(user.role)) {
            return res.status(403).json({
                error: 'Staff access required'
            });
        }

        req.session.regenerate(error => {
            if (error) {
                return res.status(500).json({
                    error: 'Login failed'
                });
            }

            req.session.user = user;
            res.json(user);
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Login failed'
        });
    }
});

// Check current login session
router.get('/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            error: 'Not logged in'
        });
    }

    res.json(req.session.user);
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy(error => {
        if (error) {
            return res.status(500).json({
                error: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            message: 'Logged out'
        });
    });
});

module.exports = router;
