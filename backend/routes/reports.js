const express = require('express');
const router = express.Router();
const pool = require('../db');
const PDFDocument = require('pdfkit');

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

// Export selected report as PDF
router.get('/:view/pdf', async (req, res) => {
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

        const columns = result.fields.map(field => field.name);

        const doc = new PDFDocument({
            size: 'A4',
            layout: 'landscape',
            margin: 30
        });

        const chunks = [];

        const pdf = await new Promise((resolve, reject) => {
            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            doc.fontSize(18).text(
                view.replace(/^vw_/, '').replace(/_/g, ' '),
                { align: 'center' }
            );

            doc.moveDown();

            doc.fontSize(10).text(
                `Total records: ${result.rows.length}`
            );

            doc.moveDown();

            doc.fontSize(9).table({
                data: [
                    columns,
                    ...result.rows.map(row =>
                        columns.map(column =>
                            String(row[column] ?? '')
                        )
                    )
                ]
            });

            doc.end();
        });

        res.setHeader('Content-Type', 'application/pdf');

        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${view}.pdf"`
        );

        res.send(pdf);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to generate PDF'
        });
    }
});

module.exports = router;