# Small Clinic Operations Database

**SOFE 3700U — Data Management Systems | Fall 2026 | Group 25**

Clinic Operations is an internal staff portal for managing a small clinic's patients, providers, appointments, prescriptions, refill requests and medication inventory. The application connects a browser-based interface to a PostgreSQL database through a Node.js REST API.

This project is an academic demonstration using synthetic records only. It is not intended for production use or real patient information.

## Features

- Session-based login and logout with role-based access restrictions.
- Create, read, update and delete operations for operational records and staff accounts, subject to role permissions.
- Appointment search and status filtering through SQL queries on the backend.
- Dynamic forms, input validation, error handling and asynchronous Fetch API requests.
- Dashboard with clinic statistics and a Chart.js chart of appointments per provider.
- HTML table outputs for all ten Phase II SQL views.
- CSV export and PDF report export.
- Canadian public holiday import for 2026 using an external REST API, with results stored in PostgreSQL and displayed on a separate page.
- Refined frontend with shared styling and responsive staff navigation.

## Technology stack

| Component | Technology |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Database connectivity | `pg` (node-postgres) |
| Authentication | `express-session` |
| Configuration | `dotenv` |
| Charts | Chart.js |
| PDF export | PDFKit |
| External API | Nager.Date public holidays API |

The frontend communicates with the backend through JSON requests. The backend executes SQL against PostgreSQL and returns results to the browser. The project does not require a frontend build step.

## Prerequisites

- Node.js 22 or newer (an LTS release is recommended), including npm.
- PostgreSQL installed and running locally.
- pgAdmin 4 for database setup and administration.
- Git or GitHub Desktop to obtain the repository.
- A modern web browser.
- Internet access for installing dependencies and importing public holiday data.

## Installation and setup

### 1. Obtain the project

Clone the repository using GitHub Desktop or Git, then open the local repository in VS Code. Use the intended project branch; the main branch is the stable baseline after changes are merged.

Run all terminal commands from the project root, where `package.json` is located.

### 2. Install dependencies

```powershell
npm.cmd ci
```

On macOS or Linux, use `npm ci` instead. If the repository does not contain a lockfile, use `npm install` (or `npm.cmd install` on Windows).

Do not copy `node_modules` between computers. Install dependencies locally using the project's package files.

### 3. Set up the PostgreSQL database

Create a database named `clinic_database` in pgAdmin under the local PostgreSQL server. Use **one** of the following setup methods.

#### Option A — Restore a completed database backup (recommended)

This is the preferred method when transferring the completed project between machines because it preserves the current schema, records, SQL views and sequence values.

1. On the source machine, right-click `clinic_database` in pgAdmin and select **Backup**.
2. Choose the **Custom** format and save the file as `clinic_database.backup` in a known location.
3. Transfer the backup securely to the target machine.
4. On the target machine, create a new, empty `clinic_database` database.
5. Right-click the new database and choose **Restore**. Select the backup file and the **Custom or tar** format.
6. Complete the restore and refresh the database tree. Check **Schemas > public > Tables** and **Views**.

The restore should use a compatible PostgreSQL version. If the original database uses a different owner, restore with ownership omitted or with the appropriate local database role.

Do not run the original schema and seed scripts after successfully restoring the completed database.

#### Option B — Build a fresh database from SQL scripts

For a new, empty database, open the pgAdmin Query Tool for `clinic_database` and execute the project's SQL setup scripts in the following order:

| Order | Script | Purpose |
| --- | --- | --- |
| 1 | `schema.sql` | Creates the original tables and relationships in the `public` schema. |
| 2 | `sample_data.sql` | Populates the database with demonstration records. |
| 3 | `views.sql` | Creates the ten Phase II SQL views. |
| 4 | `demo_auth_setup.sql` | Applies the authentication column change and demo passwords. |
| 5 | `sync_sequences.sql` | Synchronizes generated ID sequences with the seeded records. |
| 6 | `holidays.sql` | Creates the public holidays table. |

The final three scripts are Phase III setup steps. If they are not present in the checkout, use the corresponding SQL below to complete the original Phase II schema. Do not repeat the authentication migration on a database that already has the `password` column.

```sql
-- Authentication setup: run once on the original schema.
ALTER TABLE public.users RENAME COLUMN password_hash TO password;
UPDATE public.users SET password = 'demo123';
```

```sql
-- Synchronize sequences after loading sample data.
SELECT setval(pg_get_serial_sequence('public.users', 'user_id'),
              COALESCE(MAX(user_id), 1), MAX(user_id) IS NOT NULL) FROM public.users;
SELECT setval(pg_get_serial_sequence('public.patients', 'patient_id'),
              COALESCE(MAX(patient_id), 1), MAX(patient_id) IS NOT NULL) FROM public.patients;
SELECT setval(pg_get_serial_sequence('public.providers', 'provider_id'),
              COALESCE(MAX(provider_id), 1), MAX(provider_id) IS NOT NULL) FROM public.providers;
SELECT setval(pg_get_serial_sequence('public.medications', 'medication_id'),
              COALESCE(MAX(medication_id), 1), MAX(medication_id) IS NOT NULL) FROM public.medications;
SELECT setval(pg_get_serial_sequence('public.appointments', 'appointment_id'),
              COALESCE(MAX(appointment_id), 1), MAX(appointment_id) IS NOT NULL) FROM public.appointments;
SELECT setval(pg_get_serial_sequence('public.prescriptions', 'prescription_id'),
              COALESCE(MAX(prescription_id), 1), MAX(prescription_id) IS NOT NULL) FROM public.prescriptions;
SELECT setval(pg_get_serial_sequence('public.prescription_items', 'item_id'),
              COALESCE(MAX(item_id), 1), MAX(item_id) IS NOT NULL) FROM public.prescription_items;
SELECT setval(pg_get_serial_sequence('public.refill_requests', 'request_id'),
              COALESCE(MAX(request_id), 1), MAX(request_id) IS NOT NULL) FROM public.refill_requests;
```

```sql
CREATE TABLE IF NOT EXISTS public.holidays (
    holiday_date DATE NOT NULL,
    holiday_name TEXT NOT NULL,
    PRIMARY KEY (holiday_date, holiday_name)
);
```

A fresh installation from the original seed scripts may not include records added later through the application. Import public holidays from the portal after starting the server.

### 4. Configure the environment

Create a file named `.env` in the project root, alongside `package.json`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_local_postgresql_password
DB_NAME=clinic_database
SESSION_SECRET=your_random_session_secret
```

Replace the password with the password for your local PostgreSQL account. Adjust the host, port and username if your installation differs.

Generate a random session secret using:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output into `SESSION_SECRET`.

The `.env` file contains machine-specific credentials and must not be committed to Git. Create it separately on each machine. No external API key is required for the holiday import.

### 5. Start the application

From the project root:

```powershell
node backend/server.js
```

Open <http://localhost:3000> in a browser. Keep the terminal running while using the application. Press `Ctrl+C` to stop the server.

After changing backend code or environment variables, restart the server. After changing frontend files, hard-refresh the browser with `Ctrl+F5` on Windows.

## Demonstration accounts

The following accounts are available in the original demo seed data after applying the authentication setup:

| Role | Username | Demo password |
| --- | --- | --- |
| Administrator | `admin_sarah` | `demo123` |
| Provider | `dr_house` | `demo123` |
| Receptionist | `reception_amy` | `demo123` |
| Pharmacist | `pharma_bob` | `demo123` |

These credentials are exclusively for synthetic local demonstration data. Never reuse them in another system.

### Role permissions

**Manage** includes create, read, update and delete operations, subject to database constraints and validation. **Read** permits viewing records. A dash indicates no access through the staff portal.

| Module | Administrator | Provider | Receptionist | Pharmacist |
| --- | --- | --- | --- | --- |
| Dashboard | Read | Read | — | — |
| Patients | Manage | Read | Manage | — |
| Providers | Manage | Read | Read | — |
| Appointments | Manage | Manage | Manage | — |
| Prescriptions | Manage | Manage | — | Read |
| Refill requests | Manage | Manage | — | Manage |
| Inventory | Manage | Read | — | Manage |
| Reports / Views | Read and export | — | — | — |
| Staff management | Manage | — | — | — |
| Public holidays | Read and import | — | — | — |

Patient and Billing Specialist roles exist in the original database, but are not enabled for staff-portal login. No dedicated Guest role is implemented.

## Using the application

After signing in, select an available module from the sidebar. Use the forms to add or edit records where your role allows it. Database constraints may prevent deletion of records that are referenced by other records.

Administrators can open **Reports / Views**, select one of the ten SQL views, review its results and export the selected report as CSV or PDF. The dashboard also provides a link to **Canadian Public Holidays**. Use **Import Holidays** to fetch and save the 2026 calendar, then view the stored records. Repeated imports avoid duplicate date/name pairs.

The holiday calendar is reference information only; it does not automatically change appointment records or prevent bookings.

## Database views

1. `vw_appointment_details`
2. `vw_busiest_providers`
3. `vw_repeat_prescription_patients`
4. `vw_appointment_coverage`
5. `vw_clinic_contact_directory`
6. `vw_low_stock_medications`
7. `vw_pending_refills`
8. `vw_provider_appointment_counts`
9. `vw_prescription_details`
10. `vw_refill_processing_overview`

All ten views are available through the administrator Reports page.

## Project structure

```text
clinic-management-system/
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   └── routes/
│       ├── auth.js
│       ├── appointments.js
│       ├── dashboard.js
│       ├── holidays.js
│       ├── medications.js
│       ├── patients.js
│       ├── prescriptions.js
│       ├── providers.js
│       ├── refills.js
│       ├── reports.js
│       └── staff.js
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   └── holidays.html
├── database/             # SQL setup scripts (location may vary)
├── package.json
├── package-lock.json
├── .gitignore
├── .env                  # Local configuration; not tracked by Git
└── README.md
```

## Troubleshooting

| Issue | Resolution |
| --- | --- |
| `Cannot find module` | Install the project dependencies from the root directory. |
| PowerShell blocks `npm.ps1` | Use `npm.cmd` in place of `npm`. |
| `database "clinic_database" does not exist` | Create and populate or restore the database on the local PostgreSQL server. |
| `password authentication failed` | Verify the PostgreSQL credentials in `.env`. |
| `relation "users" does not exist` | Check the database name and whether the schema was restored or created. |
| `column "password" does not exist` | Apply the authentication migration to an original Phase II database. |
| Login fails | Inspect the Node.js terminal for errors; verify the database and demo account. |
| Holiday import fails | Check internet access, external API availability and the holidays table. |
| Port 3000 already in use | Stop the other server or change `PORT` and open the corresponding URL. |
| Frontend changes do not appear | Hard-refresh and confirm that files were saved in the correct repository. |

Git synchronizes source code, not live PostgreSQL data, environment files or installed dependencies. Each machine has an independent local database unless explicitly configured to use a shared database server.

## Testing checklist

- Start the server and sign in with each supported staff role.
- Verify navigation and access restrictions; sign out and confirm protected data is unavailable.
- Check the permitted CRUD operations using synthetic test records.
- Test appointment search and status filtering.
- Confirm dashboard counts and chart load.
- Open all ten views and verify CSV and PDF exports.
- Import public holidays, refresh the page and confirm records persist without duplication.
- Check input validation and database constraint error messages.

## Scope and limitations

- This is a local academic application, not a production clinical system.
- Demo passwords are stored in plaintext. Password hashing, production-grade session storage, HTTPS and further security hardening would be necessary before real deployment.
- The staff portal has no dedicated Guest role or patient-facing access.
- Appointment scheduling does not automatically prevent double-booking or apply holiday closures.
- Medication inventory is managed independently; prescriptions and refill requests do not automatically deduct stock.
- Holiday import is limited to the implemented 2026 Canadian calendar and requires internet access.

Only synthetic data should be used. Keep database backups and environment secrets outside public repositories.
