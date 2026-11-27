const express = require('express');
const router = express.Router();
const pool = require('../db');
const requireRole = require('../middleware/authMiddleware');

const canModify = requireRole('Administrator', 'Provider');

// Validate positive integer IDs
function validId(value) {
    return Number.isInteger(value) && value > 0;
}

// Validate prescription information
function validPrescription(data) {
    return (
        (data.appointment_id === null ||
            validId(data.appointment_id)) &&

        typeof data.date_issued === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(data.date_issued) &&

        typeof data.notes === 'string' &&

        Array.isArray(data.items) &&
        data.items.length > 0 &&

        data.items.every(item =>
            item &&
            validId(item.medication_id) &&

            typeof item.dosage === 'string' &&
            item.dosage.trim() !== '' &&

            typeof item.frequency === 'string' &&
            item.frequency.trim() !== '' &&

            Number.isInteger(item.quantity_prescribed) &&
            item.quantity_prescribed > 0 &&

            Number.isInteger(item.refills_allowed) &&
            item.refills_allowed >= 0
        )
    );
}

// Handle database errors
function handleError(res, error) {
    console.error(error);

    if (error.status) {
        return res.status(error.status).json({
            error: error.message
        });
    }

    if (error.code === '23503') {
        return res.status(409).json({
            error: 'Invalid or referenced database record'
        });
    }

    if (['23514', '22001', '22003',
         '22007', '22008', '22P02'].includes(error.code)) {

        return res.status(400).json({
            error: 'Invalid prescription information'
        });
    }

    res.status(500).json({
        error: 'Database operation failed'
    });
}

// Execute multiple queries as one transaction
async function transaction(callback) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await callback(client);

        await client.query('COMMIT');

        return result;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
}

// Check that the appointment matches the patient and provider
async function checkAppointment(
    client, appointmentId, patientId, providerId
) {
    if (appointmentId === null) return;

    const result = await client.query(`
        SELECT appointment_id
        FROM public.appointments
        WHERE appointment_id = $1
            AND patient_id = $2
            AND provider_id = $3
    `, [appointmentId, patientId, providerId]);

    if (result.rowCount === 0) {
        const error = new Error(
            'Appointment does not match patient and provider'
        );

        error.status = 400;
        throw error;
    }
}

// Insert prescription items
async function insertItems(client, prescriptionId, items) {
    for (const item of items) {
        await client.query(`
            INSERT INTO public.prescription_items (
                prescription_id,
                medication_id,
                dosage,
                frequency,
                quantity_prescribed,
                refills_allowed
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [
            prescriptionId,
            item.medication_id,
            item.dosage.trim(),
            item.frequency.trim(),
            item.quantity_prescribed,
            item.refills_allowed
        ]);
    }
}

// READ prescriptions
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.prescription_id AS id,
                p.patient_id,
                p.provider_id,
                p.appointment_id,
                pa.first_name || ' ' || pa.last_name
                    AS patient_name,
                pr.first_name || ' ' || pr.last_name
                    AS provider_name,
                p.date_issued::text AS date_issued,
                p.notes,

                (
                    SELECT COALESCE(
                        JSON_AGG(
                            JSON_BUILD_OBJECT(
                                'item_id', pi.item_id,
                                'medication_id', pi.medication_id,
                                'medication_name', m.name,
                                'dosage', pi.dosage,
                                'frequency', pi.frequency,
                                'quantity_prescribed',
                                    pi.quantity_prescribed,
                                'refills_allowed',
                                    pi.refills_allowed
                            )
                            ORDER BY pi.item_id
                        ),
                        '[]'::json
                    )
                    FROM public.prescription_items pi
                    JOIN public.medications m
                        ON pi.medication_id = m.medication_id
                    WHERE pi.prescription_id = p.prescription_id
                ) AS items

            FROM public.prescriptions p
            JOIN public.patients pa
                ON p.patient_id = pa.patient_id
            JOIN public.providers pr
                ON p.provider_id = pr.provider_id
            ORDER BY p.prescription_id
        `);

        res.json(result.rows);

    } catch (error) {
        handleError(res, error);
    }
});

// CREATE prescription
router.post('/', canModify, async (req, res) => {
    const data = req.body || {};

    if (!validPrescription(data) ||
        !validId(data.patient_id) ||
        !validId(data.provider_id)) {

        return res.status(400).json({
            error: 'Enter valid prescription information'
        });
    }

    try {
        const id = await transaction(async client => {
            await checkAppointment(
                client,
                data.appointment_id,
                data.patient_id,
                data.provider_id
            );

            const result = await client.query(`
                INSERT INTO public.prescriptions (
                    patient_id,
                    provider_id,
                    appointment_id,
                    date_issued,
                    notes
                )
                VALUES ($1, $2, $3, $4, $5)
                RETURNING prescription_id
            `, [
                data.patient_id,
                data.provider_id,
                data.appointment_id,
                data.date_issued,
                data.notes
            ]);

            const prescriptionId =
                result.rows[0].prescription_id;

            await insertItems(
                client,
                prescriptionId,
                data.items
            );

            return prescriptionId;
        });

        res.status(201).json({
            message: 'Prescription created',
            id
        });

    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE prescription
router.put('/:id', canModify, async (req, res) => {
    const data = req.body || {};

    if (!validPrescription(data)) {
        return res.status(400).json({
            error: 'Enter valid prescription information'
        });
    }

    try {
        await transaction(async client => {
            const existing = await client.query(`
                SELECT patient_id, provider_id
                FROM public.prescriptions
                WHERE prescription_id = $1
                FOR UPDATE
            `, [req.params.id]);

            if (existing.rowCount === 0) {
                const error = new Error(
                    'Prescription not found'
                );

                error.status = 404;
                throw error;
            }

            const prescription = existing.rows[0];

            await checkAppointment(
                client,
                data.appointment_id,
                prescription.patient_id,
                prescription.provider_id
            );

            await client.query(`
                UPDATE public.prescriptions
                SET appointment_id = $1,
                    date_issued = $2,
                    notes = $3
                WHERE prescription_id = $4
            `, [
                data.appointment_id,
                data.date_issued,
                data.notes,
                req.params.id
            ]);

            await client.query(`
                DELETE FROM public.prescription_items
                WHERE prescription_id = $1
            `, [req.params.id]);

            await insertItems(
                client,
                req.params.id,
                data.items
            );
        });

        res.json({
            message: 'Prescription updated'
        });

    } catch (error) {
        handleError(res, error);
    }
});

// DELETE prescription
router.delete('/:id', canModify, async (req, res) => {
    try {
        const result = await pool.query(`
            DELETE FROM public.prescriptions
            WHERE prescription_id = $1
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Prescription not found'
            });
        }

        res.json({
            message: 'Prescription deleted'
        });

    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;