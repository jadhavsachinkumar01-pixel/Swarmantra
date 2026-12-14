const content = document.getElementById('content');
const title = document.getElementById('page-title');
const navigation = document.getElementById('primary-navigation');
const notice = document.querySelector('.notice');

const navigationByRole = {
  admin: [
    ['Dashboard', [
      ['overview', 'Overview'],
      ['analytics', 'Analytics Overview'],
      ['user-management', 'User Management']
    ]],
    ['Catalog', [
      ['labels', 'Music Label Management'],
      ['producers', 'Producer Management'],
      ['releases', 'All Music Releases'],
      ['release-approval', 'Release Approval Center'],
      ['pending-releases', 'Pending Releases'],
      ['approved-releases', 'Approved Releases'],
      ['rejected-releases', 'Rejected Releases']
    ]],
    ['Operations', [
      ['distribution', 'Distribution Management'],
      ['dsp-partners', 'DSP Partner Management'],
      ['royalties', 'Royalty Reports'],
      ['payments', 'Payments Management']
    ]],
    ['Workspace', [
      ['support', 'Support Tickets'],
      ['notifications', 'Notifications'],
      ['announcements', 'Announcements'],
      ['activity', 'Activity Logs'],
      ['profile', 'Admin Profile'],
      ['settings', 'Platform Settings']
    ]]
  ],
  label: [
    ['Dashboard', [
      ['overview', 'Label Overview'],
      ['profile', 'Label Profile'],
      ['my-producers', 'My Producers'],
      ['add-producer', 'Add Producer'],
      ['producer-details', 'Producer Details']
    ]],
    ['Releases', [
      ['my-releases', 'My Releases'],
      ['create-release', 'Add New Release'],
      ['singles', 'Singles'],
      ['eps', 'EPs'],
      ['albums', 'Albums'],
      ['draft-releases', 'Draft Releases'],
      ['submitted-releases', 'Submitted Releases'],
      ['approved-releases', 'Approved Releases'],
      ['rejected-releases', 'Rejected Releases']
    ]],
    ['Release Details', [
      ['audio-upload', 'Audio Upload'],
      ['cover-artwork', 'Cover Artwork'],
      ['artist-information', 'Artist Information'],
      ['song-credits', 'Song Credits'],
      ['lyrics', 'Lyrics'],
      ['release-metadata', 'Release Metadata'],
      ['isrc-upc', 'ISRC and UPC'],
      ['release-date', 'Release Date'],
      ['store-selection', 'Store Selection'],
      ['release-status', 'Release Status Tracking']
    ]],
    ['Finance & Support', [
      ['royalties', 'Royalty Reports'],
      ['earnings', 'Earnings Overview'],
      ['payment-history', 'Payment History'],
      ['team', 'Team Management'],
      ['notifications', 'Notifications'],
      ['support', 'Support Center'],
      ['settings', 'Label Settings']
    ]]
  ],
  producer: [
    ['Dashboard', [
      ['overview', 'Producer Overview'],
      ['profile', 'Producer Profile'],
      ['my-music', 'My Music'],
      ['my-releases', 'My Releases'],
      ['create-release', 'Create New Release'],
      ['singles', 'Singles'],
      ['eps', 'EPs'],
      ['albums', 'Albums'],
      ['draft-releases', 'Draft Releases'],
      ['submitted-releases', 'Submitted Releases'],
      ['approved-releases', 'Approved Releases'],
      ['rejected-releases', 'Rejected Releases']
    ]],
    ['Release Details', [
      ['audio-upload', 'Audio Upload'],
      ['cover-artwork', 'Cover Artwork'],
      ['song-title-language', 'Song Title and Language'],
      ['genre', 'Genre and Subgenre'],
      ['collaborators', 'Artists and Collaborators'],
      ['song-credits', 'Song Credits'],
      ['lyrics', 'Lyrics'],
      ['isrc-upc', 'ISRC and UPC'],
      ['release-date', 'Release Date'],
      ['store-selection', 'Store Selection'],
      ['release-submission', 'Release Submission'],
      ['release-status', 'Release Status Tracking']
    ]],
    ['Insights & Support', [
      ['analytics', 'Streaming Analytics'],
      ['royalties', 'Royalty Reports'],
      ['earnings', 'Earnings'],
      ['payment-history', 'Payment History'],
      ['notifications', 'Notifications'],
      ['support', 'Support Center'],
      ['settings', 'Producer Settings']
    ]]
  ]
};

const pageTitles = Object.fromEntries(
  Object.values(navigationByRole)
    .flatMap(groups => groups.flatMap(([, items]) => items))
    .map(([key, label]) => [key, label])
);

let account = null;
let activeView = 'overview';
let releases = [];
let producers = [];
let tickets = [];
let teamInvites = [];
let announcements = [];
let partners = [];
let activity = [];
let releaseSearch = '';
let releaseFilter = 'all';
let releaseSort = 'newest';
let toastTimer;

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function isAdmin() {
  return account?.role === 'admin';
}

function isCreator() {
  return account?.role === 'label' || account?.role === 'producer';
}

function pageTitle(view) {
  const groups = navigationByRole[account.role];
  for (const [, items] of groups) {
    const match = items.find(([key]) => key === view);
    if (match) return match[1];
  }
  return {
    'add-label': 'Add Music Label',
    'add-producer': 'Add Producer',
    'create-release': 'Create Release'
  }[view] || 'Overview';
}

function ownedReleases() {
  return isAdmin()
    ? releases
    : releases.filter(release => release.ownerId === account?.userId);
}

function empty(titleText, detail = 'Nothing has been added in this workspace yet.') {
  return `
    <div class="empty-state">
      <div class="empty-icon">♫</div>
      <h3>${esc(titleText)}</h3>
      <p>${esc(detail)}</p>
    </div>
  `;
}

function statCard(label, value, note) {
  return `
    <article class="stat">
      <div class="label">${esc(label)}</div>
      <div class="value">${esc(value)}</div>
      <div class="hint">${esc(note)}</div>
    </article>
  `;
}

function showToast(message, kind = 'success') {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'app-toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.className = `app-toast ${kind}`;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}

function logActivity(label) {
  activity.unshift({
    id: crypto.randomUUID(),
    label,
    createdAt: new Date().toLocaleString()
  });
}

function renderNavigation() {
  const groups = navigationByRole[account.role];
  navigation.innerHTML = groups.map(([group, items]) => `
    <div class="nav-group">
      <div class="workspace-label">${esc(group)}</div>
      ${items.map(([key, label], index) => `
        <button
          class="nav${activeView === key ? ' active' : ''}"
          type="button"
          data-view="${esc(key)}"
          title="${esc(label)}"
        >
          <span class="nav-icon" aria-hidden="true">${index === 0 ? '◫' : '♫'}</span>
          <span>${esc(label)}</span>
        </button>
      `).join('')}
    </div>
  `).join('');
}

function releaseStatusClass(status) {
  return String(status).toLowerCase().replace(/[^a-z]+/g, '-');
}

function releaseTable(rows, showActions = false) {
  if (!rows.length) {
    return empty('No releases yet', 'New submissions will appear here. This list contains only this browser-session preview.');
  }

  return `
    <div class="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>RELEASE</th>
            <th>PRIMARY ARTIST</th>
            <th>TYPE</th>
            <th>RELEASE DATE</th>
            <th>STATUS</th>
            ${showActions ? '<th>ACTION</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${rows.map(release => `
            <tr>
              <td><div class="song"><div class="cover">♫</div><b>${esc(release.title)}</b></div></td>
              <td>${esc(release.artist)}</td>
              <td>${esc(release.type)}</td>
              <td>${esc(release.date || 'Not set')}</td>
              <td>
                <span class="pill ${releaseStatusClass(release.status)}">${esc(release.status)}</span>
                ${release.rejectionReason ? `<div class="helper rejection-reason">Reason: ${esc(release.rejectionReason)}</div>` : ''}
              </td>
              ${showActions ? `
                <td class="action-cell">
                  ${release.status === 'Submitted' ? `
                    <button class="btn secondary" data-release-action="approve" data-id="${esc(release.id)}">Approve</button>
                    <button class="btn ghost" data-release-action="reject" data-id="${esc(release.id)}">Reject</button>
                  ` : '<span class="muted">No review action</span>'}
                </td>
              ` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <p class="helper demo-caption">Frontend preview only. These session records are not saved to Supabase.</p>
  `;
}

function dashboardOverview() {
  const mine = ownedReleases();
  const underReview = mine.filter(item => item.status === 'Submitted').length;
  const dashboardName = account.role === 'admin'
    ? 'Admin Workspace'
    : account.role === 'label' ? 'Music Label Workspace' : 'Producer Workspace';
  const greeting = account.fullName || account.email;

  return `
    <section class="artist-hero">
      <div class="eyebrow">INDIA • MUSIC DISTRIBUTION PLATFORM</div>
      <h2>Welcome, ${esc(greeting)}</h2>
      <p>${esc(dashboardName)}. Manage release workflows and workspace details.</p>
    </section>
    <div class="notice notice-demo">
      Frontend preview mode: records created here exist only until this page is refreshed.
      Database writes, secure uploads, analytics, royalties and DSP delivery are not connected.
    </div>
    <div class="grid">
      ${statCard('Your visible releases', String(mine.length), 'Current browser session only')}
      ${statCard('Submitted for review', String(underReview), 'Session preview only')}
      ${statCard('Verified earnings', 'Not connected', 'No partner statements imported')}
      ${statCard('DSP delivery', 'Not connected', 'No partner integration configured')}
    </div>
    <div class="section-head">
      <div><h2>Recent Releases</h2><p class="muted">No fabricated performance or delivery figures.</p></div>
      ${isCreator() ? '<button class="btn" data-go="create-release">Create Release</button>' : ''}
    </div>
    ${releaseTable(mine.slice(0, 5), isAdmin())}
    <div class="two-col dashboard-panels">
      <article class="card">
        <h2>Release workflow</h2>
        <div class="mini-row"><span>Drafts in this session</span><b>${mine.filter(item => item.status === 'Draft').length}</b></div>
        <div class="mini-row"><span>Submitted in this session</span><b>${underReview}</b></div>
        <div class="mini-row"><span>Approved in this session</span><b>${mine.filter(item => item.status === 'Approved').length}</b></div>
      </article>
      <article class="card">
        <h2>Next steps</h2>
        <p class="muted">Connect approved database policies, private storage, and an authorized distribution partner before handling real masters.</p>
        <button class="btn secondary" data-go="${isAdmin() ? 'release-approval' : 'create-release'}">
          ${isAdmin() ? 'Open Review Center' : 'Start a Release'}
        </button>
      </article>
    </div>
  `;
}

function analyticsPage() {
  return `
    <div class="page-intro"><h2>Analytics Overview</h2><p>Verified performance reporting is not connected.</p></div>
    <div class="grid">
      ${statCard('Streams', 'Not available', 'No verified DSP report imported')}
      ${statCard('Listeners', 'Not available', 'No verified DSP report imported')}
      ${statCard('Top territory', 'Not available', 'Territory reports not connected')}
      ${statCard('Reporting period', 'Not available', 'No report available')}
    </div>
    ${empty('No verified analytics', 'Streaming metrics will appear only after importing an authorized partner report.')}
  `;
}

function releaseListPage(view) {
  const all = ownedReleases();
  const statusByView = {
    'pending-releases': 'Submitted',
    'submitted-releases': 'Submitted',
    'release-approval': 'Submitted',
    'approved-releases': 'Approved',
    'rejected-releases': 'Rejected',
    'draft-releases': 'Draft',
    singles: 'Single',
    eps: 'EP',
    albums: 'Album'
  };
  const filter = statusByView[view];
  let rows = filter
    ? all.filter(item => ['Single', 'EP', 'Album'].includes(filter)
      ? item.type === filter
      : item.status === filter)
    : all;

  if (releaseSearch) {
    const query = releaseSearch.toLowerCase();
    rows = rows.filter(item =>
      `${item.title} ${item.artist} ${item.status}`.toLowerCase().includes(query)
    );
  }
  rows = [...rows].sort((a, b) => {
    if (releaseSort === 'oldest') return a.date.localeCompare(b.date);
    if (releaseSort === 'title') return a.title.localeCompare(b.title);
    return b.date.localeCompare(a.date);
  });

  return `
    <div class="section-head">
      <div>
        <h2>${esc(pageTitle(view))}</h2>
        <p class="muted">${isAdmin() ? 'All release records are not connected; showing this-session previews only.' : 'Showing only releases submitted in this browser session.'}</p>
      </div>
      ${isCreator() ? '<button class="btn" data-go="create-release">Add New Release</button>' : ''}
    </div>
    <div class="toolbar">
      <label class="search-field">Search releases
        <input id="release-search" type="search" value="${esc(releaseSearch)}" placeholder="Title, artist or status">
      </label>
      <label>Status
        <select id="release-filter">
          <option value="all" ${releaseFilter === 'all' ? 'selected' : ''}>All statuses</option>
          <option value="Draft" ${releaseFilter === 'Draft' ? 'selected' : ''}>Draft</option>
          <option value="Submitted" ${releaseFilter === 'Submitted' ? 'selected' : ''}>Submitted</option>
          <option value="Approved" ${releaseFilter === 'Approved' ? 'selected' : ''}>Approved</option>
          <option value="Rejected" ${releaseFilter === 'Rejected' ? 'selected' : ''}>Rejected</option>
        </select>
      </label>
      <label>Sort by
        <select id="release-sort">
          <option value="newest" ${releaseSort === 'newest' ? 'selected' : ''}>Newest date</option>
          <option value="oldest" ${releaseSort === 'oldest' ? 'selected' : ''}>Oldest date</option>
          <option value="title" ${releaseSort === 'title' ? 'selected' : ''}>Title A–Z</option>
        </select>
      </label>
    </div>
    ${releaseTable(
      releaseFilter === 'all' ? rows : rows.filter(item => item.status === releaseFilter),
      isAdmin() && ['release-approval', 'pending-releases'].includes(view)
    )}
  `;
}

const trackRow = (number = 1) => `
  <div class="track-row">
    <div class="track-heading"><b>Track ${number}</b><button class="btn ghost" type="button" data-remove-track aria-label="Remove track">Remove</button></div>
    <div class="form-grid">
      <div class="field"><label>TRACK TITLE *</label><input name="track_title" maxlength="150" required placeholder="Track title"></div>
      <div class="field"><label>TRACK ARTIST</label><input name="track_artist" maxlength="150" placeholder="Primary artist or collaboration"></div>
      <div class="field"><label>DURATION</label><input name="track_duration" type="text" pattern="\\d{1,2}:\\d{2}" placeholder="mm:ss"></div>
      <div class="field"><label>ISRC (IF ASSIGNED)</label><input name="track_isrc" maxlength="20" placeholder="Optional"></div>
      <div class="field full"><label>TRACK AUDIO MASTER (WAV / FLAC, max 500 MB per file)</label><input name="track_audio" type="file" accept=".wav,.flac,audio/wav,audio/flac"><span class="helper file-label">File selection stays in this browser; nothing is uploaded.</span></div>
    </div>
  </div>
`;

function releaseForm() {
  return `
    <div class="page-intro">
      <h2>Create a Release</h2>
      <p>Complete metadata for review. Saving/submitting below creates only a temporary browser-session preview.</p>
    </div>
    <div class="notice notice-demo">Upload limits shown here are frontend checks only, not verified DSP acceptance rules. Selected files are not uploaded or stored.</div>
    <form id="release-form" class="card form-stack" novalidate>
      <section class="form-section" id="release-metadata">
        <h3>Release Metadata</h3>
        <div class="form-grid">
          <div class="field"><label>RELEASE TYPE *</label><select name="release_type" required><option value="">Select type</option><option>Single</option><option>EP</option><option>Album</option></select></div>
          <div class="field"><label>RELEASE TITLE *</label><input name="title" required maxlength="200" placeholder="Release title"></div>
          <div class="field"><label>PRIMARY ARTIST *</label><input name="artist" required maxlength="150" placeholder="Artist or band"></div>
          <div class="field"><label>FEATURED ARTISTS</label><input name="featured_artists" maxlength="300" placeholder="Separate names with commas"></div>
          <div class="field"><label>PRODUCER</label><input name="producer" maxlength="150" placeholder="Producer name"></div>
          <div class="field"><label>LANGUAGE *</label><select name="language" required><option value="">Select language</option><option>Hindi</option><option>Marathi</option><option>English</option><option>Bengali</option><option>Tamil</option><option>Telugu</option><option>Kannada</option><option>Punjabi</option><option>Other</option></select></div>
          <div class="field"><label>GENRE *</label><input name="genre" required maxlength="100" placeholder="Genre"></div>
          <div class="field"><label>SUBGENRE</label><input name="subgenre" maxlength="100" placeholder="Subgenre"></div>
          <div class="field"><label>RELEASE DATE *</label><input name="release_date" type="date" required></div>
          <div class="field"><label>ORIGINAL RELEASE DATE</label><input name="original_release_date" type="date"></div>
          <div class="field"><label>ISRC (IF AVAILABLE)</label><input name="isrc" maxlength="20" placeholder="Optional"></div>
          <div class="field"><label>UPC / EAN (IF AVAILABLE)</label><input name="upc" maxlength="20" placeholder="Optional"></div>
          <div class="field full"><label>COPYRIGHT OWNER</label><input name="copyright_owner" maxlength="200" placeholder="Rights owner"></div>
        </div>
        <label class="check-row"><input name="explicit" type="checkbox"> Contains explicit content</label>
      </section>
      <section class="form-section" id="song-credits">
        <h3>Credits and Lyrics</h3>
        <div class="form-grid">
          <div class="field"><label>COMPOSER</label><input name="composer" maxlength="300"></div>
          <div class="field"><label>LYRICIST</label><input name="lyricist" maxlength="300"></div>
          <div class="field"><label>MUSIC DIRECTOR</label><input name="music_director" maxlength="150"></div>
          <div class="field full"><label>LYRICS</label><textarea name="lyrics" maxlength="20000" placeholder="Lyrics (optional)"></textarea></div>
        </div>
      </section>
      <section class="form-section" id="track-list">
        <div class="section-head compact"><div><h3>Track List</h3><p class="muted">At least one track is required to submit.</p></div><button class="btn secondary" type="button" id="add-track">+ Add Track</button></div>
        <div id="track-rows">${trackRow()}</div>
      </section>
      <section class="form-section" id="cover-artwork">
        <h3>Cover Artwork</h3>
        <div class="field"><label>COVER IMAGE (JPG / PNG, max 20 MB)</label><input name="artwork" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png"><span class="helper file-label">Artwork file remains local; secure storage is not configured.</span></div>
      </section>
      <section class="form-section" id="store-selection">
        <h3>Store Selection</h3>
        <p class="helper">Selection is recorded only in this temporary preview. No delivery partner is connected.</p>
        <div class="store-grid">
          ${['Spotify', 'Apple Music', 'YouTube Music', 'Amazon Music', 'JioSaavn', 'Other stores'].map(store => `<label class="check-row"><input type="checkbox" name="stores" value="${esc(store)}"> ${esc(store)}</label>`).join('')}
        </div>
      </section>
      <section class="form-section">
        <h3>Rights and Final Review</h3>
        <label class="check-row"><input name="rights" type="checkbox"> I confirm I have the necessary rights and permissions for the recording, composition, artwork, samples and vocals. *</label>
        <p class="helper">The rights declaration is captured in the local preview only. It is not a legal review or distribution authorization.</p>
      </section>
      <div class="form-actions">
        <button class="btn secondary" type="submit" value="Draft" name="submit-mode" formnovalidate>Save Draft (Preview)</button>
        <button class="btn" type="submit" value="Submitted" name="submit-mode">Submit for Review (Preview)</button>
      </div>
      <p class="form-error" id="release-form-error" role="alert"></p>
    </form>
  `;
}

function adminLabelsPage() {
  return `
    <div class="section-head"><div><h2>Music Label Management</h2><p class="muted">Database access is not enabled in this frontend-only phase.</p></div><button class="btn" data-go="add-label">Add Label (Preview)</button></div>
    ${empty('No label records loaded', 'Live label records are intentionally not queried or changed in this frontend-only phase.')}
  `;
}

function labelsForm() {
  return `
    <div class="page-intro"><h2>Add Music Label (Preview)</h2><p>This form creates a temporary preview only. Real owner assignment requires the approved database/RLS migration and profile lookup.</p></div>
    <form id="label-preview-form" class="card form-grid">
      <div class="field"><label>LABEL NAME *</label><input name="name" required maxlength="100"></div>
      <div class="field"><label>CONTACT EMAIL</label><input name="email" type="email"></div>
      <div class="field"><label>CONTACT PHONE</label><input name="phone" type="tel" maxlength="20"></div>
      <div class="field"><label>LABEL CUSTOMER OWNER *</label><input name="owner" required maxlength="150" placeholder="Owner assignment is not saved"></div>
      <div class="field full"><button class="btn" type="submit">Create Preview</button></div>
      <p class="helper full">No Supabase write is made. Do not enter sensitive customer details here.</p>
    </form>
  `;
}

function producerForm() {
  return `
    <div class="page-intro"><h2>Add Producer (Preview)</h2><p>Temporary browser-session preview only; not stored in the database.</p></div>
    <form id="producer-form" class="card form-grid">
      <div class="field"><label>PRODUCER NAME *</label><input name="name" required maxlength="150"></div>
      <div class="field"><label>EMAIL</label><input name="email" type="email"></div>
      <div class="field"><label>PHONE</label><input name="phone" type="tel" maxlength="20"></div>
      <div class="field"><label>NOTES</label><input name="notes" maxlength="300"></div>
      <div class="field full"><button class="btn" type="submit">Add Producer Preview</button></div>
    </form>
  `;
}

function profilePage() {
  return `
    <div class="page-intro"><h2>${esc(pageTitle('profile'))}</h2><p>Profile data is shown from the authenticated session; editing is a frontend preview and will not persist.</p></div>
    <form id="profile-form" class="card form-grid">
      <div class="field"><label>FULL NAME</label><input name="full_name" value="${esc(account.fullName)}" maxlength="100"></div>
      <div class="field"><label>EMAIL</label><input value="${esc(account.email)}" disabled></div>
      <div class="field"><label>ACCOUNT TYPE</label><input value="${esc(account.role)}" disabled></div>
      <div class="field"><label>PHONE</label><input name="phone" type="tel" maxlength="20"></div>
      <div class="field full"><button class="btn" type="submit">Save Preview</button><span class="helper">This does not update Supabase profile data.</span></div>
    </form>
  `;
}

function ticketForm() {
  return `
    <div class="page-intro"><h2>${esc(pageTitle(activeView))}</h2><p>Requests created here are session-only previews.</p></div>
    <form id="ticket-form" class="card form-grid">
      <div class="field"><label>SUBJECT *</label><input name="subject" required maxlength="150"></div>
      <div class="field"><label>PRIORITY</label><select name="priority"><option>Normal</option><option>High</option><option>Low</option></select></div>
      <div class="field full"><label>MESSAGE *</label><textarea name="message" required maxlength="3000"></textarea></div>
      <div class="field full"><button class="btn" type="submit">Create Support Request Preview</button></div>
    </form>
    ${tickets.length ? `<div class="section-head"><h2>Session requests</h2></div>${simpleTable(['SUBJECT', 'PRIORITY', 'STATUS'], tickets.map(item => [item.subject, item.priority, item.status]))}` : empty('No support requests in this session')}
  `;
}

function announcementsPage() {
  return `
    <div class="page-intro"><h2>Announcements</h2><p>${isAdmin() ? 'Admin announcements below are session previews only.' : 'No platform announcements have been connected.'}</p></div>
    ${isAdmin() ? `<form id="announcement-form" class="card form-grid"><div class="field full"><label>ANNOUNCEMENT *</label><textarea name="message" required maxlength="1000"></textarea></div><div class="field full"><button class="btn" type="submit">Publish Preview</button></div></form>` : ''}
    ${announcements.length ? announcements.map(item => `<article class="card announcement-card"><p>${esc(item.message)}</p><span class="helper">Browser session preview • ${esc(item.createdAt)}</span></article>`).join('') : empty('No announcements', 'There are no connected announcement records.')}
  `;
}

function simpleTable(headers, rows) {
  if (!rows.length) return empty('Nothing to show');
  return `<div class="panel table-wrap"><table><thead><tr>${headers.map(item => `<th>${esc(item)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function supportAdminPage() {
  return `
    <div class="page-intro"><h2>Support Tickets</h2><p>Ticket database integration is not configured. Only local session previews are shown.</p></div>
    ${tickets.length ? `
      <div class="panel table-wrap"><table>
        <thead><tr><th>SUBJECT</th><th>PRIORITY</th><th>STATUS</th><th>ACTION</th></tr></thead>
        <tbody>${tickets.map(item => `
          <tr>
            <td>${esc(item.subject)}</td>
            <td>${esc(item.priority)}</td>
            <td>${esc(item.status)}</td>
            <td>${item.status !== 'Resolved (preview)' ? `<button class="btn secondary" data-ticket-resolve="${esc(item.id)}">Mark Resolved (Preview)</button>` : '—'}</td>
          </tr>
        `).join('')}</tbody>
      </table></div>
    ` : empty('No support tickets loaded')}
  `;
}

function teamPage() {
  return `
    <div class="page-intro"><h2>Team Management</h2><p>Invitation entries below are local previews only; no email is sent and no account is created.</p></div>
    <form id="team-invite-form" class="card form-grid">
      <div class="field"><label>TEAM MEMBER EMAIL *</label><input name="email" type="email" required></div>
      <div class="field"><label>ACCESS AREA</label><select name="access"><option>Release metadata</option><option>Reports (future)</option><option>Support requests</option></select></div>
      <div class="field full"><button class="btn" type="submit">Add Invitation Preview</button></div>
    </form>
    ${teamInvites.length ? simpleTable(['EMAIL', 'ACCESS', 'STATUS'], teamInvites.map(item => [item.email, item.access, item.status])) : empty('No team invitations', 'Team access is not connected to an account system.')}
  `;
}

function activityPage() {
  return `
    <div class="page-intro"><h2>Activity Logs</h2><p>Only actions in the current browser session are shown; no audit log is connected.</p></div>
    ${activity.length ? simpleTable(['ACTION', 'TIME'], activity.map(item => [item.label, item.createdAt])) : empty('No activity in this session')}
  `;
}

function notificationsPage() {
  return `
    <div class="page-intro"><h2>Notifications</h2><p>Notification delivery is not connected.</p></div>
    ${empty('No notifications', 'Notifications will appear after a verified backend notification service is connected.')}
  `;
}

function financialPage(label) {
  return `
    <div class="page-intro"><h2>${esc(label)}</h2><p>Only verified partner reports should populate these values.</p></div>
    <div class="grid">
      ${statCard('Verified amount', 'Not available', 'No verified statement')}
      ${statCard('Currency', 'INR (planned)', 'No payment data connected')}
      ${statCard('Last report', 'Not available', 'No report imported')}
      ${statCard('Payment status', 'Not connected', 'No payment records loaded')}
    </div>
    ${empty('No financial records', 'No royalty, earnings or payment data is connected. No amounts are fabricated.')}
  `;
}

function distributionPage(view) {
  const heading = pageTitle(view);
  return `
    <div class="page-intro"><h2>${esc(heading)}</h2><p>Distribution is not connected. Nothing is sent to any DSP from this interface.</p></div>
    ${view === 'dsp-partners' ? `
      <div class="card">
        <h3>Partner readiness</h3>
        <p class="muted">A partner adapter may be configured only after authorization, documentation review, and secure server-side credentials.</p>
        <div class="mini-row"><span>Spotify</span><span class="pill">Not connected</span></div>
        <div class="mini-row"><span>Apple Music</span><span class="pill">Not connected</span></div>
        <div class="mini-row"><span>YouTube Music</span><span class="pill">Not connected</span></div>
        <div class="mini-row"><span>JioSaavn</span><span class="pill">Not connected</span></div>
      </div>
    ` : empty('No distribution jobs', 'No partner authorization or delivery adapter is configured.')}
  `;
}

function userManagementPage() {
  return `
    <div class="page-intro"><h2>User Management</h2><p>User records and account status are not loaded in this frontend-only phase.</p></div>
    <div class="toolbar"><label class="search-field">Search users<input type="search" id="user-search" placeholder="Search requires database integration"></label><button class="btn secondary" type="button" data-action="user-search">Search</button></div>
    ${empty('No user directory loaded', 'User list and account controls must be connected to protected database queries before use.')}
  `;
}

function genericWorkspacePage(view) {
  const titleText = pageTitle(view);
  const pageToForm = {
    'audio-upload': 'create-release',
    'cover-artwork': 'create-release',
    'artist-information': 'create-release',
    'song-credits': 'create-release',
    lyrics: 'create-release',
    'release-metadata': 'create-release',
    'isrc-upc': 'create-release',
    'release-date': 'create-release',
    'store-selection': 'create-release',
    'song-title-language': 'create-release',
    genre: 'create-release',
    collaborators: 'create-release',
    'release-submission': 'create-release',
    'release-status': 'my-releases'
  };
  const next = pageToForm[view];

  if (view === 'my-producers' || view === 'producer-details' || view === 'my-music') {
    return `
      <div class="section-head"><div><h2>${esc(titleText)}</h2><p class="muted">Directory data is not connected.</p></div>${account.role === 'label' ? '<button class="btn" data-go="add-producer">Add Producer</button>' : ''}</div>
      ${producers.length ? simpleTable(['NAME', 'CONTACT', 'NOTES'], producers.filter(item => item.ownerId === account.userId).map(item => [item.name, item.email || '—', item.notes || '—'])) : empty('No producers loaded', 'No producer records are read or written in this frontend-only phase.')}
    `;
  }

  if (view === 'add-producer') return producerForm();
  if (view === 'team') return teamPage();
  if (view === 'profile') return profilePage();
  if (view === 'support') return isAdmin() ? supportAdminPage() : ticketForm();
  if (view === 'notifications') return notificationsPage();
  if (view === 'activity') return activityPage();
  if (view === 'announcements') return announcementsPage();
  if (view === 'settings') {
    return `<div class="page-intro"><h2>${esc(titleText)}</h2><p>Settings are display-only previews; backend configuration is not changed here.</p></div><div class="card"><h3>Workspace configuration</h3><div class="mini-row"><span>Region focus</span><b>India</b></div><div class="mini-row"><span>Currency display</span><b>INR when verified data is available</b></div><div class="mini-row"><span>Database writes</span><b>Disabled in this phase</b></div></div>`;
  }

  if (next) {
    return `<div class="page-intro"><h2>${esc(titleText)}</h2><p>Release creation interface. Any file or metadata changes remain local until submitted through a future secure backend workflow.</p></div><button class="btn" data-go="${esc(next)}">Open Release ${next === 'create-release' ? 'Form' : 'List'}</button>${empty('No separate data screen yet', 'Use the release form to enter this information in the frontend preview.')}`;
  }

  if (view === 'labels') return adminLabelsPage();
  if (view === 'producers') return isAdmin()
    ? `<div class="section-head"><div><h2>Producer Management</h2><p class="muted">Producer records are not connected to the database.</p></div><button class="btn" data-go="add-producer">Add Producer Preview</button></div>${empty('No producer records loaded')}`
    : genericWorkspacePage('my-producers');

  return `<div class="page-intro"><h2>${esc(titleText)}</h2></div>${empty('This section is ready for integration', 'No backend data is connected; no figures or records are fabricated.')}`;
}

function renderView() {
  renderNavigation();
  title.textContent = pageTitle(activeView);

  if (activeView === 'overview') {
    content.innerHTML = dashboardOverview();
    return;
  }

  if (activeView === 'analytics') {
    content.innerHTML = analyticsPage();
    return;
  }

  if (['releases', 'release-approval', 'pending-releases', 'approved-releases',
    'rejected-releases', 'draft-releases', 'submitted-releases', 'my-releases',
    'singles', 'eps', 'albums'].includes(activeView)) {
    content.innerHTML = releaseListPage(activeView);
    return;
  }

  if (activeView === 'create-release') {
    content.innerHTML = isCreator()
      ? releaseForm()
      : empty('Release creation unavailable', 'Only authenticated Label and Producer accounts can create a frontend preview.');
    return;
  }

  if (activeView === 'labels' && isAdmin()) {
    content.innerHTML = adminLabelsPage();
    return;
  }

  if (activeView === 'add-label' && isAdmin()) {
    content.innerHTML = labelsForm();
    return;
  }

  if (activeView === 'team' && account.role === 'label') {
    content.innerHTML = teamPage();
    return;
  }

  if (activeView === 'royalties' || activeView === 'earnings' ||
      activeView === 'payment-history' || activeView === 'payments') {
    content.innerHTML = financialPage(pageTitle(activeView));
    return;
  }

  if (activeView === 'distribution' || activeView === 'dsp-partners') {
    content.innerHTML = distributionPage(activeView);
    return;
  }

  content.innerHTML = genericWorkspacePage(activeView);
}

function validateFiles(form, errorBox) {
  const audioInputs = [...form.querySelectorAll('input[name="track_audio"]')];
  const artworkInput = form.querySelector('input[name="artwork"]');
  const maxAudioBytes = 500 * 1024 * 1024;
  const maxArtworkBytes = 20 * 1024 * 1024;
  const validAudioMime = ['audio/wav', 'audio/x-wav', 'audio/flac', 'audio/x-flac'];
  const audioExt = /\.(wav|flac)$/i;

  for (const input of audioInputs) {
    const file = input.files?.[0];
    if (!file) continue;
    if (!validAudioMime.includes(file.type) && !audioExt.test(file.name)) {
      errorBox.textContent = `Audio file "${file.name}" must be WAV or FLAC.`;
      return false;
    }
    if (file.size > maxAudioBytes) {
      errorBox.textContent = `Audio file "${file.name}" exceeds the 500 MB frontend limit.`;
      return false;
    }
  }

  const artwork = artworkInput?.files?.[0];
  if (artwork) {
    const validArtwork = ['image/jpeg', 'image/png'].includes(artwork.type)
      || /\.(jpe?g|png)$/i.test(artwork.name);
    if (!validArtwork) {
      errorBox.textContent = 'Cover artwork must be a JPG or PNG image.';
      return false;
    }
    if (artwork.size > maxArtworkBytes) {
      errorBox.textContent = 'Cover artwork exceeds the 20 MB frontend limit.';
      return false;
    }
  }

  return true;
}

function handleReleaseSubmit(form, event) {
  const data = new FormData(form);
  const errorBox = form.querySelector('#release-form-error');
  const mode = event.submitter?.value || 'Submitted';
  const titleValue = String(data.get('title') || '').trim();
  const artistValue = String(data.get('artist') || '').trim();
  const trackTitles = data.getAll('track_title').map(value => String(value).trim());
  const rights = form.elements.rights.checked;

  errorBox.textContent = '';

  if (!titleValue || !artistValue || !data.get('release_type')) {
    errorBox.textContent = 'Please provide release type, title, and primary artist.';
    return;
  }

  if (mode === 'Submitted') {
    if (!data.get('language') || !data.get('genre') || !data.get('release_date')) {
      errorBox.textContent = 'Language, genre, and release date are required to submit.';
      return;
    }
    if (trackTitles.length === 0 || trackTitles.some(value => !value)) {
      errorBox.textContent = 'Add at least one track title before submitting.';
      return;
    }
    if (!rights) {
      errorBox.textContent = 'Confirm rights ownership before submitting.';
      return;
    }
    if (!form.querySelector('input[name="track_audio"]').files?.length) {
      errorBox.textContent = 'Select at least one WAV or FLAC audio master before submitting.';
      return;
    }
    if (!form.elements.artwork.files?.length) {
      errorBox.textContent = 'Select cover artwork before submitting.';
      return;
    }
  }

  if (!validateFiles(form, errorBox)) return;

  const durations = data.getAll('track_duration').map(value => String(value).trim());
  if (durations.some(value => value && !/^\d{1,2}:[0-5]\d$/.test(value))) {
    errorBox.textContent = 'Track duration must use mm:ss format, for example 03:42.';
    return;
  }

  const isrcs = [
    String(data.get('isrc') || ''),
    ...data.getAll('track_isrc').map(value => String(value))
  ].filter(Boolean);
  if (isrcs.some(value => !/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/i.test(value))) {
    errorBox.textContent = 'ISRC must be 12 characters (for example: INABC2600001).';
    return;
  }

  const upc = String(data.get('upc') || '').trim();
  if (upc && !/^\d{12,13}$/.test(upc)) {
    errorBox.textContent = 'UPC/EAN must contain 12 or 13 digits.';
    return;
  }

  const tracks = trackTitles.map((trackTitle, index) => ({
    title: trackTitle || `Untitled track ${index + 1}`,
    artist: data.getAll('track_artist')[index] || artistValue,
    duration: data.getAll('track_duration')[index] || '',
    isrc: data.getAll('track_isrc')[index] || '',
    audioName: form.querySelectorAll('input[name="track_audio"]')[index]?.files?.[0]?.name || ''
  }));
  const newRelease = {
    id: crypto.randomUUID(),
    ownerId: account.userId,
    ownerRole: account.role,
    title: titleValue,
    artist: artistValue,
    type: String(data.get('release_type')),
    date: String(data.get('release_date') || ''),
    status: mode,
    fields: Object.fromEntries(data.entries()),
    tracks,
    artworkName: form.elements.artwork.files?.[0]?.name || '',
    stores: data.getAll('stores'),
    rejectionReason: ''
  };
  releases.unshift(newRelease);
  logActivity(`${mode === 'Draft' ? 'Saved draft preview' : 'Submitted release preview'}: ${titleValue}`);
  showToast(mode === 'Draft'
    ? 'Draft preview saved for this browser session.'
    : 'Release preview submitted for review. No database write or delivery occurred.');
  activeView = mode === 'Draft' ? 'draft-releases' : 'my-releases';
  renderView();
}

function reviewRelease(action, id) {
  const release = releases.find(item => item.id === id);
  if (!release || !isAdmin() || release.status !== 'Submitted') return;

  if (action === 'approve') {
    if (!window.confirm(`Approve "${release.title}" in this session preview?`)) return;
    release.status = 'Approved';
    release.rejectionReason = '';
    logActivity(`Approved release preview: ${release.title}`);
    showToast('Release approved in this browser-session preview only.');
    renderView();
    return;
  }

  const reason = window.prompt('Enter a rejection reason for this preview:');
  if (reason === null) return;
  if (!reason.trim()) {
    showToast('A rejection reason is required.', 'error');
    return;
  }
  release.status = 'Rejected';
  release.rejectionReason = reason.trim();
  logActivity(`Rejected release preview: ${release.title}`);
  showToast('Release rejected in this browser-session preview only.');
  renderView();
}

function handleFormSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === 'release-form') {
    handleReleaseSubmit(form, event);
    return;
  }

  const data = new FormData(form);
  if (form.id === 'producer-form') {
    const name = String(data.get('name') || '').trim();
    if (!name) return;
    producers.unshift({
      id: crypto.randomUUID(),
      ownerId: account.userId,
      name,
      email: String(data.get('email') || '').trim(),
      notes: String(data.get('notes') || '').trim()
    });
    logActivity(`Added producer preview: ${name}`);
    showToast('Producer added to this browser-session preview only.');
    activeView = isAdmin() ? 'producers' : 'my-producers';
    renderView();
  } else if (form.id === 'label-preview-form') {
    const name = String(data.get('name') || '').trim();
    logActivity(`Created label preview: ${name}`);
    showToast('Label preview created in memory only. No Supabase write occurred.');
    activeView = 'labels';
    renderView();
  } else if (form.id === 'ticket-form') {
    tickets.unshift({
      id: crypto.randomUUID(),
      subject: String(data.get('subject') || ''),
      priority: String(data.get('priority') || 'Normal'),
      status: 'Open (preview)'
    });
    logActivity(`Created support request preview: ${tickets[0].subject}`);
    showToast('Support request preview created for this session.');
    renderView();
  } else if (form.id === 'announcement-form') {
    announcements.unshift({
      message: String(data.get('message') || '').trim(),
      createdAt: new Date().toLocaleString()
    });
    logActivity('Published announcement preview');
    showToast('Announcement preview added for this session.');
    renderView();
  } else if (form.id === 'team-invite-form') {
    teamInvites.unshift({
      email: String(data.get('email') || '').trim().toLowerCase(),
      access: String(data.get('access') || ''),
      status: 'Preview only'
    });
    logActivity(`Added team invitation preview: ${teamInvites[0].email}`);
    showToast('Invitation preview added. No email was sent.');
    renderView();
  } else if (form.id === 'profile-form') {
    account.fullName = String(data.get('full_name') || account.fullName);
    const accountName = document.querySelector('.sidebar-bottom b');
    if (accountName) accountName.textContent = account.fullName;
    showToast('Profile preview updated in memory only.');
  }
}

function handleNavigation(event) {
  const navButton = event.target.closest('[data-view]');
  const goButton = event.target.closest('[data-go]');
  const target = navButton?.dataset.view || goButton?.dataset.go;
  if (!target) return;
  if (!pageTitles[target] && target !== 'add-label') return;
  activeView = target;
  releaseSearch = '';
  releaseFilter = 'all';
  releaseSort = 'newest';
  renderView();
}

function handleActions(event) {
  const actionButton = event.target.closest('[data-release-action]');
  if (actionButton) {
    reviewRelease(actionButton.dataset.releaseAction, actionButton.dataset.id);
    return;
  }

  const resolveTicket = event.target.closest('[data-ticket-resolve]');
  if (resolveTicket && isAdmin()) {
    const ticket = tickets.find(item => item.id === resolveTicket.dataset.ticketResolve);
    if (ticket && window.confirm('Mark this ticket resolved in the session preview?')) {
      ticket.status = 'Resolved (preview)';
      logActivity(`Resolved support ticket preview: ${ticket.subject}`);
      showToast('Ticket marked resolved in this browser-session preview.');
      renderView();
    }
    return;
  }

  if (event.target.id === 'add-track') {
    const list = document.getElementById('track-rows');
    const number = list.querySelectorAll('.track-row').length + 1;
    list.insertAdjacentHTML('beforeend', trackRow(number));
    return;
  }

  const removeTrack = event.target.closest('[data-remove-track]');
  if (removeTrack) {
    const rows = document.querySelectorAll('.track-row');
    if (rows.length === 1) {
      showToast('A release must keep at least one track row.', 'error');
      return;
    }
    removeTrack.closest('.track-row').remove();
    document.querySelectorAll('.track-row .track-heading b')
      .forEach((heading, index) => {
        heading.textContent = `Track ${index + 1}`;
      });
    return;
  }

  if (event.target.id === 'user-search') return;
  if (event.target.closest('[data-action="user-search"]')) {
    showToast('User search needs protected database integration.', 'error');
  }
}

function handleReleaseListInput(event) {
  if (event.target.id === 'release-search') {
    const position = event.target.selectionStart;
    releaseSearch = event.target.value;
    renderView();
    const search = document.getElementById('release-search');
    search?.focus();
    search?.setSelectionRange(position, position);
  }
  if (event.target.id === 'release-filter') {
    releaseFilter = event.target.value;
    renderView();
  }
  if (event.target.id === 'release-sort') {
    releaseSort = event.target.value;
    renderView();
  }
}

function handleFileChange(event) {
  if (!event.target.matches('input[type="file"]')) return;
  const label = event.target.closest('.field')?.querySelector('.file-label');
  if (!label) return;
  const file = event.target.files?.[0];
  label.textContent = file
    ? `${file.name} selected locally; upload has not occurred.`
    : 'File selection stays in this browser; nothing is uploaded.';
}

export function initializeSwarMantraDashboard(user) {
  if (!user || !['admin', 'label', 'producer'].includes(user.role)) {
    throw new Error('Dashboard requires a role verified by the authenticated profile.');
  }

  account = user;
  activeView = 'overview';
  notice.textContent = 'Frontend preview mode: data entered here is not saved to Supabase. File selections stay local. No DSP delivery, analytics, royalties, or payments are connected.';
  notice.classList.add('notice-demo');
  renderView();
}

navigation.addEventListener('click', handleNavigation);
content.addEventListener('click', handleNavigation);
content.addEventListener('click', handleActions);
content.addEventListener('submit', handleFormSubmit);
content.addEventListener('input', handleReleaseListInput);
content.addEventListener('change', handleReleaseListInput);
content.addEventListener('change', handleFileChange);

