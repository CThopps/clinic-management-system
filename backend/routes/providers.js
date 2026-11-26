
const express = require('express');
const router = express.Router();
const pool = require('../db');
const requireRole = require('../middleware/authMiddleware');

const canModify = requireRole('Administrator');

// Validate provider information
function validProvider(data) {
    return [
        data.first_name,
        data.last_name,
        data.email,
        data.specialty,
        data.license_number
    ].every(value =>
        typeof value === 'string' && value.trim() !== ''
    ) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
}

// Handle database errors
function handleError(res, error) {
    console.error(error);

    if (error.code === '23505') {
        return res.status(409).json({
            error: 'Username, email or license number already exists'
        });
    }

    if (error.code === '23503') {
        return res.status(409).json({
            error: 'Provider is referenced by another table'
        });
    }

    if (['22001', '22P02'].includes(error.code)) {
        return res.status(400).json({
            error: 'Invalid provider information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// READ all providers
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.provider_id AS id,
                p.first_name || ' ' || p.last_name AS name,
                p.first_name,
                p.last_name,
                u.username,
                u.email,
                p.specialty,
                p.license_number
            FROM public.providers p
            JOIN public.users u
                ON p.user_id = u.user_id
            ORDER BY p.provider_id
        `);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE provider
router.post('/', canModify, async (req, res) => {
    const {
        username,
        first_name,
        last_name,
        email,
        specialty,
        license_number
    } = req.body || {};

    if (!validProvider(req.body || {}) ||
        typeof username !== 'string' ||
        !username.trim()) {

        return res.status(400).json({
            error: 'Enter all required provider information'
        });
    }

    try {
        const result = await pool.query(`
            WITH new_user AS (
                INSERT INTO public.users
                    (role_id, username, password, email)
                VALUES (
                    (SELECT role_id FROM public.roles
                     WHERE role_name = 'Provider'),
                    $1, $2, $3
                )
                RETURNING user_id
            )
            INSERT INTO public.providers (
                user_id, first_name, last_name,
                specialty, license_number
            )
            SELECT user_id, $4, $5, $6, $7
            FROM new_user
            RETURNING provider_id AS id
        `, [
            username.trim(),
            'demo123',
            email.trim(),
            first_name.trim(),
            last_name.trim(),
            specialty.trim(),
            license_number.trim()
        ]);

        res.status(201).json({
            message: 'Provider created',
            id: result.rows[0].id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE provider
router.put('/:id', canModify, async (req, res) => {
    const {
        first_name,
        last_name,
        email,
        specialty,
        license_number
    } = req.body || {};

    if (!validProvider(req.body || {})) {
        return res.status(400).json({
            error: 'Enter all required provider information'
        });
    }

    try {
        const result = await pool.query(`
            WITH updated_provider AS (
                UPDATE public.providers
                SET first_name = $1,
                    last_name = $2,
                    specialty = $3,
                    license_number = $4
                WHERE provider_id = $5
                RETURNING user_id
            )
            UPDATE public.users
            SET email = $6
            WHERE user_id IN (
                SELECT user_id FROM updated_provider
            )
        `, [
            first_name.trim(),
            last_name.trim(),
            specialty.trim(),
            license_number.trim(),
            req.params.id,
            email.trim()
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Provider not found'
            });
        }

        res.json({
            message: 'Provider updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE provider
router.delete('/:id', canModify, async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM public.users u
            USING public.providers p
            WHERE u.user_id = p.user_id
                AND p.provider_id = $1
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Provider not found'
            });
        }

        res.json({
            message: 'Provider deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;
