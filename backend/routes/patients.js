const express = require('express');
const router = express.Router();
const pool = require('../db');

// Retrieve all existing patient records
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.patient_id AS id,
                p.first_name || ' ' || p.last_name AS name,
                u.email,
                p.phone
            FROM public.patients p
            JOIN public.users u
                ON p.user_id = u.user_id
            ORDER BY p.patient_id
        `);

        res.json(result.rows);

    } catch (error) {
        console.error('Error retrieving patients:', error);

        res.status(500).json({
            error: 'Failed to retrieve patient records'
        });
    }
});

module.exports = router;
