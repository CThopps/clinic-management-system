const express = require('express');
const router = express.Router();
const pool = require('../db');

const staffRoles = [
    'Administrator',
    'Receptionist',
    'Pharmacist',
    'Billing Specialist'
];

// Validate staff information
function validStaff(data) {
    return (
        typeof data.username === 'string' &&
        data.username.trim() !== '' &&
        typeof data.email === 'string' &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
    );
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
            error: 'Staff member is referenced by another table'
        });
    }

    if (['22001', '22003', '22P02'].includes(error.code)) {
        return res.status(400).json({
            error: 'Invalid staff information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// READ staff accounts
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                u.user_id AS id,
                u.username,
                u.email,
                r.role_name AS role,
                u.created_at
            FROM public.users u
            JOIN public.roles r
                ON u.role_id = r.role_id
            WHERE r.role_name IN (
                'Administrator',
                'Receptionist',
                'Pharmacist',
                'Billing Specialist'
            )
            ORDER BY u.user_id
        `);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE staff account
router.post('/', async (req, res) => {
    const { username, email, role } = req.body || {};

    if (!validStaff(req.body || {}) ||
        !staffRoles.includes(role)) {

        return res.status(400).json({
            error: 'Enter valid staff information'
        });
    }

    try {
        const result = await pool.query(`
            INSERT INTO public.users (
                role_id,
                username,
                password,
                email
            )
            VALUES (
                (SELECT role_id FROM public.roles
                 WHERE role_name = $1),
                $2, $3, $4
            )
            RETURNING user_id AS id
        `, [
            role,
            username.trim(),
            'demo123',
            email.trim()
        ]);

        res.status(201).json({
            message: 'Staff account created',
            id: result.rows[0].id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE staff account
router.put('/:id', async (req, res) => {
    const { username, email } = req.body || {};

    if (!validStaff(req.body || {})) {
        return res.status(400).json({
            error: 'Enter valid staff information'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE public.users u
            SET username = $1,
                email = $2
            FROM public.roles r
            WHERE u.role_id = r.role_id
                AND u.user_id = $3
                AND r.role_name IN (
                    'Administrator',
                    'Receptionist',
                    'Pharmacist',
                    'Billing Specialist'
                )
        `, [
            username.trim(),
            email.trim(),
            req.params.id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Staff account not found'
            });
        }

        res.json({
            message: 'Staff account updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE staff account
router.delete('/:id', async (req, res) => {
    // Prevent administrators from deleting themselves
    if (Number(req.params.id) === req.session.user.user_id) {
        return res.status(400).json({
            error: 'You cannot delete your own account'
        });
    }

    try {
        const result = await pool.query(`
            DELETE FROM public.users u
            USING public.roles r
            WHERE u.role_id = r.role_id
                AND u.user_id = $1
                AND r.role_name IN (
                    'Administrator',
                    'Receptionist',
                    'Pharmacist',
                    'Billing Specialist'
                )
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Staff account not found'
            });
        }

        res.json({
            message: 'Staff account deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;