const express = require('express');
const router = express.Router();
const pool = require('../db');

// READ dashboard statistics
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                (SELECT COUNT(*)
                 FROM public.patients) AS total_patients,

                (SELECT COUNT(*)
                 FROM public.providers) AS total_providers,

                (SELECT COUNT(*)
                 FROM public.appointments) AS total_appointments,

                (SELECT COUNT(*)
                 FROM public.appointments
                 WHERE status = 'SCHEDULED')
                    AS scheduled_appointments,

                (SELECT COUNT(*)
                 FROM public.prescriptions)
                    AS total_prescriptions,

                (SELECT COUNT(*)
                 FROM public.refill_requests
                 WHERE status = 'PENDING')
                    AS pending_refills,

                (SELECT COUNT(*)
                 FROM public.medications)
                    AS total_medications,

                (SELECT COUNT(*)
                 FROM public.medications
                 WHERE stock_quantity <= reorder_level)
                    AS low_stock_medications
        `);

        const chart = await pool.query(`
            SELECT
                p.first_name || ' ' || p.last_name AS provider,
                COUNT(a.appointment_id)::int AS appointment_count
            FROM public.providers p
            LEFT JOIN public.appointments a
                ON p.provider_id = a.provider_id
            GROUP BY p.provider_id, p.first_name, p.last_name
            ORDER BY appointment_count DESC
        `);

        res.json({
            ...result.rows[0],
            provider_counts: chart.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to retrieve dashboard statistics'
        });
    }
});

module.exports = router;