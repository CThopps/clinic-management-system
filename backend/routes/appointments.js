
const express = require('express');
const router = express.Router();
const pool = require('../db');

// Valid appointment statuses
const statuses = [
    'SCHEDULED',
    'COMPLETED',
    'CANCELLED',
    'NO-SHOW'
];

// Validate appointment information
function validAppointment(data) {
    return (
        Number.isInteger(Number(data.patient_id)) &&
        Number(data.patient_id) > 0 &&
        Number.isInteger(Number(data.provider_id)) &&
        Number(data.provider_id) > 0 &&
        typeof data.appointment_date === 'string' &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/
            .test(data.appointment_date) &&
        statuses.includes(data.status) &&
        typeof data.reason_for_visit === 'string' &&
        data.reason_for_visit.trim() !== '' &&
        typeof data.is_holiday_closure === 'boolean'
    );
}

// Handle database errors
function handleError(res, error) {
    console.error(error);

    if (error.code === '23503') {
        return res.status(409).json({
            error: 'Invalid patient, provider or related record'
        });
    }

    if (['23514', '22007', '22008', '22P02',
         '22001', '22003'].includes(error.code)) {
        return res.status(400).json({
            error: 'Invalid appointment information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// READ and filter appointments
router.get('/', async (req, res) => {
    const search = req.query.search || '';
    const status = req.query.status || '';

    if (typeof search !== 'string' ||
        typeof status !== 'string' ||
        (status && !statuses.includes(status))) {

        return res.status(400).json({
            error: 'Invalid search or filter'
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                a.appointment_id AS id,
                a.patient_id,
                a.provider_id,
                p.first_name || ' ' || p.last_name AS patient_name,
                pr.first_name || ' ' || pr.last_name AS provider_name,
                TO_CHAR(
                    a.appointment_date,
                    'YYYY-MM-DD"T"HH24:MI:SS'
                ) AS appointment_date,
                a.status,
                a.reason_for_visit,
                a.is_holiday_closure
            FROM public.appointments a
            JOIN public.patients p
                ON a.patient_id = p.patient_id
            JOIN public.providers pr
                ON a.provider_id = pr.provider_id
            WHERE (
                p.first_name || ' ' || p.last_name ILIKE $1
                OR pr.first_name || ' ' || pr.last_name ILIKE $1
                OR a.reason_for_visit ILIKE $1
                OR a.appointment_date::text ILIKE $1
                OR a.status ILIKE $1
            )
            AND ($2 = '' OR a.status = $2)
            ORDER BY a.appointment_date DESC
        `, [
            `%${search}%`,
            status
        ]);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE appointment
router.post('/', async (req, res) => {
    const {
        patient_id,
        provider_id,
        appointment_date,
        status,
        reason_for_visit,
        is_holiday_closure
    } = req.body || {};

    if (!validAppointment(req.body || {})) {
        return res.status(400).json({
            error: 'Enter valid appointment information'
        });
    }

    try {
        const result = await pool.query(`
            INSERT INTO public.appointments (
                patient_id,
                provider_id,
                appointment_date,
                status,
                reason_for_visit,
                is_holiday_closure
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING appointment_id AS id
        `, [
            patient_id,
            provider_id,
            appointment_date,
            status,
            reason_for_visit.trim(),
            is_holiday_closure
        ]);

        res.status(201).json({
            message: 'Appointment created',
            id: result.rows[0].id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE appointment
router.put('/:id', async (req, res) => {
    const {
        patient_id,
        provider_id,
        appointment_date,
        status,
        reason_for_visit,
        is_holiday_closure
    } = req.body || {};

    if (!validAppointment(req.body || {})) {
        return res.status(400).json({
            error: 'Enter valid appointment information'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE public.appointments
            SET patient_id = $1,
                provider_id = $2,
                appointment_date = $3,
                status = $4,
                reason_for_visit = $5,
                is_holiday_closure = $6
            WHERE appointment_id = $7
        `, [
            patient_id,
            provider_id,
            appointment_date,
            status,
            reason_for_visit.trim(),
            is_holiday_closure,
            req.params.id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Appointment not found'
            });
        }

        res.json({
            message: 'Appointment updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE appointment
router.delete('/:id', async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM public.appointments
            WHERE appointment_id = $1
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Appointment not found'
            });
        }

        res.json({
            message: 'Appointment deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;
