
const express = require('express');
const router = express.Router();
const pool = require('../db');
const requireRole = require('../middleware/authMiddleware');

const canModify = requireRole('Administrator', 'Receptionist');

// Validate patient information
function validPatient(data) {
    return [
        data.first_name,
        data.last_name,
        data.email,
        data.date_of_birth,
        data.phone,
        data.emergency_contact
    ].every(value =>
        typeof value === 'string' && value.trim() !== ''
    ) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
}

// Handle database errors
function handleError(res, error) {
    console.error(error);

    if (error.code === '23505') {
        return res.status(409).json({
            error: 'Username or email already exists'
        });
    }

    if (error.code === '23503') {
        return res.status(409).json({
            error: 'Record is referenced by another table'
        });
    }

    if (['22001', '22007', '22008', '22P02'].includes(error.code)) {
        return res.status(400).json({
            error: 'Invalid patient information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// READ all patients
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.patient_id AS id,
                p.first_name || ' ' || p.last_name AS name,
                p.first_name,
                p.last_name,
                u.username,
                u.email,
                p.date_of_birth::text AS date_of_birth,
                p.phone,
                p.emergency_contact
            FROM public.patients p
            JOIN public.users u
                ON p.user_id = u.user_id
            ORDER BY p.patient_id
        `);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE patient
router.post('/', canModify, async (req, res) => {
    const {
        username,
        first_name,
        last_name,
        email,
        date_of_birth,
        phone,
        emergency_contact
    } = req.body || {};

    if (!validPatient(req.body || {}) ||
        typeof username !== 'string' ||
        !username.trim()) {

        return res.status(400).json({
            error: 'Enter all required patient information'
        });
    }

    try {
        const result = await pool.query(`
            WITH new_user AS (
                INSERT INTO public.users
                    (role_id, username, password, email)
                VALUES (
                    (SELECT role_id FROM public.roles
                     WHERE role_name = 'Patient'),
                    $1, $2, $3
                )
                RETURNING user_id
            )
            INSERT INTO public.patients (
                user_id, first_name, last_name,
                date_of_birth, phone, emergency_contact
            )
            SELECT user_id, $4, $5, $6, $7, $8
            FROM new_user
            RETURNING patient_id AS id
        `, [
            username.trim(),
            'demo123',
            email.trim(),
            first_name.trim(),
            last_name.trim(),
            date_of_birth,
            phone.trim(),
            emergency_contact.trim()
        ]);

        res.status(201).json({
            message: 'Patient created',
            id: result.rows[0].id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE patient
router.put('/:id', canModify, async (req, res) => {
    const {
        first_name,
        last_name,
        email,
        date_of_birth,
        phone,
        emergency_contact
    } = req.body || {};

    if (!validPatient(req.body || {})) {
        return res.status(400).json({
            error: 'Enter all required patient information'
        });
    }

    try {
        const result = await pool.query(`
            WITH updated_patient AS (
                UPDATE public.patients
                SET first_name = $1,
                    last_name = $2,
                    date_of_birth = $3,
                    phone = $4,
                    emergency_contact = $5
                WHERE patient_id = $6
                RETURNING user_id
            )
            UPDATE public.users
            SET email = $7
            WHERE user_id IN (
                SELECT user_id FROM updated_patient
            )
        `, [
            first_name.trim(),
            last_name.trim(),
            date_of_birth,
            phone.trim(),
            emergency_contact.trim(),
            req.params.id,
            email.trim()
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Patient not found'
            });
        }

        res.json({
            message: 'Patient updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE patient
router.delete('/:id', canModify, async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM public.users u
            USING public.patients p
            WHERE u.user_id = p.user_id
                AND p.patient_id = $1
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Patient not found'
            });
        }

        res.json({
            message: 'Patient deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;
