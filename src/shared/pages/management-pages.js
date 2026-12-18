import { escapeHtml } from '../utils/html.js';

function emptyMessage(message) {
  return `<div class="feature-empty">${escapeHtml(message)}</div>`;
}

export function renderUserManagement(account) {
  const profiles = account.profiles || [];

  return `
    <section class="feature-panel">
      <p class="feature-note">Registered account profiles loaded from Supabase.</p>
      ${profiles.length ? `
        <div class="panel table-wrap">
          <table>
            <thead><tr><th>NAME</th><th>EMAIL</th><th>PHONE</th><th>ROLE</th><th>STATUS</th><th>CREATED</th></tr></thead>
            <tbody>${profiles.map(profile => `
              <tr>
                <td>${escapeHtml(profile.full_name || '—')}</td>
                <td>${escapeHtml(profile.email || '—')}</td>
                <td>${escapeHtml(profile.phone || '—')}</td>
                <td>${escapeHtml(profile.role || '—')}</td>
                <td><span class="status-label">${escapeHtml(profile.account_status || '—')}</span></td>
                <td>${escapeHtml(profile.created_at ? profile.created_at.slice(0, 10) : '—')}</td>
              </tr>
            `).join('')}</tbody>
          </table>
        </div>
      ` : emptyMessage('No account profiles were returned from Supabase.')}
    </section>
  `;
}

export function renderArtistManagement(account) {
  const artists = account.artists || [];
  return `
    <section class="feature-panel">
      <div class="feature-actions">
        <a class="btn" data-route href="/admin/add-artist">Add Artist</a>
      </div>
      ${artists.length ? `
        <div class="panel table-wrap">
          <table>
            <thead><tr><th>ARTIST</th><th>EMAIL</th><th>PHONE</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>${artists.map(artist => `
              <tr>
                <td>${escapeHtml(artist.name)}</td>
                <td>${escapeHtml(artist.email || '—')}</td>
                <td>${escapeHtml(artist.phone || '—')}</td>
                <td><span class="status-label">${escapeHtml(artist.status || 'pending')}</span></td>
                <td class="action-cell">
                  <button class="btn ghost" data-artist-delete="${escapeHtml(artist.id)}">Delete</button>
                </td>
              </tr>
            `).join('')}</tbody>
          </table>
        </div>
      ` : emptyMessage('No saved artists found.')}
    </section>
  `;
}

export function renderProducerManagement(account, addPath) {
  const producers = account.producers || [];

  return `
    <section class="feature-panel">
      <div class="feature-actions">
        <a class="btn" data-route href="${escapeHtml(addPath)}">Add Producer</a>
      </div>
      ${producers.length ? `
        <div class="panel table-wrap">
          <table>
            <thead><tr><th>PRODUCER</th><th>EMAIL</th><th>NOTES</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>${producers.map(producer => `
              <tr>
                <td>${escapeHtml(producer.name)}</td>
                <td>${escapeHtml(producer.email || '—')}</td>
                <td>${escapeHtml(producer.notes || '—')}</td>
                <td><span class="status-label">${escapeHtml(producer.status || 'pending')}</span></td>
                <td>
                  <button class="btn ghost" data-producer-delete="${escapeHtml(producer.id)}">Delete</button>
                </td>
              </tr>
            `).join('')}</tbody>
          </table>
        </div>
      ` : emptyMessage('No saved producers found for this account.')}
    </section>
  `;
}

export function renderAddArtistForm() {
  return `
    <section class="feature-panel">
      <p class="feature-note">This artist will be saved to Supabase.</p>
      <form class="feature-form" data-preview-form data-preview-action="artist">
        <label>Artist name<input name="name" required maxlength="100"></label>
        <label>Official email<input name="email" type="email"></label>
        <label>Phone<input name="phone" type="tel" maxlength="20"></label>
        <div class="full"><button class="btn" type="submit">Create Artist</button></div>
      </form>
    </section>
  `;
}

export function renderAddProducerForm() {
  return `
    <section class="feature-panel">
      <p class="feature-note">This producer record will be saved to Supabase.</p>
      <form class="feature-form" data-preview-form data-preview-action="producer">
        <label>Producer name<input name="name" required maxlength="100"></label>
        <label>Email<input name="email" type="email"></label>
        <label class="full">Notes<textarea name="notes" maxlength="300"></textarea></label>
        <div class="full"><button class="btn" type="submit">Create Producer</button></div>
      </form>
    </section>
  `;
}
