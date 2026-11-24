# Clinic Operations — frontend prototype
Open index.html in a browser (no dependencies, installation, build or server required). Enter any nonempty demo username and password, and select a preview role. All records are fictional. The role restrictions are visual demonstrations, not security.

Files: index.html (markup), style.css (layout and styling), app.js (mock data and interactions).

Features: dashboard, management screens, local create/read/update/delete, search/status filtering, CSV export, report selector for ten Phase II views, responsive layout, and mock role selection. Changes persist in localStorage when supported by the browser. To reset, clear site storage for this page. The mock data shape is intentionally simplified and has no relational constraints. Do not use real patient data.

Backend phase: replace local data access with REST/JSON fetch requests; map exact PostgreSQL columns and IDs; implement server-side authentication, authorization, validation, relational constraints, report queries, external API integration, error handling and PDF export. The report previews are not SQL execution or exact verified SQL semantics. This is not the complete Phase III implementation.
