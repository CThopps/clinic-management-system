const express = require('express');
const router = express.Router();
const pool = require('../db');

// Retrieve saved holidays
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                holiday_date::text AS holiday_date,
                holiday_name
            FROM public.holidays
            ORDER BY holiday_date
        `);

        res.json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to retrieve holidays'
        });
    }
});

// Import holidays from external API
router.post('/import', async (req, res) => {
    try {
        const response = await fetch(
            'https://nagerholidays.com/api/v4/Holidays/CA/2026',
            { signal: AbortSignal.timeout(10000) }
        );

        if (!response.ok) {
            throw new Error('External API request failed');
        }

        const holidays = await response.json();

        if (!Array.isArray(holidays)) {
            throw new Error('Invalid API response');
        }

        const nationalHolidays = holidays.filter(
            holiday => holiday.nationalHoliday === true
        );

        for (const holiday of nationalHolidays) {
            await pool.query(`
                INSERT INTO public.holidays (
                    holiday_date,
                    holiday_name
                )
                VALUES ($1, $2)
                ON CONFLICT DO NOTHING
            `, [
                holiday.date,
                holiday.name
            ]);
        }

        res.json({
            message: 'Holidays imported successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to import holidays'
        });
    }
});

module.exports = router;