import { escapeHtml } from '../utils/html.js';

const filtersByPage = {
  'pending-releases': 'submitted',
  'submitted-releases': 'submitted',
  'approved-releases': 'approved',
  'rejected-releases': 'rejected',
  'draft-releases': 'draft',
  singles: 'single',
  eps: 'ep',
  albums: 'album'
};

function statusClass(status) {
  return String(status).toLowerCase().replace(/[^a-z]+/g, '-');
}

function formatStatus(status) {
  return String(status || 'draft')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, character => character.toUpperCase());
}

export function renderReleaseList(account, slug, title) {
  const filter = filtersByPage[slug];
  const releases = (account.releases || []).filter(release => {
    if (!filter) return true;
    if (['single', 'ep', 'album'].includes(filter)) {
      return String(release.release_type || '').toLowerCase() === filter;
    }
    return String(release.status || '').toLowerCase() === filter;
  });
  const reviewActions = account.role === 'admin'
    && ['approvals', 'pending-releases'].includes(slug);

  return `
    <section class="feature-panel release-list-widget" data-release-list="${escapeHtml(slug)}" aria-label="${escapeHtml(title)}">
      <p class="feature-note">Releases saved in Supabase for this account.</p>
      <div class="search-tools">
        <label>Search releases
          <input type="search" placeholder="Title, artist or status" data-release-search>
        </label>
      </div>
      ${releases.length ? `
        <div class="panel table-wrap">
          <table>
            <thead><tr>
              <th>RELEASE</th><th>ARTIST</th><th>TYPE</th><th>DATE</th><th>STATUS</th>
              ${reviewActions ? '<th>ACTION</th>' : ''}
            </tr></thead>
            <tbody>
              ${releases.map(release => {
                const status = String(release.status || 'draft').toLowerCase();
                const reason = release.rejection_reason || release.correction_notes;
                return `
                  <tr data-release-row>
                    <td><b>${escapeHtml(release.title || 'Untitled release')}</b></td>
                    <td>${escapeHtml(release.artist_name || '—')}</td>
                    <td>${escapeHtml(release.release_type || '—')}</td>
                    <td>${escapeHtml(release.release_date || 'Not set')}</td>
                    <td>
                      <span class="status-label ${statusClass(status)}">${escapeHtml(formatStatus(status))}</span>
                      ${reason ? `<p class="rejection-reason">${escapeHtml(reason)}</p>` : ''}
                    </td>
                    ${reviewActions ? `<td class="action-cell">
                      ${status === 'submitted'
                        ? `<button class="btn secondary" data-release-review="approved" data-id="${escapeHtml(release.id)}">Approve</button>
                           <button class="btn ghost" data-release-review="corrections_required" data-id="${escapeHtml(release.id)}">Request corrections</button>
                           <button class="btn ghost" data-release-review="rejected" data-id="${escapeHtml(release.id)}">Reject</button>`
                        : 'No review action'}
                    </td>` : ''}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : '<div class="feature-empty">No saved releases found for this category.</div>'}
      <p class="step-help">Release approval changes are saved in Supabase. Music distribution is not connected.</p>
    </section>
  `;
}
