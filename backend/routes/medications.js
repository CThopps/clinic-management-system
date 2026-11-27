const express = require('express');
const router = express.Router();
const pool = require('../db');
const requireRole = require('../middleware/authMiddleware');

const canModify = requireRole('Administrator', 'Pharmacist');

// Validate medication information
function validMedication(data) {
    return (
        typeof data.name === 'string' &&
        data.name.trim() !== '' &&
        typeof data.code === 'string' &&
        data.code.trim() !== '' &&
        Number.isInteger(data.stock_quantity) &&
        data.stock_quantity >= 0 &&
        Number.isInteger(data.reorder_level) &&
        data.reorder_level >= 0 &&
        Number.isFinite(data.unit_price) &&
        data.unit_price >= 0
    );
}

// Handle database errors
function handleError(res, error) {
    console.error(error);

    if (error.code === '23505') {
        return res.status(409).json({
            error: 'Medication code already exists'
        });
    }

    if (error.code === '23503') {
        return res.status(409).json({
            error: 'Medication is referenced by a prescription'
        });
    }

    if (['23514', '22001', '22003', '22P02'].includes(error.code)) {
        return res.status(400).json({
            error: 'Invalid medication information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// READ medications
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                medication_id AS id,
                name,
                code,
                stock_quantity,
                reorder_level,
                unit_price
            FROM public.medications
            ORDER BY medication_id
        `);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE medication
router.post('/', canModify, async (req, res) => {
    const {
        name,
        code,
        stock_quantity,
        reorder_level,
        unit_price
    } = req.body || {};

    if (!validMedication(req.body || {})) {
        return res.status(400).json({
            error: 'Enter valid medication information'
        });
    }

    try {
        const result = await pool.query(`
            INSERT INTO public.medications (
                name,
                code,
                stock_quantity,
                reorder_level,
                unit_price
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING medication_id AS id
        `, [
            name.trim(),
            code.trim(),
            stock_quantity,
            reorder_level,
            unit_price
        ]);

        res.status(201).json({
            message: 'Medication created',
            id: result.rows[0].id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE medication
router.put('/:id', canModify, async (req, res) => {
    const {
        name,
        code,
        stock_quantity,
        reorder_level,
        unit_price
    } = req.body || {};

    if (!validMedication(req.body || {})) {
        return res.status(400).json({
            error: 'Enter valid medication information'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE public.medications
            SET name = $1,
                code = $2,
                stock_quantity = $3,
                reorder_level = $4,
                unit_price = $5
            WHERE medication_id = $6
        `, [
            name.trim(),
            code.trim(),
            stock_quantity,
            reorder_level,
            unit_price,
            req.params.id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Medication not found'
            });
        }

        res.json({
            message: 'Medication updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE medication
router.delete('/:id', canModify, async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM public.medications
            WHERE medication_id = $1
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Medication not found'
            });
        }

        res.json({
            message: 'Medication deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;