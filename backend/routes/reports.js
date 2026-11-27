const express = require('express');
const router = express.Router();
const pool = require('../db');

// Available database views
const views = [
    'vw_appointment_details',
    'vw_busiest_providers',
    'vw_repeat_prescription_patients',
    'vw_appointment_coverage',
    'vw_clinic_contact_directory',
    'vw_low_stock_medications',
    'vw_pending_refills',
    'vw_provider_appointment_counts',
    'vw_prescription_details',
    'vw_refill_processing_overview'
];

// Retrieve available views
router.get('/', (req, res) => {
    res.json(views);
});

// Retrieve records from a selected view
router.get('/:view', async (req, res) => {
    const view = req.params.view;

    if (!views.includes(view)) {
        return res.status(400).json({
            error: 'Invalid database view'
        });
    }

    try {
        const result = await pool.query(`
            SELECT * FROM public.${view}
        `);

        res.json({
            columns: result.fields.map(field => field.name),
            rows: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to retrieve report'
        });
    }
});

module.exports = router;