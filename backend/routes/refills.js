const express = require('express');
const router = express.Router();
const pool = require('../db');

// Valid refill statuses
const statuses = [
    'PENDING',
    'APPROVED',
    'DENIED'
];

// Handle database errors
function handleError(res, error) {
    console.error(error);

    if (error.code === '23503') {
        return res.status(409).json({
            error: 'Invalid or referenced database record'
        });
    }

    if (['23514', '22P02', '22003'].includes(error.code)) {
        return res.status(400).json({
            error: 'Invalid refill information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// READ refill requests
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                r.request_id AS id,
                r.prescription_id,
                r.patient_id,
                p.first_name || ' ' || p.last_name
                    AS patient_name,
                r.processed_by_user_id,
                u.username AS processed_by,
                TO_CHAR(
                    r.request_date,
                    'YYYY-MM-DD HH24:MI:SS'
                ) AS request_date,
                r.status
            FROM public.refill_requests r
            JOIN public.patients p
                ON r.patient_id = p.patient_id
            LEFT JOIN public.users u
                ON r.processed_by_user_id = u.user_id
            ORDER BY r.request_id
        `);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE refill request
router.post('/', async (req, res) => {
    const { prescription_id } = req.body || {};

    if (!Number.isInteger(prescription_id) ||
        prescription_id <= 0) {

        return res.status(400).json({
            error: 'Select a valid prescription'
        });
    }

    try {
        const result = await pool.query(`
            INSERT INTO public.refill_requests (
                prescription_id,
                patient_id,
                status
            )
            SELECT
                prescription_id,
                patient_id,
                'PENDING'
            FROM public.prescriptions
            WHERE prescription_id = $1
            RETURNING request_id AS id
        `, [prescription_id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Prescription not found'
            });
        }

        res.status(201).json({
            message: 'Refill request created',
            id: result.rows[0].id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE refill request
router.put('/:id', async (req, res) => {
    const { status } = req.body || {};

    if (!statuses.includes(status)) {
        return res.status(400).json({
            error: 'Invalid refill status'
        });
    }

    const processedBy = status === 'PENDING'
        ? null
        : req.session.user.user_id;

    try {
        const result = await pool.query(`
            UPDATE public.refill_requests
            SET status = $1,
                processed_by_user_id = $2
            WHERE request_id = $3
        `, [
            status,
            processedBy,
            req.params.id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Refill request not found'
            });
        }

        res.json({
            message: 'Refill request updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE refill request
router.delete('/:id', async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM public.refill_requests
            WHERE request_id = $1
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Refill request not found'
            });
        }

        res.json({
            message: 'Refill request deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;