// Frontend-only data layer. Replace these operations with fetch() calls when the API is ready.
const seed = {
  patients: [
    { id: 1, name: 'Alex Morgan', email: 'alex@example.test', phone: '555-0101' },
    { id: 2, name: 'Jamie Chen', email: 'jamie@example.test', phone: '555-0102' },
    { id: 3, name: 'Taylor Singh', email: 'taylor@example.test', phone: '555-0103' },
    { id: 4, name: 'Jordan Lee', email: 'jordan@example.test', phone: '555-0104' }
  ],
  providers: [
    { id: 1, name: 'Dr. Rivera', specialty: 'Family medicine' },
    { id: 2, name: 'Dr. Patel', specialty: 'Internal medicine' },
    { id: 3, name: 'Dr. Wilson', specialty: 'General practice' }
  ],
  appointments: [
    { id: 1, patient: 'Alex Morgan', provider: 'Dr. Rivera', date: '2026-12-01', status: 'Scheduled' },
    { id: 2, patient: 'Jamie Chen', provider: 'Dr. Patel', date: '2026-12-02', status: 'Scheduled' },
    { id: 3, patient: 'Taylor Singh', provider: 'Dr. Rivera', date: '2026-12-02', status: 'Completed' },
    { id: 4, patient: 'Jordan Lee', provider: 'Dr. Wilson', date: '2026-12-03', status: 'Cancelled' },
    { id: 5, patient: 'Alex Morgan', provider: 'Dr. Rivera', date: '2026-12-04', status: 'Scheduled' }
  ],
  prescriptions: [
    { id: 1, patient: 'Alex Morgan', medication: 'Amoxicillin', provider: 'Dr. Rivera', status: 'Active' },
    { id: 2, patient: 'Jamie Chen', medication: 'Metformin', provider: 'Dr. Patel', status: 'Active' },
    { id: 3, patient: 'Alex Morgan', medication: 'Cetirizine', provider: 'Dr. Rivera', status: 'Active' }
  ],
  refills: [
    { id: 1, patient: 'Jamie Chen', medication: 'Metformin', status: 'Pending' },
    { id: 2, patient: 'Alex Morgan', medication: 'Cetirizine', status: 'Approved' }
  ],
  inventory: [
    { id: 1, medication: 'Amoxicillin', quantity: 80, threshold: 20 },
    { id: 2, medication: 'Metformin', quantity: 12, threshold: 25 },
    { id: 3, medication: 'Cetirizine', quantity: 45, threshold: 15 }
  ],
  staff: [
    { id: 1, name: 'Demo administrator', role: 'Administrator' },
    { id: 2, name: 'Dr. Rivera', role: 'Provider' },
    { id: 3, name: 'Demo receptionist', role: 'Front desk' }
  ]
};
const config = {
  patients: ['Patients', 'Manage patient contact records.', 'name', 'email', 'phone'],
  providers: ['Providers', 'Manage clinic providers.', 'name', 'specialty'],
  appointments: ['Appointments', 'Schedule and track patient visits.', 'patient', 'provider', 'date', 'status'],
  prescriptions: ['Prescriptions', 'Review and manage medication prescriptions.', 'patient', 'medication', 'provider', 'status'],
  refills: ['Refill requests', 'Review and process prescription refill requests.', 'patient', 'medication', 'status'],
  inventory: ['Medication inventory', 'Track medication stock and reorder thresholds.', 'medication', 'quantity', 'threshold'],
  staff: ['Staff management', 'Manage staff account roles.', 'name', 'role']
};
const reports = [
  ['vw_appointment_details', 'Appointment details', 'appointments'],
  ['vw_busiest_providers', 'Busiest providers', 'counts'],
  ['vw_repeat_prescription_patients', 'Repeat prescription patients', 'repeat'],
  ['vw_appointment_coverage', 'Appointment coverage', 'coverage'],
  ['vw_clinic_contact_directory', 'Clinic contact directory', 'directory'],
  ['vw_low_stock_medications', 'Low stock medications', 'low'],
  ['vw_pending_refills', 'Pending refills', 'pending'],
  ['vw_provider_appointment_counts', 'Provider appointment counts', 'counts'],
  ['vw_prescription_details', 'Prescription details', 'prescriptions'],
  ['vw_refill_processing_overview', 'Refill processing overview', 'refills']
];
let data;
try {
  data = JSON.parse(localStorage.getItem('clinic-demo-v1')) || structuredClone(seed)
} catch {
  data = structuredClone(seed)
}
let page = 'dashboard', role = null, report = 0, editId = null;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const label = s => s === 'id' ? 'ID' : s[0].toUpperCase() + s.slice(1);
const save = () => localStorage.setItem('clinic-demo-v1', JSON.stringify(data));

function toast(s) {
  $('#toast').textContent = s;
  $('#toast').style.display = 'block';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('#toast').style.display = 'none', 2500)
}

function allowed(k) {
    if (role === 'Administrator') {
        return true;
    }
    if (role === 'Provider') {
        return !['staff', 'reports'].includes(k);
    }
    if (role === 'Receptionist') {
        return ['patients', 'providers', 'appointments'].includes(k);
    }
    if (role === 'Pharmacist') {
        return ['prescriptions', 'refills', 'inventory'].includes(k);
    }
    return false;
}

function canEdit(k) {
    if (!allowed(k)) return false;
    if (role === 'Administrator') return true;
    if (role === 'Provider') {
        return ['appointments', 'prescriptions', 'refills'].includes(k);
    }
    if (role === 'Receptionist') {
        return ['patients', 'appointments'].includes(k);
    }
    if (role === 'Pharmacist') {
        return ['inventory', 'refills'].includes(k);
    }
    return false;
}

function nav() {
  const links = [['dashboard', '▦', 'Dashboard'], ['patients', '♙', 'Patients'], ['providers', '✚', 'Providers'], ['appointments', '▣', 'Appointments'], ['prescriptions', '▤', 'Prescriptions'], ['refills', '↻', 'Refill requests'], ['inventory', '▧', 'Inventory'], ['reports', '▥', 'Reports / Views'], ['staff', '⚙', 'Staff management']];
  $('#nav').innerHTML = '<div class="nav-label">Workspace</div>' + links.filter(x => allowed(x[0])).map(x => `<button data-page="${x[0]}" class="${page === x[0] ? 'active' : ''}"><span>${x[1]}</span>${x[2]}</button>`).join('');
  $('#nav').querySelectorAll('button').forEach(b => b.onclick = () => {
    page = b.dataset.page;
    $('aside').classList.remove('open');
    render()
  })
}

function table(rows, cols, editable = false) {
  return `<div class="table-wrap"><table><thead><tr>${cols.map(c => `<th>${esc(label(c))}</th>`).join('')}${editable ? '<th>Actions</th>' : ''}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${cols.map(c => `<td>${c === 'status' ? `<span class="pill ${['Pending', 'Scheduled'].includes(r[c]) ? 'warn' : ['Cancelled', 'Rejected'].includes(r[c]) ? 'muted' : ''}">${esc(r[c])}</span>` : esc(r[c])}</td>`).join('')}${editable ? `<td><button class="small" data-edit="${Number(r.id)}">Edit</button> <button class="small danger" data-delete="${Number(r.id)}">Delete</button></td>` : ''}</tr>`).join('') : `<tr><td colspan="${cols.length + Number(editable)}">No matching records.</td></tr>`}</tbody></table></div>`
}

function counts() {
  return data.providers.map(p => ({ provider: p.name, appointments: data.appointments.filter(a => a.provider === p.name).length }))
}

function dashboard() {
  let pending = data.refills.filter(r => r.status === 'Pending').length, low = data.inventory.filter(r => r.quantity <= r.threshold).length;
  let stats = [['Patients', data.patients.length, 'Registered records'], ['Appointments', data.appointments.length, 'All recorded visits'], ['Pending refills', pending, 'Awaiting review'], ['Low stock', low, 'Needs attention']];
  let c = counts(), max = Math.max(1, ...c.map(x => x.appointments));
  return `<div class="heading"><div><h1>Dashboard</h1><p>Overview of your clinic’s daily operations.</p></div><button class="primary" id="openAppointments">View appointments</button></div><div class="cards">${stats.map(s => `<div class="card"><small>${s[0]}</small><strong>${s[1]}</strong><span class="detail">${s[2]}</span></div>`).join('')}</div><div class="columns"><div class="panel"><h2>Appointments by provider</h2>${c.map(x => `<div class="bar-row"><span>${esc(x.provider)}</span><div class="track"><div class="fill" style="width:${100 * x.appointments / max}%"></div></div><b>${x.appointments}</b></div>`).join('')}<div class="note">Live chart from local demonstration records</div></div><div class="panel"><h2>Inventory alerts</h2>${table(data.inventory.filter(r => r.quantity <= r.threshold), ['medication', 'quantity', 'threshold'])}</div></div><div class="panel"><h2>Scheduled appointments</h2>${table(data.appointments.filter(a => a.status === 'Scheduled'), ['patient', 'provider', 'date', 'status'])}</div>`
}

function management() {
  let [title, desc, ...fields] = config[page];
  let options = [...new Set(data[page].map(r => r.status).filter(Boolean))];
  return `<div class="heading"><div><h1>${title}</h1><p>${desc}</p></div>${canEdit(page) ? '<button class="primary" id="add">+ Add record</button>' : ''}</div><div class="panel"><div class="toolbar"><input type="search" id="search" placeholder="Search records…" aria-label="Search records">${options.length ? `<select id="filter" aria-label="Filter status"><option value="">All statuses</option>${options.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}<button id="export">Export CSV</button></div><div id="results">${table(data[page], ['id', ...fields], canEdit(page))}</div><div class="note" id="recordCount">${data[page].length} records · Local demo data</div></div>`
}

function filtered() {
  let q = ($('#search')?.value || '').toLowerCase(), f = $('#filter')?.value || '';
  return data[page].filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(q)) && (!f || r.status === f))
}

function refreshTable() {
  let rows = filtered();
  $('#results').innerHTML = table(rows, ['id', ...config[page].slice(2)], canEdit(page));
  $('#recordCount').textContent = `${rows.length} records · Local demo data`;
  bindRows()
}

function bindRows() {
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openEditor(Number(b.dataset.edit)));
  document.querySelectorAll('[data-delete]').forEach(b => b.onclick = () => {
    if (!canEdit(page)) return;
    if (confirm('Delete this demo record?')) {
      data[page] = data[page].filter(r => r.id !== Number(b.dataset.delete));
      save();
      render();
      toast('Record deleted')
    }
  })
}

function openEditor(id = null) {
  if (!canEdit(page)) return;
  editId = id;
  let r = data[page].find(x => x.id === id) || {};
  $('#formTitle').textContent = id ? 'Edit record' : 'Add record';
  $('#fields').innerHTML = config[page].slice(2).map(f => {
    let opts = f === 'patient' ? data.patients.map(x => x.name) : f === 'provider' ? data.providers.map(x => x.name) : f === 'medication' && page !== 'inventory' ? data.inventory.map(x => x.medication) : f === 'role' ? ['Administrator', 'Provider', 'Front desk'] : f === 'status' ? ({ appointments: ['Scheduled', 'Completed', 'Cancelled'], prescriptions: ['Active', 'Completed', 'Cancelled'], refills: ['Pending', 'Approved', 'Rejected'] })[page] : null;
    let type = ({ email: 'email', date: 'date', quantity: 'number', threshold: 'number', phone: 'tel' })[f] || 'text';
    return `<label>${label(f)}${opts ? `<select name="${f}" required><option value="">Select…</option>${opts.map(o => `<option ${r[f] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` : `<input name="${f}" type="${type}" ${type === 'number' ? 'min="0" step="1"' : ''} value="${esc(r[f])}" required>`}</label>`
  }).join('');
  $('#editor').showModal()
}

$('#recordForm').onsubmit = e => {
  e.preventDefault();
  if (!canEdit(page)) return;
  let r = Object.fromEntries(new FormData(e.target));
  for (let k of ['quantity', 'threshold']) if (k in r) r[k] = Number(r[k]);
  if (editId) {
    let i = data[page].findIndex(x => x.id === editId);
    data[page][i] = { id: editId, ...r }
  } else data[page].push({ id: Math.max(0, ...data[page].map(x => x.id)) + 1, ...r });
  save();
  $('#editor').close();
  render();
  toast('Record saved')
};
$('#cancel').onclick = () => $('#editor').close();

function reportRows(type) {
  switch (type) {
    case 'counts':
      return [counts(), ['provider', 'appointments']];
    case 'repeat':
      return [data.patients.map(p => ({ patient: p.name, prescriptions: data.prescriptions.filter(r => r.patient === p.name).length })).filter(p => p.prescriptions > 1), ['patient', 'prescriptions']];
    case 'coverage':
      return [data.providers.map(p => ({ provider: p.name, scheduled: data.appointments.filter(a => a.provider === p.name && a.status === 'Scheduled').length })), ['provider', 'scheduled']];
    case 'directory':
      return [data.patients.map(p => ({ name: p.name, email: p.email, phone: p.phone })), ['name', 'email', 'phone']];
    case 'low':
      return [data.inventory.filter(r => r.quantity <= r.threshold), ['medication', 'quantity', 'threshold']];
    case 'pending':
      return [data.refills.filter(r => r.status === 'Pending'), ['patient', 'medication', 'status']];
    default:
      return [data[type], config[type].slice(2)]
  }
}

function reportPage() {
  let [rows, cols] = reportRows(reports[report][2]);
  if (report === 1) rows = [...rows].sort((a, b) => b.appointments - a.appointments).slice(0, 1);
  return `<h1>Reports & SQL views</h1><p>Preview the ten Phase II report interfaces.</p><div class="report-list">${reports.map((r, i) => `<button data-report="${i}" class="${i === report ? 'active' : ''}">${i + 1}. ${r[1]}</button>`).join('')}</div><div class="panel"><div class="heading"><div><h2>${reports[report][1]}</h2><span class="note">${reports[report][0]}</span></div><button id="reportExport">Export CSV</button></div>${table(rows, cols)}<div class="note">Illustrative JavaScript results only. Actual SQL view results will come from the backend.</div></div>`
}

function csv(rows, cols) {
  let quote = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  let blob = new Blob([[cols.map(quote).join(','), ...rows.map(r => cols.map(c => quote(r[c])).join(','))].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  let a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = page + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}


async function renderPatients() {
    const editable =
        role === 'Administrator' || role === 'Receptionist';

    let patients = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="patientModule">
            <h1>Patients</h1>

            <div class="panel">
                <input id="search" placeholder="Search patients...">

                ${editable ? `
                    <button id="addPatient" class="primary">
                        Add Patient
                    </button>
                ` : ''}

                <button id="export">Export CSV</button>

                <p id="patientMessage" role="alert"></p>

                <div id="patientEditor" hidden>
                    <h2 id="patientFormTitle">Add Patient</h2>

                    <form id="patientForm">
                        <label>Username
                            <input name="username" required>
                        </label>

                        <label>First Name
                            <input name="first_name" required>
                        </label>

                        <label>Last Name
                            <input name="last_name" required>
                        </label>

                        <label>Email
                            <input name="email" type="email" required>
                        </label>

                        <label>Date of Birth
                            <input name="date_of_birth" type="date" required>
                        </label>

                        <label>Phone
                            <input name="phone" type="tel" required>
                        </label>

                        <label>Emergency Contact
                            <input name="emergency_contact" required>
                        </label>

                        <button type="submit" class="primary">
                            Save Patient
                        </button>

                        <button type="button" id="cancelPatient">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#patientModule');
    const form = $('#patientForm');
    const editor = $('#patientEditor');
    const message = $('#patientMessage');
    const results = $('#results');
    const search = $('#search');

    // Display success or error messages
    function notify(text, error = false) {
        message.textContent = text;
        message.style.color = error ? '#a32d35' : '#0d9488';
    }

    // Send requests to the patient API
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            showLogin();
            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Filter displayed patients
    function filteredPatients() {
        const term = search.value.toLowerCase();

        return patients.filter(patient =>
            [patient.name, patient.email, patient.phone]
                .join(' ')
                .toLowerCase()
                .includes(term)
        );
    }

    // Display patient records
    function displayPatients() {
        const rows = filteredPatients();

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        ${editable ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(patient => {
            const tr = document.createElement('tr');

            ['id', 'name', 'email', 'phone'].forEach(column => {
                const td = document.createElement('td');
                td.textContent = patient[column];
                tr.appendChild(td);
            });

            if (editable) {
                const actions = document.createElement('td');

                const edit = document.createElement('button');
                edit.textContent = 'Edit';
                edit.onclick = () => openPatientForm(patient);

                const remove = document.createElement('button');
                remove.textContent = 'Delete';
                remove.onclick = () => deletePatient(patient.id);

                actions.append(edit, ' ', remove);
                tr.appendChild(actions);
            }

            tbody.appendChild(tr);
        });

        $('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ patients from PostgreSQL
    async function loadPatients() {
        try {
            patients = await request('/api/patients');

            if (module.isConnected) {
                displayPatients();
            }

        } catch (error) {
            notify(error.message, true);
        }
    }

    // Open form for adding or editing
    function openPatientForm(patient = null) {
        if (!editable) return;

        form.reset();
        notify('');

        editingId = patient ? patient.id : null;

        $('#patientFormTitle').textContent =
            patient ? 'Edit Patient' : 'Add Patient';

        form.elements.username.disabled = patient !== null;

        if (patient) {
            [
                'username',
                'first_name',
                'last_name',
                'email',
                'date_of_birth',
                'phone',
                'emergency_contact'
            ].forEach(field => {
                form.elements[field].value = patient[field] || '';
            });
        }

        editor.hidden = false;
    }

    // CREATE or UPDATE patient
    form.onsubmit = async event => {
        event.preventDefault();

        if (!editable) return;

        const data = Object.fromEntries(new FormData(form));
        const updating = editingId !== null;

        const url = updating
            ? `/api/patients/${editingId}`
            : '/api/patients';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            notify(result.message);
            await loadPatients();

        } catch (error) {
            notify(error.message, true);

        } finally {
            button.disabled = false;
        }
    };

    // DELETE patient
    async function deletePatient(id) {
        if (!editable) return;

        if (!confirm('Are you sure you want to delete this patient?')) {
            return;
        }

        try {
            const result = await request(`/api/patients/${id}`, {
                method: 'DELETE'
            });

            editor.hidden = true;
            notify(result.message);

            await loadPatients();

        } catch (error) {
            notify(error.message, true);
        }
    }

    // Button and search events
    if (editable) {
        $('#addPatient').onclick = () => openPatientForm();
    }

    $('#cancelPatient').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    search.oninput = displayPatients;

    $('#export').onclick = () => {
        csv(filteredPatients(), ['id', 'name', 'email', 'phone']);
    };

    await loadPatients();
}


async function renderProviders() {
    const editable = role === 'Administrator';

    let providers = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="providerModule">
            <h1>Providers</h1>

            <div class="panel">
                <input id="search" placeholder="Search providers...">

                ${editable ? `
                    <button id="addProvider" class="primary">
                        Add Provider
                    </button>
                ` : ''}

                <button id="export">Export CSV</button>

                <p id="providerMessage" role="alert"></p>

                <div id="providerEditor" hidden>
                    <h2 id="providerFormTitle">Add Provider</h2>

                    <form id="providerForm">
                        <label>Username
                            <input name="username" required>
                        </label>

                        <label>First Name
                            <input name="first_name" required>
                        </label>

                        <label>Last Name
                            <input name="last_name" required>
                        </label>

                        <label>Email
                            <input name="email" type="email" required>
                        </label>

                        <label>Specialty
                            <input name="specialty" required>
                        </label>

                        <label>License Number
                            <input name="license_number" required>
                        </label>

                        <button type="submit" class="primary">
                            Save Provider
                        </button>

                        <button type="button" id="cancelProvider">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#providerModule');
    const form = $('#providerForm');
    const editor = $('#providerEditor');
    const message = $('#providerMessage');
    const results = $('#results');
    const search = $('#search');

    const columns = [
        'id', 'name', 'email', 'specialty', 'license_number'
    ];

    // Display success or error messages
    function notify(text, error = false) {
        message.textContent = text;
        message.style.color = error ? '#a32d35' : '#0d9488';
    }

    // Send requests to the provider API
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Filter displayed providers
    function filteredProviders() {
        const term = search.value.toLowerCase();

        return providers.filter(provider =>
            [
                provider.name,
                provider.email,
                provider.specialty,
                provider.license_number
            ]
                .join(' ')
                .toLowerCase()
                .includes(term)
        );
    }

    // Display provider records
    function displayProviders() {
        const rows = filteredProviders();

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Specialty</th>
                        <th>License Number</th>
                        ${editable ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(provider => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');
                td.textContent = provider[column];
                tr.appendChild(td);
            });

            if (editable) {
                const actions = document.createElement('td');

                const edit = document.createElement('button');
                edit.textContent = 'Edit';
                edit.onclick = () => openProviderForm(provider);

                const remove = document.createElement('button');
                remove.textContent = 'Delete';
                remove.onclick = () => deleteProvider(provider.id);

                actions.append(edit, ' ', remove);
                tr.appendChild(actions);
            }

            tbody.appendChild(tr);
        });

        $('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ providers from PostgreSQL
    async function loadProviders() {
        try {
            providers = await request('/api/providers');

            if (module.isConnected) {
                displayProviders();
            }

        } catch (error) {
            notify(error.message, true);
        }
    }

    // Open form for adding or editing
    function openProviderForm(provider = null) {
        if (!editable) return;

        form.reset();
        notify('');

        editingId = provider ? provider.id : null;

        $('#providerFormTitle').textContent =
            provider ? 'Edit Provider' : 'Add Provider';

        form.elements.username.disabled = provider !== null;

        if (provider) {
            [
                'username',
                'first_name',
                'last_name',
                'email',
                'specialty',
                'license_number'
            ].forEach(field => {
                form.elements[field].value = provider[field] || '';
            });
        }

        editor.hidden = false;
    }

    // CREATE or UPDATE provider
    form.onsubmit = async event => {
        event.preventDefault();

        if (!editable) return;

        const data = Object.fromEntries(new FormData(form));
        const updating = editingId !== null;

        const url = updating
            ? `/api/providers/${editingId}`
            : '/api/providers';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            notify(result.message);
            await loadProviders();

        } catch (error) {
            notify(error.message, true);

        } finally {
            button.disabled = false;
        }
    };

    // DELETE provider
    async function deleteProvider(id) {
        if (!editable) return;

        if (!confirm('Are you sure you want to delete this provider?')) {
            return;
        }

        try {
            const result = await request(`/api/providers/${id}`, {
                method: 'DELETE'
            });

            editor.hidden = true;
            notify(result.message);

            await loadProviders();

        } catch (error) {
            notify(error.message, true);
        }
    }

    // Button and search events
    if (editable) {
        $('#addProvider').onclick = () => openProviderForm();
    }

    $('#cancelProvider').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    search.oninput = displayProviders;

    $('#export').onclick = () => {
        csv(filteredProviders(), columns);
    };

    await loadProviders();
}

async function renderAppointments() {
    const editable = [
        'Administrator',
        'Provider',
        'Receptionist'
    ].includes(role);

    let appointments = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="appointmentModule">
            <h1>Appointments</h1>

            <div class="panel">
                <input id="search"
                    placeholder="Search appointments...">

                <select id="filter">
                    <option value="">All Statuses</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                    <option value="NO-SHOW">No Show</option>
                </select>

                ${editable ? `
                    <button id="addAppointment" class="primary">
                        Add Appointment
                    </button>
                ` : ''}

                <button id="export">Export CSV</button>

                <p id="appointmentMessage" role="alert"></p>

                <div id="appointmentEditor" hidden>
                    <h2 id="appointmentFormTitle">
                        Add Appointment
                    </h2>

                    <form id="appointmentForm">
                        <label>Patient
                            <select name="patient_id" required>
                            </select>
                        </label>

                        <label>Provider
                            <select name="provider_id" required>
                            </select>
                        </label>

                        <label>Appointment Date and Time
                            <input name="appointment_date"
                                type="datetime-local" required>
                        </label>

                        <label>Status
                            <select name="status" required>
                                <option value="SCHEDULED">
                                    Scheduled
                                </option>
                                <option value="COMPLETED">
                                    Completed
                                </option>
                                <option value="CANCELLED">
                                    Cancelled
                                </option>
                                <option value="NO-SHOW">
                                    No Show
                                </option>
                            </select>
                        </label>

                        <label>Reason for Visit
                            <input name="reason_for_visit" required>
                        </label>

                        <label>
                            <input name="is_holiday_closure"
                                type="checkbox">
                            Holiday Closure
                        </label>

                        <button type="submit" class="primary">
                            Save Appointment
                        </button>

                        <button type="button" id="cancelAppointment">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#appointmentModule');
    const form = $('#appointmentForm');
    const editor = $('#appointmentEditor');
    const message = $('#appointmentMessage');
    const results = $('#results');
    const search = $('#search');
    const filter = $('#filter');

    const columns = [
        'id',
        'patient_name',
        'provider_name',
        'appointment_date',
        'status',
        'reason_for_visit',
        'is_holiday_closure'
    ];

    // Display success or error messages
    function notify(text, error = false) {
        message.textContent = text;
        message.style.color = error ? '#a32d35' : '#0d9488';
    }

    // Send requests to the backend
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Display appointment records
    function displayAppointments() {
        const rows = appointments;

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Provider</th>
                        <th>Date and Time</th>
                        <th>Status</th>
                        <th>Reason</th>
                        <th>Holiday Closure</th>
                        ${editable ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>

                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(appointment => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');

                if (column === 'appointment_date') {
                    td.textContent = appointment[column]
                        .replace('T', ' ');
                } else if (column === 'is_holiday_closure') {
                    td.textContent =
                        appointment[column] ? 'Yes' : 'No';
                } else {
                    td.textContent = appointment[column];
                }

                tr.appendChild(td);
            });

            if (editable) {
                const actions = document.createElement('td');

                const edit = document.createElement('button');
                edit.textContent = 'Edit';
                edit.onclick = () =>
                    openAppointmentForm(appointment);

                const remove = document.createElement('button');
                remove.textContent = 'Delete';
                remove.onclick = () =>
                    deleteAppointment(appointment.id);

                actions.append(edit, ' ', remove);
                tr.appendChild(actions);
            }

            tbody.appendChild(tr);
        });

        module.querySelector('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ appointments from PostgreSQL
    let requestId = 0;

    async function loadAppointments() {
        const currentRequest = ++requestId;

        const params = new URLSearchParams({
            search: search.value,
            status: filter.value
        });

        try {
            const rows = await request(
                `/api/appointments?${params.toString()}`
            );

            if (module.isConnected &&
                currentRequest === requestId) {

                appointments = rows;
                displayAppointments();
            }

        } catch (error) {
            if (currentRequest === requestId) {
                notify(error.message, true);
            }
        }
    }


    // Populate dropdown menus from database records
    function populateDropdown(select, rows, placeholder) {
        select.replaceChildren();

        const empty = document.createElement('option');
        empty.value = '';
        empty.textContent = placeholder;
        select.appendChild(empty);

        rows.forEach(row => {
            const option = document.createElement('option');

            option.value = row.id;
            option.textContent = row.name;

            select.appendChild(option);
        });
    }

    // Open appointment form
    async function openAppointmentForm(appointment = null) {
        if (!editable) return;

        editor.hidden = true;
        form.reset();
        notify('');

        try {
            // Retrieve both tables from PostgreSQL
            const [patients, providers] = await Promise.all([
                request('/api/patients'),
                request('/api/providers')
            ]);

            if (!module.isConnected) return;

            populateDropdown(
                form.elements.patient_id,
                patients,
                'Select Patient'
            );

            populateDropdown(
                form.elements.provider_id,
                providers,
                'Select Provider'
            );

            editingId = appointment ? appointment.id : null;

            module.querySelector(
                '#appointmentFormTitle'
            ).textContent = appointment
                ? 'Edit Appointment'
                : 'Add Appointment';

            if (appointment) {
                form.elements.patient_id.value =
                    appointment.patient_id;

                form.elements.provider_id.value =
                    appointment.provider_id;

                form.elements.appointment_date.value =
                    appointment.appointment_date.slice(0, 16);

                form.elements.status.value =
                    appointment.status;

                form.elements.reason_for_visit.value =
                    appointment.reason_for_visit;

                form.elements.is_holiday_closure.checked =
                    appointment.is_holiday_closure;
            }

            editor.hidden = false;

        } catch (error) {
            notify(error.message, true);
        }
    }

    // CREATE or UPDATE appointment
    form.onsubmit = async event => {
        event.preventDefault();

        if (!editable) return;

        const data = {
            patient_id: Number(form.elements.patient_id.value),

            provider_id: Number(form.elements.provider_id.value),

            appointment_date:
                form.elements.appointment_date.value,

            status: form.elements.status.value,

            reason_for_visit:
                form.elements.reason_for_visit.value,

            is_holiday_closure:
                form.elements.is_holiday_closure.checked
        };

        const updating = editingId !== null;

        const url = updating
            ? `/api/appointments/${editingId}`
            : '/api/appointments';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            notify(result.message);
            await loadAppointments();

        } catch (error) {
            notify(error.message, true);

        } finally {
            button.disabled = false;
        }
    };

    // DELETE appointment
    async function deleteAppointment(id) {
        if (!editable) return;

        if (!confirm('Are you sure you want to delete this appointment?')) {
            return;
        }

        try {
            const result = await request(
                `/api/appointments/${id}`,
                { method: 'DELETE' }
            );

            editor.hidden = true;
            notify(result.message);

            await loadAppointments();

        } catch (error) {
            notify(error.message, true);
        }
    }

    // Button and filter events
    if (editable) {
        $('#addAppointment').onclick = () =>
            openAppointmentForm();
    }

    $('#cancelAppointment').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    search.oninput = loadAppointments;
    filter.onchange = loadAppointments;

    $('#export').onclick = () => {
        csv(appointments, columns);
    };

    await loadAppointments();
}

async function renderInventory() {
    const editable = [
        'Administrator',
        'Pharmacist'
    ].includes(role);

    let medications = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="inventoryModule">
            <h1>Inventory</h1>

            <div class="panel">
                <input id="search"
                    placeholder="Search medications...">

                ${editable ? `
                    <button id="addMedication" class="primary">
                        Add Medication
                    </button>
                ` : ''}

                <button id="export">Export CSV</button>

                <p id="inventoryMessage" role="alert"></p>

                <div id="inventoryEditor" hidden>
                    <h2 id="inventoryFormTitle">
                        Add Medication
                    </h2>

                    <form id="inventoryForm">
                        <label>Medication Name
                            <input name="name" required>
                        </label>

                        <label>Medication Code
                            <input name="code" required>
                        </label>

                        <label>Stock Quantity
                            <input name="stock_quantity"
                                type="number" min="0"
                                step="1" required>
                        </label>

                        <label>Reorder Level
                            <input name="reorder_level"
                                type="number" min="0"
                                step="1" required>
                        </label>

                        <label>Unit Price
                            <input name="unit_price"
                                type="number" min="0"
                                step="0.01" required>
                        </label>

                        <button type="submit" class="primary">
                            Save Medication
                        </button>

                        <button type="button" id="cancelMedication">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#inventoryModule');
    const form = $('#inventoryForm');
    const editor = $('#inventoryEditor');
    const message = $('#inventoryMessage');
    const results = $('#results');
    const search = $('#search');

    const columns = [
        'id',
        'name',
        'code',
        'stock_quantity',
        'reorder_level',
        'unit_price'
    ];

    // Send requests to the backend
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Search medications
    function filteredMedications() {
        const term = search.value.toLowerCase();

        return medications.filter(medication =>
            [medication.name, medication.code]
                .join(' ')
                .toLowerCase()
                .includes(term)
        );
    }

    // Display medication records
    function displayMedications() {
        const rows = filteredMedications();

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Code</th>
                        <th>Stock Quantity</th>
                        <th>Reorder Level</th>
                        <th>Unit Price</th>
                        ${editable ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>

                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(medication => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');
                td.textContent = medication[column];
                tr.appendChild(td);
            });

            if (editable) {
                const actions = document.createElement('td');

                const edit = document.createElement('button');
                edit.textContent = 'Edit';
                edit.onclick = () =>
                    openMedicationForm(medication);

                const remove = document.createElement('button');
                remove.textContent = 'Delete';
                remove.onclick = () =>
                    deleteMedication(medication.id);

                actions.append(edit, ' ', remove);
                tr.appendChild(actions);
            }

            tbody.appendChild(tr);
        });

        module.querySelector('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ medications
    async function loadMedications() {
        try {
            medications = await request('/api/medications');

            if (module.isConnected) {
                displayMedications();
            }

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Open add or edit form
    function openMedicationForm(medication = null) {
        if (!editable) return;

        form.reset();
        message.textContent = '';

        editingId = medication ? medication.id : null;

        module.querySelector(
            '#inventoryFormTitle'
        ).textContent = medication
            ? 'Edit Medication'
            : 'Add Medication';

        if (medication) {
            [
                'name',
                'code',
                'stock_quantity',
                'reorder_level',
                'unit_price'
            ].forEach(field => {
                form.elements[field].value = medication[field];
            });
        }

        editor.hidden = false;
    }

    // CREATE or UPDATE medication
    form.onsubmit = async event => {
        event.preventDefault();

        if (!editable) return;

        const data = {
            name: form.elements.name.value,
            code: form.elements.code.value,

            stock_quantity:
                Number(form.elements.stock_quantity.value),

            reorder_level:
                Number(form.elements.reorder_level.value),

            unit_price:
                Number(form.elements.unit_price.value)
        };

        const updating = editingId !== null;

        const url = updating
            ? `/api/medications/${editingId}`
            : '/api/medications';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            message.textContent = result.message;

            await loadMedications();

        } catch (error) {
            message.textContent = error.message;

        } finally {
            button.disabled = false;
        }
    };

    // DELETE medication
    async function deleteMedication(id) {
        if (!editable) return;

        if (!confirm('Delete this medication?')) {
            return;
        }

        try {
            const result = await request(
                `/api/medications/${id}`,
                { method: 'DELETE' }
            );

            editor.hidden = true;
            message.textContent = result.message;

            await loadMedications();

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Button and search events
    if (editable) {
        $('#addMedication').onclick = () =>
            openMedicationForm();
    }

    $('#cancelMedication').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    search.oninput = displayMedications;

    $('#export').onclick = () => {
        csv(filteredMedications(), columns);
    };

    await loadMedications();
}

async function renderPrescriptions() {
    const editable = [
        'Administrator',
        'Provider'
    ].includes(role);

    let prescriptions = [];
    let patients = [];
    let providers = [];
    let appointments = [];
    let medications = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="prescriptionModule">
            <h1>Prescriptions</h1>

            <div class="panel">
                <input id="search"
                    placeholder="Search prescriptions...">

                ${editable ? `
                    <button id="addPrescription" class="primary">
                        Add Prescription
                    </button>
                ` : ''}

                <button id="export">Export CSV</button>

                <p id="prescriptionMessage" role="alert"></p>

                <div id="prescriptionEditor" hidden>
                    <h2 id="prescriptionFormTitle">
                        Add Prescription
                    </h2>

                    <form id="prescriptionForm">
                        <label>Patient
                            <select name="patient_id" required>
                            </select>
                        </label>

                        <label>Provider
                            <select name="provider_id" required>
                            </select>
                        </label>

                        <label>Appointment (Optional)
                            <select name="appointment_id">
                            </select>
                        </label>

                        <label>Date Issued
                            <input name="date_issued"
                                type="date" required>
                        </label>

                        <label>Notes
                            <textarea name="notes"></textarea>
                        </label>

                        <h3>Medications</h3>

                        <div id="prescriptionItems"></div>

                        <button type="button" id="addItem">
                            Add Medication
                        </button>

                        <button type="submit" class="primary">
                            Save Prescription
                        </button>

                        <button type="button" id="cancelPrescription">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#prescriptionModule');
    const form = $('#prescriptionForm');
    const editor = $('#prescriptionEditor');
    const message = $('#prescriptionMessage');
    const results = $('#results');
    const search = $('#search');
    const itemsContainer = $('#prescriptionItems');

    const columns = [
        'id',
        'patient_name',
        'provider_name',
        'appointment_id',
        'date_issued',
        'medications',
        'notes'
    ];

    // Send requests to the backend
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Convert medication items into readable text
    function medicationText(prescription) {
        return prescription.items.map(item =>
            `${item.medication_name}, ${item.dosage}, ` +
            `${item.frequency}, Qty: ${item.quantity_prescribed}, ` +
            `Refills: ${item.refills_allowed}`
        ).join('; ');
    }

    // Search prescriptions
    function filteredPrescriptions() {
        const term = search.value.toLowerCase();

        return prescriptions.filter(prescription =>
            [
                prescription.patient_name,
                prescription.provider_name,
                prescription.date_issued,
                prescription.notes,
                medicationText(prescription)
            ].join(' ').toLowerCase().includes(term)
        );
    }

    // Display prescription records
    function displayPrescriptions() {
        const rows = filteredPrescriptions();

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Provider</th>
                        <th>Appointment ID</th>
                        <th>Date Issued</th>
                        <th>Medications</th>
                        <th>Notes</th>
                        ${editable ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>

                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(prescription => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');

                td.textContent = column === 'medications'
                    ? medicationText(prescription)
                    : prescription[column] ?? '';

                tr.appendChild(td);
            });

            if (editable) {
                const actions = document.createElement('td');

                const edit = document.createElement('button');
                edit.textContent = 'Edit';
                edit.onclick = () =>
                    openPrescriptionForm(prescription);

                const remove = document.createElement('button');
                remove.textContent = 'Delete';
                remove.onclick = () =>
                    deletePrescription(prescription.id);

                actions.append(edit, ' ', remove);
                tr.appendChild(actions);
            }

            tbody.appendChild(tr);
        });

        module.querySelector('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ prescriptions
    async function loadPrescriptions() {
        try {
            prescriptions = await request('/api/prescriptions');

            if (module.isConnected) {
                displayPrescriptions();
            }

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Populate dropdown menus
    function populateDropdown(select, rows, placeholder) {
        select.replaceChildren();

        select.appendChild(new Option(placeholder, ''));

        rows.forEach(row => {
            select.appendChild(
                new Option(row.name, row.id)
            );
        });
    }

    // Display appointments matching the selected patient and provider
    function updateAppointments() {
        const patientId = Number(
            form.elements.patient_id.value
        );

        const providerId = Number(
            form.elements.provider_id.value
        );

        const matching = appointments.filter(appointment =>
            appointment.patient_id === patientId &&
            appointment.provider_id === providerId
        );

        populateDropdown(
            form.elements.appointment_id,
            matching.map(appointment => ({
                id: appointment.id,
                name: appointment.appointment_date.replace('T', ' ')
            })),
            'No Appointment'
        );
    }

    // Add a medication item to the form
    function addMedicationItem(item = null) {
        const row = document.createElement('fieldset');

        row.innerHTML = `
            <label>Medication
                <select name="medication_id" required>
                </select>
            </label>

            <label>Dosage
                <input name="dosage" required>
            </label>

            <label>Frequency
                <input name="frequency" required>
            </label>

            <label>Quantity
                <input name="quantity_prescribed"
                    type="number" min="1" step="1" required>
            </label>

            <label>Refills Allowed
                <input name="refills_allowed"
                    type="number" min="0" step="1"
                    value="0" required>
            </label>

            <button type="button" class="removeItem">
                Remove Medication
            </button>
        `;

        populateDropdown(
            row.querySelector('[name="medication_id"]'),
            medications,
            'Select Medication'
        );

        if (item) {
            [
                'medication_id',
                'dosage',
                'frequency',
                'quantity_prescribed',
                'refills_allowed'
            ].forEach(field => {
                row.querySelector(`[name="${field}"]`).value =
                    item[field];
            });
        }

        row.querySelector('.removeItem').onclick = () => {
            if (itemsContainer.children.length > 1) {
                row.remove();
            } else {
                message.textContent =
                    'At least one medication is required';
            }
        };

        itemsContainer.appendChild(row);
    }

    // Open add or edit form
    async function openPrescriptionForm(prescription = null) {
        if (!editable) return;

        editor.hidden = true;
        form.reset();
        itemsContainer.replaceChildren();
        message.textContent = '';

        try {
            [patients, providers, appointments, medications] =
                await Promise.all([
                    request('/api/patients'),
                    request('/api/providers'),
                    request('/api/appointments'),
                    request('/api/medications')
                ]);

            if (!module.isConnected) return;

            populateDropdown(
                form.elements.patient_id,
                patients,
                'Select Patient'
            );

            populateDropdown(
                form.elements.provider_id,
                providers,
                'Select Provider'
            );

            editingId = prescription
                ? prescription.id
                : null;

            module.querySelector(
                '#prescriptionFormTitle'
            ).textContent = prescription
                ? 'Edit Prescription'
                : 'Add Prescription';

            // Patient and provider remain fixed when editing
            form.elements.patient_id.disabled =
                prescription !== null;

            form.elements.provider_id.disabled =
                prescription !== null;

            if (prescription) {
                form.elements.patient_id.value =
                    prescription.patient_id;

                form.elements.provider_id.value =
                    prescription.provider_id;

                form.elements.date_issued.value =
                    prescription.date_issued;

                form.elements.notes.value =
                    prescription.notes || '';

                updateAppointments();

                form.elements.appointment_id.value =
                    prescription.appointment_id ?? '';

                prescription.items.forEach(item =>
                    addMedicationItem(item)
                );

                if (!prescription.items.length) {
                    addMedicationItem();
                }

            } else {
                updateAppointments();
                addMedicationItem();
            }

            editor.hidden = false;

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // CREATE or UPDATE prescription
    form.onsubmit = async event => {
        event.preventDefault();

        if (!editable) return;

        const items = Array.from(itemsContainer.children)
            .map(row => ({
                medication_id: Number(
                    row.querySelector('[name="medication_id"]').value
                ),

                dosage:
                    row.querySelector('[name="dosage"]').value,

                frequency:
                    row.querySelector('[name="frequency"]').value,

                quantity_prescribed: Number(
                    row.querySelector(
                        '[name="quantity_prescribed"]'
                    ).value
                ),

                refills_allowed: Number(
                    row.querySelector(
                        '[name="refills_allowed"]'
                    ).value
                )
            }));

        const data = {
            patient_id: Number(form.elements.patient_id.value),

            provider_id: Number(form.elements.provider_id.value),

            appointment_id: form.elements.appointment_id.value
                ? Number(form.elements.appointment_id.value)
                : null,

            date_issued: form.elements.date_issued.value,

            notes: form.elements.notes.value,

            items
        };

        const updating = editingId !== null;

        const url = updating
            ? `/api/prescriptions/${editingId}`
            : '/api/prescriptions';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            message.textContent = result.message;

            await loadPrescriptions();

        } catch (error) {
            message.textContent = error.message;

        } finally {
            button.disabled = false;
        }
    };

    // DELETE prescription
    async function deletePrescription(id) {
        if (!editable) return;

        if (!confirm('Delete this prescription?')) {
            return;
        }

        try {
            const result = await request(
                `/api/prescriptions/${id}`,
                { method: 'DELETE' }
            );

            editor.hidden = true;
            message.textContent = result.message;

            await loadPrescriptions();

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Button events
    if (editable) {
        $('#addPrescription').onclick = () =>
            openPrescriptionForm();
    }

    $('#addItem').onclick = () => addMedicationItem();

    $('#cancelPrescription').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    form.elements.patient_id.onchange = updateAppointments;
    form.elements.provider_id.onchange = updateAppointments;

    search.oninput = displayPrescriptions;

    $('#export').onclick = () => {
        const rows = filteredPrescriptions().map(prescription => ({
            ...prescription,
            medications: medicationText(prescription)
        }));

        csv(rows, columns);
    };

    await loadPrescriptions();
}

async function renderRefills() {
    const editable = [
        'Administrator',
        'Provider',
        'Pharmacist'
    ].includes(role);

    let refills = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="refillModule">
            <h1>Refill Requests</h1>

            <div class="panel">
                <input id="search"
                    placeholder="Search refill requests...">

                <select id="filter">
                    <option value="">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="DENIED">Denied</option>
                </select>

                ${editable ? `
                    <button id="addRefill" class="primary">
                        Add Refill Request
                    </button>
                ` : ''}

                <button id="export">Export CSV</button>

                <p id="refillMessage" role="alert"></p>

                <div id="refillEditor" hidden>
                    <h2 id="refillFormTitle">
                        Add Refill Request
                    </h2>

                    <form id="refillForm">
                        <label>Prescription
                            <select name="prescription_id" required>
                            </select>
                        </label>

                        <label>Status
                            <select name="status">
                                <option value="PENDING">
                                    Pending
                                </option>
                                <option value="APPROVED">
                                    Approved
                                </option>
                                <option value="DENIED">
                                    Denied
                                </option>
                            </select>
                        </label>

                        <button type="submit" class="primary">
                            Save Request
                        </button>

                        <button type="button" id="cancelRefill">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#refillModule');
    const form = $('#refillForm');
    const editor = $('#refillEditor');
    const message = $('#refillMessage');
    const results = $('#results');
    const search = $('#search');
    const filter = $('#filter');

    const columns = [
        'id',
        'prescription_id',
        'patient_name',
        'request_date',
        'status',
        'processed_by'
    ];

    // Send requests to the backend
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Search and filter refill requests
    function filteredRefills() {
        const term = search.value.toLowerCase();
        const status = filter.value;

        return refills.filter(refill => {
            const matchesSearch = [
                refill.id,
                refill.prescription_id,
                refill.patient_name,
                refill.status,
                refill.processed_by
            ].join(' ').toLowerCase().includes(term);

            const matchesStatus =
                !status || refill.status === status;

            return matchesSearch && matchesStatus;
        });
    }

    // Display refill records
    function displayRefills() {
        const rows = filteredRefills();

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Prescription ID</th>
                        <th>Patient</th>
                        <th>Request Date</th>
                        <th>Status</th>
                        <th>Processed By</th>
                        ${editable ? '<th>Actions</th>' : ''}
                    </tr>
                </thead>

                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(refill => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');
                td.textContent = refill[column] ?? '';
                tr.appendChild(td);
            });

            if (editable) {
                const actions = document.createElement('td');

                const edit = document.createElement('button');
                edit.textContent = 'Edit';
                edit.onclick = () => openRefillForm(refill);

                const remove = document.createElement('button');
                remove.textContent = 'Delete';
                remove.onclick = () => deleteRefill(refill.id);

                actions.append(edit, ' ', remove);
                tr.appendChild(actions);
            }

            tbody.appendChild(tr);
        });

        module.querySelector('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ refill requests
    async function loadRefills() {
        try {
            refills = await request('/api/refills');

            if (module.isConnected) {
                displayRefills();
            }

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Open add or edit form
    async function openRefillForm(refill = null) {
        if (!editable) return;

        editor.hidden = true;
        form.reset();
        message.textContent = '';

        try {
            const prescriptions =
                await request('/api/prescriptions');

            if (!module.isConnected) return;

            const select = form.elements.prescription_id;

            select.replaceChildren();
            select.appendChild(
                new Option('Select Prescription', '')
            );

            prescriptions.forEach(prescription => {
                select.appendChild(new Option(
                    `#${prescription.id} - ${prescription.patient_name}`,
                    prescription.id
                ));
            });

            editingId = refill ? refill.id : null;

            module.querySelector(
                '#refillFormTitle'
            ).textContent = refill
                ? 'Edit Refill Request'
                : 'Add Refill Request';

            // Prescription cannot change when editing
            select.disabled = refill !== null;

            // New requests are always pending
            form.elements.status.disabled = refill === null;

            if (refill) {
                select.value = refill.prescription_id;
                form.elements.status.value = refill.status;
            } else {
                form.elements.status.value = 'PENDING';
            }

            editor.hidden = false;

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // CREATE or UPDATE refill request
    form.onsubmit = async event => {
        event.preventDefault();

        if (!editable) return;

        const updating = editingId !== null;

        const data = updating
            ? {
                status: form.elements.status.value
            }
            : {
                prescription_id: Number(
                    form.elements.prescription_id.value
                )
            };

        const url = updating
            ? `/api/refills/${editingId}`
            : '/api/refills';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            message.textContent = result.message;

            await loadRefills();

        } catch (error) {
            message.textContent = error.message;

        } finally {
            button.disabled = false;
        }
    };

    // DELETE refill request
    async function deleteRefill(id) {
        if (!editable) return;

        if (!confirm('Delete this refill request?')) {
            return;
        }

        try {
            const result = await request(
                `/api/refills/${id}`,
                { method: 'DELETE' }
            );

            editor.hidden = true;
            message.textContent = result.message;

            await loadRefills();

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Button and filter events
    if (editable) {
        $('#addRefill').onclick = () => openRefillForm();
    }

    $('#cancelRefill').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    search.oninput = displayRefills;
    filter.onchange = displayRefills;

    $('#export').onclick = () => {
        csv(filteredRefills(), columns);
    };

    await loadRefills();
}

async function renderStaff() {
    let staff = [];
    let editingId = null;

    $('#content').innerHTML = `
        <div id="staffModule">
            <h1>Staff Management</h1>

            <div class="panel">
                <input id="search"
                    placeholder="Search staff...">

                <button id="addStaff" class="primary">
                    Add Staff
                </button>

                <button id="export">Export CSV</button>

                <p id="staffMessage" role="alert"></p>

                <div id="staffEditor" hidden>
                    <h2 id="staffFormTitle">Add Staff</h2>

                    <form id="staffForm">
                        <label>Username
                            <input name="username" required>
                        </label>

                        <label>Email
                            <input name="email"
                                type="email" required>
                        </label>

                        <label>Role
                            <select name="role" required>
                                <option value="Administrator">
                                    Administrator
                                </option>

                                <option value="Receptionist">
                                    Receptionist
                                </option>

                                <option value="Pharmacist">
                                    Pharmacist
                                </option>

                                <option value="Billing Specialist">
                                    Billing Specialist
                                </option>
                            </select>
                        </label>

                        <button type="submit" class="primary">
                            Save Staff
                        </button>

                        <button type="button" id="cancelStaff">
                            Cancel
                        </button>
                    </form>
                </div>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#staffModule');
    const form = $('#staffForm');
    const editor = $('#staffEditor');
    const message = $('#staffMessage');
    const results = $('#results');
    const search = $('#search');

    const columns = [
        'id',
        'username',
        'email',
        'role',
        'created_at'
    ];

    // Send requests to the backend
    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Search staff accounts
    function filteredStaff() {
        const term = search.value.toLowerCase();

        return staff.filter(member =>
            [
                member.username,
                member.email,
                member.role
            ].join(' ').toLowerCase().includes(term)
        );
    }

    // Display staff accounts
    function displayStaff() {
        const rows = filteredStaff();

        results.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Created At</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody></tbody>
            </table>
        `;

        const tbody = results.querySelector('tbody');

        rows.forEach(member => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');

                if (column === 'created_at') {
                    td.textContent = member[column]
                        ? new Date(member[column]).toLocaleString()
                        : '';
                } else {
                    td.textContent = member[column];
                }

                tr.appendChild(td);
            });

            const actions = document.createElement('td');

            const edit = document.createElement('button');
            edit.textContent = 'Edit';
            edit.onclick = () => openStaffForm(member);

            const remove = document.createElement('button');
            remove.textContent = 'Delete';
            remove.onclick = () => deleteStaff(member.id);

            actions.append(edit, ' ', remove);
            tr.appendChild(actions);

            tbody.appendChild(tr);
        });

        module.querySelector('#recordCount').textContent =
            `${rows.length} records · PostgreSQL database`;
    }

    // READ staff accounts
    async function loadStaff() {
        try {
            staff = await request('/api/staff');

            if (module.isConnected) {
                displayStaff();
            }

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Open add or edit form
    function openStaffForm(member = null) {
        form.reset();
        message.textContent = '';

        editingId = member ? member.id : null;

        module.querySelector('#staffFormTitle').textContent =
            member ? 'Edit Staff' : 'Add Staff';

        // Role cannot change after creation
        form.elements.role.disabled = member !== null;

        if (member) {
            form.elements.username.value = member.username;
            form.elements.email.value = member.email;
            form.elements.role.value = member.role;
        }

        editor.hidden = false;
    }

    // CREATE or UPDATE staff account
    form.onsubmit = async event => {
        event.preventDefault();

        const updating = editingId !== null;

        const data = {
            username: form.elements.username.value,
            email: form.elements.email.value,
            role: form.elements.role.value
        };

        const url = updating
            ? `/api/staff/${editingId}`
            : '/api/staff';

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;

        try {
            const result = await request(url, {
                method: updating ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            editor.hidden = true;
            form.reset();

            message.textContent = result.message;

            await loadStaff();

        } catch (error) {
            message.textContent = error.message;

        } finally {
            button.disabled = false;
        }
    };

    // DELETE staff account
    async function deleteStaff(id) {
        if (!confirm('Delete this staff account?')) {
            return;
        }

        try {
            const result = await request(
                `/api/staff/${id}`,
                { method: 'DELETE' }
            );

            editor.hidden = true;
            message.textContent = result.message;

            await loadStaff();

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Button and search events
    $('#addStaff').onclick = () => openStaffForm();

    $('#cancelStaff').onclick = () => {
        editor.hidden = true;
        form.reset();
    };

    search.oninput = displayStaff;

    $('#export').onclick = () => {
        csv(filteredStaff(), columns);
    };

    await loadStaff();
}

let dashboardChart = null;

async function renderDashboard() {

    // Remove previous chart instance
    if (dashboardChart) {
        dashboardChart.destroy();
        dashboardChart = null;
    }

    $('#content').innerHTML = `
        <div id="dashboardModule">
            <h1>Dashboard</h1>
            ${role === 'Administrator' ? `
                <a href="/holidays.html">Canadian Public Holidays</a>
            ` : ''}
            <div class="panel">
                <h2>Clinic Overview</h2>

                <p id="dashboardMessage"></p>

                <table>
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody id="dashboardResults"></tbody>
                </table>

                <h2>Appointments per Provider</h2>

                <canvas id="providerChart"></canvas>

            </div>
        </div>
    `;

    const module = $('#dashboardModule');
    const results = $('#dashboardResults');
    const message = $('#dashboardMessage');

    try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();

        if (!module.isConnected) return;

        if (response.status === 401) {
            showLogin();
            return;
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        const statistics = [
            ['Total Patients', data.total_patients],
            ['Total Providers', data.total_providers],
            ['Total Appointments', data.total_appointments],
            ['Scheduled Appointments', data.scheduled_appointments],
            ['Total Prescriptions', data.total_prescriptions],
            ['Pending Refills', data.pending_refills],
            ['Total Medications', data.total_medications],
            ['Low Stock Medications', data.low_stock_medications]
        ];

        statistics.forEach(([label, value]) => {
            const tr = document.createElement('tr');

            const name = document.createElement('td');
            name.textContent = label;

            const count = document.createElement('td');
            count.textContent = value;

            tr.append(name, count);
            results.appendChild(tr);
        });

        // Generate appointment chart
        dashboardChart = new Chart(
            module.querySelector('#providerChart'),
            {
                type: 'bar',
                data: {
                    labels: data.provider_counts.map(
                        row => row.provider
                    ),
                    datasets: [{
                        label: 'Appointments',
                        data: data.provider_counts.map(
                            row => row.appointment_count
                        )
                    }]
                },
                options: {
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                precision: 0
                            }
                        }
                    }
                }
            }
        );

    } catch (error) {
        message.textContent = error.message;
    }
}

async function renderReports() {
    $('#content').innerHTML = `
        <div id="reportsModule">
            <h1>Reports</h1>

            <div class="panel">
                <label>Select Report
                    <select id="reportSelect"></select>
                </label>

                <button id="export" disabled>
                    Export CSV
                </button>

                <button id="exportPDF" disabled>
                    Export PDF
                </button>

                <p id="reportMessage" role="alert"></p>

                <div id="results"></div>
                <p id="recordCount"></p>
            </div>
        </div>
    `;

    const module = $('#reportsModule');
    const select = $('#reportSelect');
    const results = $('#results');
    const message = $('#reportMessage');
    const exportButton = $('#export');
    const pdfButton = $('#exportPDF');

    let rows = [];
    let columns = [];
    let requestId = 0;

    // Send requests to the backend
    async function request(url) {
        const response = await fetch(url);
        const data = await response.json();

        if (response.status === 401) {
            if (module.isConnected) {
                showLogin();
            }

            throw new Error('Login required');
        }

        if (!response.ok) {
            throw new Error(data.error);
        }

        return data;
    }

    // Convert database names into readable headings
    function formatName(name) {
        return name
            .replace(/^vw_/, '')
            .replace(/_/g, ' ')
            .replace(/\b\w/g, letter => letter.toUpperCase());
    }

    // Display the selected SQL view
    function displayReport() {
        const table = document.createElement('table');
        const thead = document.createElement('thead');
        const tbody = document.createElement('tbody');
        const header = document.createElement('tr');

        columns.forEach(column => {
            const th = document.createElement('th');
            th.textContent = formatName(column);
            header.appendChild(th);
        });

        thead.appendChild(header);

        rows.forEach(row => {
            const tr = document.createElement('tr');

            columns.forEach(column => {
                const td = document.createElement('td');
                td.textContent = row[column] ?? '';
                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });

        table.append(thead, tbody);
        results.replaceChildren(table);

        module.querySelector('#recordCount').textContent =
            `${rows.length} records · PostgreSQL view`;
    }

    // Retrieve the selected view
    async function loadReport() {
        const currentRequest = ++requestId;

        message.textContent = '';
        results.innerHTML = '';
        exportButton.disabled = true;
        pdfButton.disabled = true;

        module.querySelector('#recordCount').textContent = '';

        try {
            const data = await request(
                `/api/reports/${select.value}`
            );

            if (!module.isConnected ||
                currentRequest !== requestId) {
                return;
            }

            rows = data.rows;
            columns = data.columns;

            displayReport();
            exportButton.disabled = false;
            pdfButton.disabled = false;

        } catch (error) {
            if (currentRequest === requestId) {
                message.textContent = error.message;
            }
        }
    }

    // Retrieve available SQL views
    async function loadViews() {
        try {
            const views = await request('/api/reports');

            if (!module.isConnected) return;

            views.forEach(view => {
                select.appendChild(
                    new Option(formatName(view), view)
                );
            });

            if (views.length > 0) {
                await loadReport();
            }

        } catch (error) {
            message.textContent = error.message;
        }
    }

    // Change selected report
    select.onchange = loadReport;

    // Export selected report
    exportButton.onclick = () => {
        csv(rows, columns);
    };

    // Export selected report as PDF
    pdfButton.onclick = async () => {
        try {
            const view = select.value;

            const response = await fetch(
                `/api/reports/${view}/pdf`
            );

            if (!response.ok) {
                throw new Error('Failed to export PDF');
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');

            link.href = url;
            link.download = `${view}.pdf`;
            link.click();

            URL.revokeObjectURL(url);

        } catch (error) {
            message.textContent = error.message;
        }
    };

    await loadViews();
}

function render() {
  if (!role) return;

  if (!allowed(page)) {
    if (role === 'Receptionist') {
        page = 'patients';
    } else if (role === 'Pharmacist') {
        page = 'inventory';
    } else {
        page = 'dashboard';
    }
  }

  nav();
  $('#roleLabel').textContent = role;

    // Retrieve dashboard statistics from PostgreSQL
    if (page === 'dashboard') {
        renderDashboard();
        return;
    }

   // Retrieve patients from PostgreSQL
    if (page === 'patients') {
        renderPatients();
        return;
    }

    // Retrieve providers from PostgreSQL
    if (page === 'providers') {
        renderProviders();
        return;
    }

    // Retrieve appointments from PostgreSQL
    if (page === 'appointments') {
        renderAppointments();
        return;
    }

    // Retrieve medications from PostgreSQL
    if (page === 'inventory') {
        renderInventory();
        return;
    }

    // Retrieve prescriptions from PostgreSQL
    if (page === 'prescriptions') {
        renderPrescriptions();
        return;
    }

    // Retrieve refill requests from PostgreSQL
    if (page === 'refills') {
        renderRefills();
        return;
    }

    // Retrieve staff from PostgreSQL
    if (page === 'staff') {
       renderStaff();
        return;
    }

    if (page === 'reports') {
        renderReports();
        return;
    }

  $('#content').innerHTML = page === 'dashboard' ? dashboard() : page === 'reports' ? reportPage() : management();
  if (page === 'dashboard') $('#openAppointments').onclick = () => {
    page = 'appointments';
    render()
  }; else if (page === 'reports') {
    document.querySelectorAll('[data-report]').forEach(b => b.onclick = () => {
      report = Number(b.dataset.report);
      render()
    });
    $('#reportExport').onclick = () => {
      let [rows, cols] = reportRows(reports[report][2]);
      if (report === 1) rows = [...rows].sort((a, b) => b.appointments - a.appointments).slice(0, 1);
      csv(rows, cols)
    }
  } else {
    $('#search').oninput = refreshTable;
    if ($('#filter')) $('#filter').onchange = refreshTable;
    if ($('#add')) $('#add').onclick = () => openEditor();
    $('#export').onclick = () => csv(filtered(), ['id', ...config[page].slice(2)]);
    bindRows()
  }
}


// Menu button
$('#menu').onclick = () => {
    $('aside').classList.toggle('open');
};

// Display login screen
function showLogin() {
    role = null;

    $('#login').hidden = false;
    $('#loginForm').reset();
    $('#loginError').textContent = '';
    $('#content').innerHTML = '';
    $('#nav').innerHTML = '';
    $('#roleLabel').textContent = '';

    if ($('#editor').open) {
        $('#editor').close();
    }
}

// Open application after login
function showApplication(user) {
    role = user.role;
    page = 'dashboard';

    $('#loginError').textContent = '';
    $('#login').hidden = true;
    $('#loginForm').reset();

    render();
}

// Login
$('#loginForm').onsubmit = async event => {
    event.preventDefault();

    const username = $('#username').value;
    const password = $('#password').value;

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            $('#loginError').textContent = result.error;
            return;
        }

        showApplication(result);

    } catch (error) {
        console.error(error);

        $('#loginError').textContent =
            'Unable to connect to server';
    }
};

// Logout
$('#logout').onclick = async () => {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });

        if (response.ok) {
            showLogin();
        } else {
            toast('Logout failed');
        }

    } catch (error) {
        toast('Logout failed');
    }
};

// Check existing session on page load
async function checkSession() {
    const button = $('#loginForm').querySelector('button');

    button.disabled = true;

    try {
        const response = await fetch('/api/auth/me');

        if (response.ok) {
            const user = await response.json();
            showApplication(user);
        } else {
            showLogin();
        }

    } catch (error) {
        showLogin();

    } finally {
        button.disabled = false;
    }
}

checkSession();

render();
$('#login').hidden = false;
