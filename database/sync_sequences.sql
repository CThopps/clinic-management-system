SELECT setval(
    pg_get_serial_sequence('public.users', 'user_id'),
    (SELECT MAX(user_id) FROM public.users)
);

SELECT setval(
    pg_get_serial_sequence('public.patients', 'patient_id'),
    (SELECT MAX(patient_id) FROM public.patients)
);

SELECT setval(
    pg_get_serial_sequence('public.providers', 'provider_id'),
    (SELECT MAX(provider_id) FROM public.providers)
);

SELECT setval(
    pg_get_serial_sequence('public.appointments', 'appointment_id'),
    (SELECT MAX(appointment_id) FROM public.appointments)
);

SELECT setval(
    pg_get_serial_sequence('public.medications', 'medication_id'),
    (SELECT MAX(medication_id) FROM public.medications)
);

SELECT setval(
    pg_get_serial_sequence('public.prescriptions', 'prescription_id'),
    (SELECT MAX(prescription_id) FROM public.prescriptions)
);

SELECT setval(
    pg_get_serial_sequence('public.prescription_items', 'item_id'),
    (SELECT MAX(item_id) FROM public.prescription_items)
);

SELECT setval(
    pg_get_serial_sequence('public.refill_requests', 'request_id'),
    (SELECT MAX(request_id) FROM public.refill_requests)
);