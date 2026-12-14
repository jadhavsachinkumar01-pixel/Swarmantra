




/* ==========================================
   SWARMANTRA INDIA - VERSION 1.0
   Music Label & Producer Dashboard
   ========================================== */











import { supabase } from './supabase-config.js';




const content = document.getElementById('content');
const role = document.getElementById('role');
const title = document.getElementById('page-title');

let view = 'overview';

// ------------------------------------------
// DEMO DATA + LOCAL STORAGE
// ------------------------------------------

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem('swarmantra_' + key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  localStorage.setItem('swarmantra_' + key, JSON.stringify(data));
}

let labels = [];
let labelsLoading = true;
let labelsError = '';
let labelCustomers = [];
let labelCustomersLoading = false;
let labelCustomersError = '';

let producers = loadData('producers', [
  {
    id: 1,
    name: 'Rahul Sharma',
    email: 'rahul@example.in',
    label: 'Demo Music Label'
  },
  {
    id: 2,
    name: 'Amit Verma',
    email: 'amit@example.in',
    label: 'Sample Records'
  }
]);

let releases = loadData('releases', [
  {
    artist: 'Demo Music Label',
    title: 'Raat Ka Safar',
    type: 'Single',
    date: '2026-12-20',
    status: 'Pending review'
  },
  {
    artist: 'Sample Records',
    title: 'Monsoon Letters',
    type: 'EP',
    date: '2026-12-28',
    status: 'Approved'
  },
  {
    artist: 'Demo Music Label',
    title: 'City Lights',
    type: 'Single',
    date: '2027-01-05',
    status: 'Draft'
  }
]);

// ------------------------------------------
// COMMON FUNCTIONS
// ------------------------------------------

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function status(value) {
  let className = '';

  if (value === 'Pending review' || value === 'pending') className = 'pending';
  if (value === 'Draft' || value === 'suspended') className = 'draft';

  return `<span class="pill ${className}">${esc(value)}</span>`;
}

function stats(items) {
  return `
    <div class="grid">
      ${items.map(item => `
        <div class="stat">
          <div class="label">${esc(item[0])}</div>
          <div class="value">${esc(item[1])}</div>
          <div class="hint">${esc(item[2])}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function emptyMessage(message) {
  return `<div class="empty">${esc(message)}</div>`;
}

async function loadLabels() {
  labelsLoading = true;
  labelsError = '';

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData.session) {
    labelsLoading = false;
    labelsError = 'Please login again to view music labels.';
    render();
    return;
  }

  const { data, error } = await supabase
    .from('labels')
    .select('id, name, email, phone, status, owner_id, created_at')
    .order('created_at', { ascending: false });

  labelsLoading = false;

  if (error) {
    labelsError = error.message || 'Could not load music labels.';
  } else {
    labels = data || [];
  }

  render();
}

async function loadLabelCustomers() {
  labelCustomersLoading = true;
  labelCustomersError = '';
  render();

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('role', 'label')
    .order('full_name', { ascending: true });

  labelCustomersLoading = false;

  if (error) {
    labelCustomersError = error.message || 'Could not load Label Customers.';
  } else {
    labelCustomers = data || [];
  }

  render();
}

// ------------------------------------------
// RELEASE TABLE
// ------------------------------------------

function releaseTable(rows) {
  return `
    <div class="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>RELEASE</th>
            <th>LABEL / ARTIST</th>
            <th>TYPE</th>
            <th>RELEASE DATE</th>
            <th>STATUS</th>
          </tr>
        </thead>

        <tbody>
          ${rows.map(item => `
            <tr>
              <td>
                <div class="song">
                  <div class="cover">♫</div>
                  <b>${esc(item.title)}</b>
                </div>
              </td>
              <td>${esc(item.artist)}</td>
              <td>${esc(item.type)}</td>
              <td>${esc(item.date)}</td>
              <td>${status(item.status)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ------------------------------------------
// ADMIN DASHBOARD
// ------------------------------------------

function adminOverview() {
  const pending = releases.filter(
    item => item.status === 'Pending review'
  ).length;

  return `
    <div class="artist-hero">
      <h2>Welcome to SwarMantra Admin</h2>
      <p>Manage music labels, producers and music releases.</p>
    </div>

    ${stats([
      ['Total Labels', labels.length, 'Registered labels'],
      ['Total Producers', producers.length, 'Registered producers'],
      ['Total Releases', releases.length, 'All submitted releases'],
      ['Needs Review', pending, 'Awaiting admin action']
    ])}

    <div class="section-head">
      <h2>Recent Releases</h2>
      <button class="btn secondary" data-go="releases">
        View all releases
      </button>
    </div>

    ${releaseTable(releases.slice(0, 5))}

    <div class="two-col">
      <div class="card">
        <h2>Music Label Management</h2>
        <p class="muted">
          Manage registered music labels and their accounts.
        </p>
        <button class="btn" data-go="artists">
          Manage Labels
        </button>
      </div>

      <div class="card">
        <h2>Producer Management</h2>
        <p class="muted">
          Manage producers working with registered labels.
        </p>
        <button class="btn" data-go="producers">
          Manage Producers
        </button>
      </div>
    </div>
  `;
}

// ------------------------------------------
// LABEL MANAGEMENT
// ------------------------------------------

function labelDirectory() {
  if (labelsLoading) {
    return `
      <div class="section-head">
        <h2>Music Labels Management</h2>
      </div>
      <div class="panel"><div class="empty">Loading music labels...</div></div>
    `;
  }

  if (labelsError) {
    return `
      <div class="section-head">
        <h2>Music Labels Management</h2>
        <button class="btn" id="reload-labels">Try again</button>
      </div>
      <div class="card">
        <h2>Could not load music labels</h2>
        <p class="muted">${esc(labelsError)}</p>
      </div>
    `;
  }

  return `
    <div class="section-head">
      <h2>Music Labels Management</h2>
      <button class="btn" data-go="add-label">
        + Add New Label
      </button>
    </div>

    ${stats([
      ['Total Labels', labels.length, 'All registered labels'],
      [
        'Active Labels',
        labels.filter(l => l.status === 'active').length,
        'Currently active'
      ],
      [
        'Pending Labels',
        labels.filter(l => l.status === 'pending').length,
        'Awaiting approval'
      ]
    ])}

    <div class="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>LABEL NAME</th>
            <th>EMAIL</th>
            <th>PRODUCERS</th>
            <th>STATUS</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          ${labels.map(label => `
            <tr>
              <td><b>${esc(label.name)}</b></td>
              <td>${esc(label.email)}</td>
              <td>
                ${producers.filter(p => p.label === label.name).length}
              </td>
              <td>${status(label.status)}</td>
              <td>
                <button
                  class="btn secondary"
                  data-toggle-label="${label.id}"
                >
                  ${label.status === 'active' ? 'Suspend' : 'Activate'}
                </button>
                <button
                  class="btn ghost"
                  data-edit-label="${label.id}"
                  style="margin-left:6px"
                >
                  Edit
                </button>
                <button
                  class="btn ghost"
                  data-delete-label="${label.id}"
                  style="margin-left:6px"
                >
                  Delete
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    ${labels.length === 0 ? emptyMessage('No music labels added yet.') : ''}
  `;
}

// ------------------------------------------
// PRODUCER MANAGEMENT
// ------------------------------------------

function producerDirectory() {
  return `
    <div class="section-head">
      <h2>Producer Management</h2>
      <button class="btn" data-go="add-producer">
        + Add Producer
      </button>
    </div>

    <div class="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>PRODUCER NAME</th>
            <th>EMAIL</th>
            <th>MUSIC LABEL</th>
          </tr>
        </thead>

        <tbody>
          ${producers.map(producer => `
            <tr>
              <td><b>${esc(producer.name)}</b></td>
              <td>${esc(producer.email)}</td>
              <td>${esc(producer.label)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    ${producers.length === 0 ? emptyMessage('No producers added yet.') : ''}
  `;
}

// ------------------------------------------
// ADD LABEL FORM
// ------------------------------------------

function addLabelForm() {
  if (labelCustomersLoading) {
    return `
      <div class="card">
        <h2>Register New Music Label</h2>
        <div class="empty">Loading Label Customers...</div>
      </div>
    `;
  }

  if (labelCustomersError) {
    return `
      <div class="card">
        <h2>Could not load Label Customers</h2>
        <p class="muted">${esc(labelCustomersError)}</p>
        <button class="btn" id="reload-label-customers">Try again</button>
      </div>
    `;
  }

  return `
    <div class="card">
      <h2>Register New Music Label</h2>

      <p class="muted">
        Add a music label to your SwarMantra workspace.
      </p>

      <form id="label-form" class="form-grid">

        <div class="field">
          <label>LABEL NAME *</label>
          <input
            name="name"
            required
            maxlength="100"
            placeholder="Enter music label name"
          >
        </div>

        <div class="field">
          <label>OFFICIAL EMAIL *</label>
          <input
            name="email"
            type="email"
            required
            placeholder="label@example.in"
          >
        </div>

        <div class="field">
          <label>CONTACT NUMBER</label>
          <input
            name="phone"
            type="tel"
            placeholder="Enter phone number"
          >
        </div>

        <div class="field full">
          <label>LABEL CUSTOMER OWNER *</label>
          ${labelCustomers.length === 0
            ? `
              <div class="empty">
                No profiles with role "label" were found.
              </div>
            `
            : `
              <select name="owner_id" required>
                <option value="">Select Label Customer</option>
                ${labelCustomers.map(customer => `
                  <option value="${esc(customer.id)}">
                    ${esc(customer.full_name || 'Unnamed Customer')}
                  </option>
                `).join('')}
              </select>
            `
          }
        </div>

        <div class="field full">
          <button class="btn" type="submit">
            Save Music Label
          </button>

          <button
            class="btn secondary"
            type="button"
            data-go="artists"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  `;
}

function editLabelForm(label) {
  if (!label) return emptyMessage('Music label not found.');

  return `
    <div class="card">
      <h2>Edit Music Label</h2>
      <p class="muted">Update the music label details.</p>

      <form id="edit-label-form" class="form-grid" data-label-id="${label.id}">
        <div class="field">
          <label>LABEL NAME *</label>
          <input
            name="name"
            required
            maxlength="100"
            value="${esc(label.name)}"
          >
        </div>

        <div class="field">
          <label>OFFICIAL EMAIL *</label>
          <input
            name="email"
            type="email"
            required
            value="${esc(label.email)}"
          >
        </div>

        <div class="field">
          <label>CONTACT NUMBER</label>
          <input
            name="phone"
            type="tel"
            value="${esc(label.phone || '')}"
          >
        </div>

        <div class="field full">
          <button class="btn" type="submit">Save Changes</button>
          <button
            class="btn secondary"
            type="button"
            data-go="artists"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  `;
}

// ------------------------------------------
// ADD PRODUCER FORM
// ------------------------------------------

function addProducerForm() {
  return `
    <div class="card">
      <h2>Register New Producer</h2>

      <p class="muted">
        Add a producer and connect them with a music label.
      </p>

      ${labels.length === 0
        ? emptyMessage('Please add a music label first.')
        : `
          <form id="producer-form" class="form-grid">

            <div class="field">
              <label>PRODUCER NAME *</label>
              <input
                name="name"
                required
                maxlength="100"
                placeholder="Enter producer name"
              >
            </div>

            <div class="field">
              <label>EMAIL *</label>
              <input
                name="email"
                type="email"
                required
                placeholder="producer@example.in"
              >
            </div>

            <div class="field full">
              <label>SELECT MUSIC LABEL *</label>

              <select name="label" required>
                ${labels
                  .filter(l => l.status === 'active')
                  .map(label => `
                    <option value="${esc(label.name)}">
                      ${esc(label.name)}
                    </option>
                  `).join('')}
              </select>
            </div>

            <div class="field full">
              <button class="btn" type="submit">
                Save Producer
              </button>

              <button
                class="btn secondary"
                type="button"
                data-go="producers"
              >
                Cancel
              </button>
            </div>

          </form>
        `
      }
    </div>
  `;
}

// ------------------------------------------
// RELEASE SUBMISSION FORM
// ------------------------------------------

function uploadForm() {
  return `
    <div class="card">
      <h2>Submit a New Release</h2>

      <p class="muted">
        Demo form. Audio and artwork are not uploaded to a server.
      </p>

      <form id="release-form" class="form-grid">

        <div class="field">
          <label>LABEL / ARTIST NAME *</label>
          <input
            name="artist"
            required
            placeholder="Music label or artist name"
          >
        </div>

        <div class="field">
          <label>RELEASE TITLE *</label>
          <input
            name="title"
            required
            placeholder="Song or album title"
          >
        </div>

        <div class="field">
          <label>RELEASE TYPE</label>
          <select name="type">
            <option>Single</option>
            <option>EP</option>
            <option>Album</option>
          </select>
        </div>

        <div class="field">
          <label>RELEASE DATE *</label>
          <input name="date" type="date" required>
        </div>

        <div class="field">
          <label>PRIMARY LANGUAGE</label>
          <select name="language">
            <option>Hindi</option>
            <option>Marathi</option>
            <option>English</option>
            <option>Other</option>
          </select>
        </div>

        <div class="field">
          <label>GENRE</label>
          <select name="genre">
            <option>Pop</option>
            <option>Indian Classical</option>
            <option>Hip-hop</option>
            <option>Romantic</option>
            <option>Electronic</option>
            <option>Other</option>
          </select>
        </div>

        <div class="field full">
          <label>SONGWRITER / COMPOSER CREDITS</label>
          <input
            name="credits"
            placeholder="Separate names with commas"
          >
        </div>

        <div class="field full">
          <label>AUDIO FILE (WAV / FLAC)</label>
          <div class="drop">
            Choose your final mastered audio file
            <input
              type="file"
              accept=".wav,.flac,audio/wav,audio/flac"
            >
          </div>
          <span class="helper">
            Demo only: selecting a file does not upload it.
          </span>
        </div>

        <div class="field full">
          <label>COVER ART (JPG / PNG)</label>
          <input type="file" accept="image/jpeg,image/png">
        </div>

        <div class="field full">
          <label>
            <input type="checkbox" required style="width:auto">
            I confirm that I have the necessary rights and permissions
            for this recording, composition, artwork, samples and vocals.
          </label>
        </div>

        <div class="field full">
          <button class="btn" type="submit">
            Submit for Admin Review
          </button>
        </div>

      </form>
    </div>
  `;
}

// ------------------------------------------
// ARTIST VIEW
// ------------------------------------------

function artistOverview() {
  const mine = releases.slice(0, 2);

  return `
    <div class="artist-hero">
      <h2>Welcome to SwarMantra</h2>
      <p>Your music workspace. Submit releases and follow review status.</p>
    </div>

    ${stats([
      ['Your Releases', mine.length, 'Demo account'],
      [
        'Under Review',
        mine.filter(r => r.status === 'Pending review').length,
        'Awaiting review'
      ],
      [
        'Live Releases',
        mine.filter(r => r.status === 'Live').length,
        'Delivery not connected'
      ],
      ['Available Balance', '₹0', 'Royalty reports not connected']
    ])}

    <div class="section-head">
      <h2>Your Recent Releases</h2>
      <button class="btn" data-go="upload">+ Submit Release</button>
    </div>

    ${releaseTable(mine)}
  `;
}

// ------------------------------------------
// ROYALTY PAGE
// ------------------------------------------

function royaltyPage() {
  return `
    ${stats([
      ['Reported Earnings', '₹0', 'No statements imported'],
      ['Your Share', '—', 'Split not configured'],
      ['Last Statement', '—', 'No report available'],
      ['Payout Status', 'Not connected', 'No payment account']
    ])}

    <div class="card" style="margin-top:15px">
      <h2>Royalty Statements</h2>

      <div class="empty">
        No royalty reports yet. Earnings should only be displayed
        after importing verified statements from an authorized
        distribution partner.
      </div>
    </div>
  `;
}

// ------------------------------------------
// MAIN RENDER FUNCTION
// ------------------------------------------

function render() {
  const admin = !role || role.value !== 'artist';

  const names = {
    overview: 'Overview',
    releases: 'Releases',
    artists: 'Music Labels',
    producers: 'Producers',
    'add-label': 'Add Music Label',
    'edit-label': 'Edit Music Label',
    'add-producer': 'Add Producer',
    upload: 'Submit a Release',
    royalties: 'Royalties'
  };

  title.textContent = names[view] || 'Overview';

  // Update sidebar selection
  document.querySelectorAll('.nav').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.view === view
    );

    if (button.dataset.view === 'artists') {
      button.setAttribute('title', 'Music Labels');
    }
  });

  if (view === 'overview') {
    content.innerHTML = admin
      ? adminOverview()
      : artistOverview();
  }

  if (view === 'artists') {
    content.innerHTML = admin
      ? labelDirectory()
      : `
        <div class="card">
          <h2>Music Label Profile</h2>
          <p class="muted">
            Label profile and account management will be available
            after secure login and database setup.
          </p>
        </div>
      `;
  }

  if (view === 'producers') {
    content.innerHTML = admin
      ? producerDirectory()
      : `
        <div class="card">
          <h2>Producer Profile</h2>
          <p class="muted">
            Producer account management will be available
            after secure login and database setup.
          </p>
        </div>
      `;
  }

  if (view === 'add-label') {
    content.innerHTML = admin
      ? addLabelForm()
      : artistOverview();
  }

  if (view === 'edit-label') {
    const selectedLabel = labels.find(
      item => item.id === Number(content.dataset.editLabelId)
    );
    content.innerHTML = admin
      ? editLabelForm(selectedLabel)
      : artistOverview();
  }

  if (view === 'add-producer') {
    content.innerHTML = admin
      ? addProducerForm()
      : artistOverview();
  }

  if (view === 'releases') {
    content.innerHTML = `
      <div class="section-head">
        <h2>${admin ? 'All Submitted Releases' : 'Your Releases'}</h2>
        ${!admin
          ? '<button class="btn" data-go="upload">+ Submit Release</button>'
          : ''
        }
      </div>

      ${releaseTable(admin ? releases : releases.slice(0, 2))}
    `;
  }

  if (view === 'upload') {
    content.innerHTML = admin
      ? `
        <div class="card">
          <h2>Release Submission Intake</h2>
          <p class="muted">
            Switch to Artist view to test the submission form.
          </p>
          <button class="btn" id="switch-artist">
            Switch to Artist View
          </button>
        </div>
      `
      : uploadForm();
  }

  if (view === 'royalties') {
    content.innerHTML = royaltyPage();
  }
}

// ------------------------------------------
// NAVIGATION
// ------------------------------------------

document.querySelectorAll('.nav').forEach(button => {
  button.addEventListener('click', () => {
    view = button.dataset.view;
    render();
  });
});

if (role) {
  role.addEventListener('change', () => {
    view = 'overview';
    render();
  });
}

content.addEventListener('click', event => {
  if (event.target.id === 'reload-label-customers') {
    loadLabelCustomers();
    return;
  }

  if (event.target.id === 'reload-labels') {
    loadLabels();
    return;
  }

  const go = event.target.closest('[data-go]');

  if (go) {
    view = go.dataset.go;
    if (view === 'add-label') {
      loadLabelCustomers();
      return;
    }
    render();
    return;
  }

  if (event.target.id === 'switch-artist') {
    if (role) role.value = 'artist';
    view = 'overview';
    render();
    return;
  }

  const toggleButton = event.target.closest('[data-toggle-label]');

  if (toggleButton) {
    const id = Number(toggleButton.dataset.toggleLabel);
    const label = labels.find(item => item.id === id);

    if (label) {
      const nextStatus = label.status === 'active'
        ? 'suspended'
        : 'active';
      toggleButton.disabled = true;

      supabase
        .from('labels')
        .update({ status: nextStatus })
        .eq('id', id)
        .select('id')
        .single()
        .then(({ error }) => {
          if (error) {
            alert(error.message || 'Could not update the label status.');
            toggleButton.disabled = false;
            return;
          }
          loadLabels();
        });
    }
    return;
  }

  const editButton = event.target.closest('[data-edit-label]');

  if (editButton) {
    content.dataset.editLabelId = editButton.dataset.editLabel;
    view = 'edit-label';
    render();
    return;
  }

  const deleteButton = event.target.closest('[data-delete-label]');

  if (deleteButton) {
    const id = Number(deleteButton.dataset.deleteLabel);
    const label = labels.find(item => item.id === id);

    if (
      label &&
      window.confirm(`Delete "${label.name}"? This cannot be undone.`)
    ) {
      deleteButton.disabled = true;

      supabase
        .from('labels')
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error) {
            alert(error.message || 'Could not delete the music label.');
            deleteButton.disabled = false;
            return;
          }
          loadLabels();
        });
    }
  }
});

// ------------------------------------------
// FORM SUBMISSION
// ------------------------------------------

content.addEventListener('submit', async event => {
  event.preventDefault();

  const form = event.target;
  const data = new FormData(form);

  // ADD MUSIC LABEL
  if (form.id === 'label-form') {
    const email = String(data.get('email')).trim().toLowerCase();
    const ownerId = String(data.get('owner_id') || '');
    const submitButton = form.querySelector('button[type="submit"]');

    if (!ownerId) {
      alert('Please select a Label Customer owner.');
      return;
    }

    const selectedCustomer = labelCustomers.find(
      customer => customer.id === ownerId && customer.role === 'label'
    );

    if (!selectedCustomer) {
      alert('The selected owner is not an existing Label Customer.');
      return;
    }

    if (labels.some(l => l.email.toLowerCase() === email)) {
      alert('This email is already registered.');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Saving...';

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    if (sessionError || !sessionData.session) {
      submitButton.disabled = false;
      submitButton.textContent = 'Save Music Label';
      alert('Please login again to add a music label.');
      return;
    }

    const { error } = await supabase
      .from('labels')
      .insert({
        name: String(data.get('name')).trim(),
        email,
        phone: String(data.get('phone') || '').trim(),
        status: 'pending',
        owner_id: ownerId
      })
      .select('id')
      .single();

    submitButton.disabled = false;
    submitButton.textContent = 'Save Music Label';

    if (error) {
      alert(error.message || 'Could not add the music label.');
      return;
    }

    alert('Music Label added successfully!');
    view = 'artists';
    loadLabels();
  }

  // UPDATE MUSIC LABEL
  if (form.id === 'edit-label-form') {
    const id = Number(form.dataset.labelId);
    const email = String(data.get('email')).trim().toLowerCase();
    const submitButton = form.querySelector('button[type="submit"]');

    if (
      labels.some(
        label =>
          label.id !== id &&
          String(label.email || '').toLowerCase() === email
      )
    ) {
      alert('This email is already registered.');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Saving...';

    supabase
      .from('labels')
      .update({
        name: String(data.get('name')).trim(),
        email,
        phone: String(data.get('phone') || '').trim()
      })
      .eq('id', id)
      .then(({ error }) => {
        submitButton.disabled = false;
        submitButton.textContent = 'Save Changes';

        if (error) {
          alert(error.message || 'Could not update the music label.');
          return;
        }

        alert('Music Label updated successfully!');
        view = 'artists';
        loadLabels();
      });
  }

  // ADD PRODUCER
  if (form.id === 'producer-form') {
    const email = String(data.get('email')).trim().toLowerCase();

    if (producers.some(p => p.email.toLowerCase() === email)) {
      alert('This producer email is already registered.');
      return;
    }

    const selectedLabel = labels.find(
      l => l.name === data.get('label') && l.status === 'active'
    );

    if (!selectedLabel) {
      alert('Please select an active music label.');
      return;
    }

    producers.push({
      id: Date.now(),
      name: String(data.get('name')).trim(),
      email,
      label: selectedLabel.name
    });

    saveData('producers', producers);

    alert('Producer added successfully!');

    view = 'producers';
    render();
  }

  // ADD RELEASE
  if (form.id === 'release-form') {
    releases.unshift({
      artist: String(data.get('artist')).trim(),
      title: String(data.get('title')).trim(),
      type: data.get('type'),
      date: data.get('date'),
      status: 'Pending review'
    });

    saveData('releases', releases);

    alert(
      'Demo release submitted. It has not been uploaded to a server or sent to music platforms.'
    );

    view = 'releases';
    render();
  }
});

// ------------------------------------------
// START APPLICATION
// ------------------------------------------

loadLabels();
