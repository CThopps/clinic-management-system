-- ROLES: 6 tuples
INSERT INTO roles (role_id, role_name) VALUES
    (1, 'Administrator'),
    (2, 'Provider'),
    (3, 'Patient'),
    (4, 'Receptionist'),
    (5, 'Pharmacist'),
    (6, 'Billing Specialist')
ON CONFLICT DO NOTHING;

-- USERS: 19 tuples
INSERT INTO users (user_id, role_id, username, password_hash, email, created_at) VALUES
    (1, 1, 'admin_sarah', '$argon2id$v=19$m=19456,t=2,p=1$8khDY31mcP4kWUmyyZ2ITw$Ym1bX98OrODMFwvIOiTbl0hy+wjwvauybt0hrZ0y4MU', 'sarah.admin@clinic.local', '2026-08-15 09:00:00'),
    (2, 2, 'dr_house', '$argon2id$v=19$m=19456,t=2,p=1$LhKFhgvDQLim3NRs0eC74Q$O9tE9ovNrY9z5u9b1PaICxKEKXg5uCLuEBOcZSCQF1s', 'greg.house@clinic.local', '2026-08-15 09:00:00'),
    (3, 2, 'dr_cuddy', '$argon2id$v=19$m=19456,t=2,p=1$h9YTYrYbB6wMtN93ONak4Q$lRuJ8Gl3sRlFFqTugF4EVd16LaLwmX3VJWRDw2gVUn4', 'lisa.cuddy@clinic.local', '2026-08-15 09:00:00'),
    (4, 2, 'dr_wilson', '$argon2id$v=19$m=19456,t=2,p=1$bw/un5uGA5nvBepHCwBXPg$ncD3lyMfMC1Ma9r+/vn7d5bXFant0K8jD9T1gmrnmG8', 'james.wilson@clinic.local', '2026-08-15 09:00:00'),
    (5, 2, 'dr_cameron', '$argon2id$v=19$m=19456,t=2,p=1$g2MiphaB2LRjTihaNYI3mw$6+xEFZqF7Oycb76xpBeWRY+XJwwgf1BOWGrzJD6bL1M', 'allison.cameron@clinic.local', '2026-08-15 09:00:00'),
    (6, 2, 'dr_chase', '$argon2id$v=19$m=19456,t=2,p=1$gQDD9BrAZ0tr3aHOE0uINQ$fQ/Lq/K9x2bJZS555ZiT9t/x9kK1zGueZme6AXJwef4', 'robert.chase@clinic.local', '2026-08-15 09:00:00'),
    (7, 2, 'dr_foreman', '$argon2id$v=19$m=19456,t=2,p=1$kc37Mr3ig6LV4dAxJb4n7A$qv0zKMi6S0QQNIyeP7dSnQ2TV8jHS+xIqlg0c4Ws2PE', 'eric.foreman@clinic.local', '2026-08-15 09:00:00'),
    (8, 2, 'dr_park', '$argon2id$v=19$m=19456,t=2,p=1$5g9nThz6M/1ZdZaHguL7cg$O22mjjJETrJJXPkUzRNxdS/cL5kDWyL1jwJUdegarfE', 'allison.park@clinic.local', '2026-08-15 09:00:00'),
    (9, 3, 'john_doe', '$argon2id$v=19$m=19456,t=2,p=1$57Ym4raTqqt/AiUvW+PjHw$ii02utFZy+li+2ZG+mS4L6AW7GdnGr+8mUcS4gyL3z8', 'john.doe@example.test', '2026-08-15 09:00:00'),
    (10, 3, 'jane_smith', '$argon2id$v=19$m=19456,t=2,p=1$d8MbO1Kjpm7duh8OLetf1Q$J0GqXpPnIE/ITv8sWRVMjuQ6V5Mf4xlU16W3jMUyvmI', 'jane.smith@example.test', '2026-08-15 09:00:00'),
    (11, 3, 'robert_taylor', '$argon2id$v=19$m=19456,t=2,p=1$xiwJ/3v10E9WZX1nMWERZg$1t6/DptWsBycBEebIDqlGAckdBt1ohT6ivepO2P5C4M', 'robert.taylor@example.test', '2026-08-15 09:00:00'),
    (12, 3, 'emily_davis', '$argon2id$v=19$m=19456,t=2,p=1$2ZuhOQrOjh6WjUwyrLiu5Q$EBoBmxLpV1iWkiyo/Qa/eqwteOkP1b48xJn6X7PYqKY', 'emily.davis@example.test', '2026-08-15 09:00:00'),
    (13, 3, 'michael_brown', '$argon2id$v=19$m=19456,t=2,p=1$0EdZESrzLbl4Itwcn3Etzw$bWmKTfAHic6F0kHcqB/vZU22JlcF9BT5UqOefXBeMRQ', 'michael.brown@example.test', '2026-08-15 09:00:00'),
    (14, 3, 'jessica_wilson', '$argon2id$v=19$m=19456,t=2,p=1$vC5nMSUwweHsL16AV+R2Dg$ViWuef35KFtfvTfHY6pyjxN6nmFptlBzYkloT/RgLlE', 'jessica.wilson@example.test', '2026-08-15 09:00:00'),
    (15, 3, 'william_miller', '$argon2id$v=19$m=19456,t=2,p=1$RojZD4C46uYYEuFzCGBFJg$PfUnzC148iP5mEgycGTcrQUxvPC9nD/CC01dUN+ooe0', 'william.miller@example.test', '2026-08-15 09:00:00'),
    (16, 3, 'sophia_anderson', '$argon2id$v=19$m=19456,t=2,p=1$cZALsxGjt4jcvYYEB0PcLg$Ru9JGlgtlcndLUMOj6e1zqbai2PPDxVdttPQ2crL1+Y', 'sophia.anderson@example.test', '2026-08-15 09:00:00'),
    (17, 4, 'reception_amy', '$argon2id$v=19$m=19456,t=2,p=1$0i9aHBWP1iFdn/QAu2fm3g$lV/72mYx+0uJS9UqGOmOZLTIh9q3SofMgxc/7oLNn34', 'amy.reception@clinic.local', '2026-08-15 09:00:00'),
    (18, 5, 'pharma_bob', '$argon2id$v=19$m=19456,t=2,p=1$hEbXvRnJhTJZ83u5XoiCzA$i/PrBC7zZkDaseZ2nCzZUu3H4CrjsIlpCCWXinq8u8U', 'bob.pharma@clinic.local', '2026-08-15 09:00:00'),
    (19, 6, 'billing_lee', '$argon2id$v=19$m=19456,t=2,p=1$YEf8twg0ay8zGKOTkmmmuA$914sCTQnvlwSC5gAroDs1Ppsm0VRqICazd5VftIeGVA', 'lee.billing@clinic.local', '2026-08-15 09:00:00')
ON CONFLICT DO NOTHING;

-- PATIENTS: 8 tuples
INSERT INTO patients (patient_id, user_id, first_name, last_name, date_of_birth, phone, emergency_contact) VALUES
    (1, 9, 'John', 'Doe', '1985-04-12', '555-0101', 'Jane Doe (Spouse) - 555-0199'),
    (2, 10, 'Jane', 'Smith', '1990-09-25', '555-0102', 'Tom Smith (Brother) - 555-0198'),
    (3, 11, 'Robert', 'Taylor', '1978-12-03', '555-0103', 'Mary Taylor (Spouse) - 555-0197'),
    (4, 12, 'Emily', 'Davis', '1995-06-15', '555-0104', 'Mark Davis (Father) - 555-0196'),
    (5, 13, 'Michael', 'Brown', '1982-11-20', '555-0105', 'Sarah Brown (Spouse) - 555-0195'),
    (6, 14, 'Jessica', 'Wilson', '2000-01-30', '555-0106', 'David Wilson (Father) - 555-0194'),
    (7, 15, 'William', 'Miller', '1965-07-14', '555-0107', 'Linda Miller (Spouse) - 555-0193'),
    (8, 16, 'Sophia', 'Anderson', '1992-03-22', '555-0108', 'James Anderson (Brother) - 555-0192')
ON CONFLICT DO NOTHING;

-- PROVIDERS: 7 tuples
INSERT INTO providers (provider_id, user_id, first_name, last_name, specialty, license_number) VALUES
    (1, 2, 'Gregory', 'House', 'Diagnostic Medicine', 'LIC-99001'),
    (2, 3, 'Lisa', 'Cuddy', 'Endocrinology', 'LIC-99002'),
    (3, 4, 'James', 'Wilson', 'Oncology', 'LIC-99003'),
    (4, 5, 'Allison', 'Cameron', 'Immunology', 'LIC-99004'),
    (5, 6, 'Robert', 'Chase', 'Surgery', 'LIC-99005'),
    (6, 7, 'Eric', 'Foreman', 'Neurology', 'LIC-99006'),
    (7, 8, 'Allison', 'Park', 'Pediatrics', 'LIC-99007')
ON CONFLICT DO NOTHING;

-- MEDICATIONS: 8 tuples
INSERT INTO medications (medication_id, name, code, stock_quantity, reorder_level, unit_price) VALUES
    (1, 'Amoxicillin 500mg', 'AMOX-500', 150, 30, 12.5),
    (2, 'Lisinopril 10mg', 'LISI-010', 15, 20, 8.75),
    (3, 'Metformin 850mg', 'METF-850', 200, 50, 15.0),
    (4, 'Atorvastatin 20mg', 'ATOR-020', 35, 40, 22.0),
    (5, 'Ibuprofen 800mg', 'IBUP-800', 300, 60, 5.25),
    (6, 'Levothyroxine 50mcg', 'LEVO-050', 120, 25, 18.5),
    (7, 'Omeprazole 20mg', 'OMEP-020', 95, 30, 14.0),
    (8, 'Albuterol Inhaler 90mcg', 'ALBU-090', 10, 25, 35.0)
ON CONFLICT DO NOTHING;

-- APPOINTMENTS: 16 tuples
INSERT INTO appointments (appointment_id, patient_id, provider_id, appointment_date, status, reason_for_visit, is_holiday_closure) VALUES
    (1, 1, 1, '2026-09-01 09:00:00', 'COMPLETED', 'Cough and fever evaluation', FALSE),
    (2, 2, 2, '2026-09-02 10:30:00', 'COMPLETED', 'Diabetes follow-up', FALSE),
    (3, 3, 3, '2026-09-03 11:00:00', 'COMPLETED', 'Oncology follow-up', FALSE),
    (4, 4, 4, '2026-09-04 14:15:00', 'COMPLETED', 'Allergy consultation', FALSE),
    (5, 5, 5, '2026-09-08 09:30:00', 'COMPLETED', 'Post-operative follow-up', FALSE),
    (6, 6, 6, '2026-09-09 13:00:00', 'COMPLETED', 'Headache evaluation', FALSE),
    (7, 7, 1, '2026-09-10 10:00:00', 'COMPLETED', 'Wellness examination', FALSE),
    (8, 1, 1, '2026-10-05 09:00:00', 'COMPLETED', 'Breathing symptoms follow-up', FALSE),
    (9, 2, 2, '2026-10-06 10:30:00', 'COMPLETED', 'Diabetes medication review', FALSE),
    (10, 3, 3, '2026-10-07 11:00:00', 'COMPLETED', 'Blood pressure monitoring', FALSE),
    (11, 4, 4, '2026-10-08 14:15:00', 'NO-SHOW', 'Seasonal allergies follow-up', FALSE),
    (12, 5, 5, '2026-10-09 09:30:00', 'CANCELLED', 'Surgical recovery review', FALSE),
    (13, 1, 1, '2026-11-09 10:00:00', 'SCHEDULED', 'Routine check-in', FALSE),
    (14, 2, 2, '2026-11-10 15:00:00', 'SCHEDULED', 'Quarterly diabetic review', FALSE),
    (15, 3, 1, '2026-11-24 11:00:00', 'SCHEDULED', 'Prescription review', FALSE),
    (16, 5, 2, '2026-12-01 14:00:00', 'SCHEDULED', 'Annual wellness review', FALSE)
ON CONFLICT DO NOTHING;

-- PRESCRIPTIONS: 10 tuples
INSERT INTO prescriptions (prescription_id, patient_id, provider_id, appointment_id, date_issued, notes) VALUES
    (1, 1, 1, 1, '2026-09-01', 'Initial short course as directed.'),
    (2, 2, 2, 2, '2026-09-02', 'Monitor blood glucose.'),
    (3, 3, 3, 3, '2026-09-03', 'Check blood pressure regularly.'),
    (4, 4, 4, 4, '2026-09-04', 'As-needed medicine; no refills.'),
    (5, 5, 5, 5, '2026-09-08', 'Continue once-daily medication.'),
    (6, 6, 6, 6, '2026-09-09', 'Take in the morning.'),
    (7, 7, 1, 7, '2026-09-10', 'Take before breakfast.'),
    (8, 1, 1, 8, '2026-10-05', 'Use inhaler as directed.'),
    (9, 2, 2, 9, '2026-10-06', 'Continue prescribed dose.'),
    (10, 3, 3, 10, '2026-10-07', 'Continue as directed.')
ON CONFLICT DO NOTHING;

-- PRESCRIPTION_ITEMS: 10 tuples
INSERT INTO prescription_items (item_id, prescription_id, medication_id, dosage, frequency, quantity_prescribed, refills_allowed) VALUES
    (1, 1, 1, '500mg', 'Three times daily', 30, 1),
    (2, 2, 3, '850mg', 'Twice daily', 60, 3),
    (3, 3, 2, '10mg', 'Once daily', 30, 2),
    (4, 4, 5, '800mg', 'Every 6 hours as needed', 20, 0),
    (5, 5, 4, '20mg', 'Once nightly', 30, 5),
    (6, 6, 6, '50mcg', 'Once each morning', 90, 2),
    (7, 7, 7, '20mg', 'Once daily', 30, 3),
    (8, 8, 8, '90mcg', 'Two puffs as needed', 1, 2),
    (9, 9, 3, '850mg', 'Twice daily', 60, 3),
    (10, 10, 2, '10mg', 'Once daily', 30, 2)
ON CONFLICT DO NOTHING;

-- REFILL_REQUESTS: 10 tuples
INSERT INTO refill_requests (request_id, prescription_id, patient_id, processed_by_user_id, request_date, status) VALUES
    (1, 1, 1, 18, '2026-10-01 08:30:00', 'APPROVED'),
    (2, 2, 2, NULL, '2026-10-02 09:15:00', 'PENDING'),
    (3, 3, 3, 4, '2026-10-08 10:00:00', 'APPROVED'),
    (4, 4, 4, 18, '2026-10-13 11:45:00', 'DENIED'),
    (5, 5, 5, NULL, '2026-10-14 13:20:00', 'PENDING'),
    (6, 6, 6, 18, '2026-10-15 14:00:00', 'APPROVED'),
    (7, 7, 7, NULL, '2026-10-16 09:10:00', 'PENDING'),
    (8, 8, 1, 2, '2026-10-20 16:30:00', 'APPROVED'),
    (9, 9, 2, NULL, '2026-10-21 12:20:00', 'PENDING'),
    (10, 10, 3, 18, '2026-11-03 11:30:00', 'APPROVED')
ON CONFLICT DO NOTHING;
