BEGIN;

-- Remove previous versions so that changes to their columns are allowed.
DROP VIEW IF EXISTS
    vw_appointment_details,
    vw_busiest_providers,
    vw_repeat_prescription_patients,
    vw_appointment_coverage,
    vw_clinic_contact_directory,
    vw_low_stock_medications,
    vw_pending_refills,
    vw_provider_appointment_counts,
    vw_prescription_details,
    vw_refill_processing_overview;

-- VIEW 1: JOIN AT LEAST THREE TABLES
-- Show appointment information together with patient and provider names.
CREATE VIEW vw_appointment_details AS
SELECT
    a.appointment_id,
    a.appointment_date,
    p.first_name || ' ' || p.last_name AS patient_name,
    pr.first_name || ' ' || pr.last_name AS provider_name,
    a.status
FROM appointments a
JOIN patients p ON a.patient_id = p.patient_id
JOIN providers pr ON a.provider_id = pr.provider_id;

-- VIEW 2: NESTED QUERY WITH ALL AND GROUP BY
-- Find the provider(s) with the most appointments, excluding cancellations.
CREATE VIEW vw_busiest_providers AS
SELECT
    pr.provider_id,
    pr.first_name || ' ' || pr.last_name AS provider_name,
    COUNT(*) AS appointment_count
FROM providers pr
JOIN appointments a ON a.provider_id = pr.provider_id
WHERE a.status <> 'CANCELLED'
GROUP BY pr.provider_id, pr.first_name, pr.last_name
HAVING COUNT(*) >= ALL (
    SELECT COUNT(*)
    FROM appointments
    WHERE status <> 'CANCELLED'
    GROUP BY provider_id
);

-- VIEW 3: CORRELATED NESTED QUERY
-- Find patients who have received more than one prescription.
CREATE VIEW vw_repeat_prescription_patients AS
SELECT
    p.patient_id,
    p.first_name,
    p.last_name
FROM patients p
WHERE (
    SELECT COUNT(*)
    FROM prescriptions rx
    WHERE rx.patient_id = p.patient_id
) > 1;

-- VIEW 4: FULL JOIN
-- Show all providers and their appointments, including providers with none.
CREATE VIEW vw_appointment_coverage AS
SELECT
    pr.provider_id,
    pr.first_name || ' ' || pr.last_name AS provider_name,
    a.appointment_id,
    a.appointment_date,
    a.status
FROM providers pr
FULL OUTER JOIN appointments a
    ON pr.provider_id = a.provider_id;

-- VIEW 5: NESTED QUERY WITH UNION
-- Combine patients and providers into one directory.
CREATE VIEW vw_clinic_contact_directory AS
SELECT person_type, person_id, full_name, email
FROM (
    SELECT
        'Patient' AS person_type,
        p.patient_id AS person_id,
        p.first_name || ' ' || p.last_name AS full_name,
        u.email
    FROM patients p
    JOIN users u ON p.user_id = u.user_id
    UNION
    SELECT
        'Provider' AS person_type,
        pr.provider_id AS person_id,
        pr.first_name || ' ' || pr.last_name AS full_name,
        u.email
    FROM providers pr
    JOIN users u ON pr.user_id = u.user_id
) AS directory;

-- VIEW 6: CUSTOM - LOW STOCK
-- List medications whose stock is at or below the reorder level.
CREATE VIEW vw_low_stock_medications AS
SELECT name, stock_quantity, reorder_level
FROM medications
WHERE stock_quantity <= reorder_level;

-- VIEW 7: CUSTOM - PENDING REFILLS
-- List pending requests and the patients who made them.
CREATE VIEW vw_pending_refills AS
SELECT
    rr.request_id,
    p.first_name || ' ' || p.last_name AS patient_name,
    rr.request_date,
    rr.status
FROM refill_requests rr
JOIN patients p ON rr.patient_id = p.patient_id
WHERE rr.status = 'PENDING';

-- VIEW 8: CUSTOM - APPOINTMENTS PER PROVIDER
-- Count all appointments for each provider, including providers with zero.
CREATE VIEW vw_provider_appointment_counts AS
SELECT
    pr.provider_id,
    pr.first_name || ' ' || pr.last_name AS provider_name,
    COUNT(a.appointment_id) AS total_appointments
FROM providers pr
LEFT JOIN appointments a ON a.provider_id = pr.provider_id
GROUP BY pr.provider_id, pr.first_name, pr.last_name;

-- VIEW 9: CUSTOM - PRESCRIPTION DETAILS
-- Show the patient, medication, and dosage for each prescription item.
CREATE VIEW vw_prescription_details AS
SELECT
    rx.prescription_id,
    p.first_name || ' ' || p.last_name AS patient_name,
    m.name AS medication_name,
    pi.dosage,
    pi.frequency
FROM prescriptions rx
JOIN patients p ON rx.patient_id = p.patient_id
JOIN prescription_items pi ON rx.prescription_id = pi.prescription_id
JOIN medications m ON pi.medication_id = m.medication_id;

-- VIEW 10: CUSTOM - REFILL STATUS
-- Show refill status and the username of its processor (NULL if unassigned).
CREATE VIEW vw_refill_processing_overview AS
SELECT
    rr.request_id,
    p.first_name || ' ' || p.last_name AS patient_name,
    rr.status,
    u.username AS processed_by
FROM refill_requests rr
JOIN patients p ON rr.patient_id = p.patient_id
LEFT JOIN users u ON rr.processed_by_user_id = u.user_id;

COMMIT;