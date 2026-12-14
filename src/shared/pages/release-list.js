import { escapeHtml } from '../utils/html.js';
function statusClass(status) {
  return String(status || 'draft').toLowerCase().replace(/[^a-z]+/g, '-');
}

export function renderReleaseList(account, slug, title) {
  if (account.databaseError) {
    return `<section class="feature-panel"><h3>Release data unavailable</h3><div class="feature-empty">${escapeHtml(account.databaseError)}</div></section>`;
  }

  const releases = account.releases || [];
    const statusFilters = {
      'pending-releases': ['submitted', 'pending_review'],
      'submitted-releases': ['submitted', 'pending_review'],
      'approved-releases': ['approved'],
      'rejected-releases': ['rejected'],
      'draft-releases': ['draft', 'corrections_required']
    };
    const allowedTypes = { singles: 'Single', eps: 'EP', albums: 'Album' };
    const filtered = releases.filter(release => {
      if (statusFilters[slug]) return statusFilters[slug].includes(release.status);
      if (allowedTypes[slug]) return release.release_type === allowedTypes[slug];
      return true;
    });
    const reviewActions = account.role === 'admin'
      && ['approvals', 'pending-releases'].includes(slug);

    return `
      <section class="feature-panel release-list-widget" data-release-list="${escapeHtml(slug)}" aria-label="${escapeHtml(title)}">
        <div class="search-tools">
          <label>Search releases
            <input type="search" placeholder="Title, artist or status" data-release-search>
          </label>
        </div>
        ${filtered.length ? `
          <div class="panel table-wrap">
            <table>
              <thead><tr>
                <th>RELEASE</th><th>ARTIST</th><th>TYPE</th><th>DATE</th><th>STATUS</th>
                ${reviewActions ? '<th>ACTION</th>' : ''}
              </tr></thead>
              <tbody>
                ${filtered.map(release => `
                  <tr data-release-row>
                    <td><b>${escapeHtml(release.title)}</b></td>
                    <td>${escapeHtml(release.artist_name || '')}</td>
                    <td>${escapeHtml(release.release_type || '')}</td>
                    <td>${escapeHtml(release.release_date || 'Not set')}</td>
                    <td>
                      <span class="status-label ${statusClass(release.status)}">${escapeHtml(release.status)}</span>
                      ${release.rejection_reason ? `<p class="rejection-reason">${escapeHtml(release.rejection_reason)}</p>` : ''}
                      ${release.correction_notes ? `<p class="rejection-reason">${escapeHtml(release.correction_notes)}</p>` : ''}
                    </td>
                    ${reviewActions ? `<td class="action-cell">
                      ${['submitted', 'pending_review'].includes(release.status) ? `
                        <button class="btn secondary" data-release-review="approved" data-id="${escapeHtml(release.id)}">Approve</button>
                        <button class="btn ghost" data-release-review="rejected" data-id="${escapeHtml(release.id)}">Reject</button>
                        <button class="btn ghost" data-release-review="corrections_required" data-id="${escapeHtml(release.id)}">Request corrections</button>
                      ` : 'No review action'}
                    </td>` : ''}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="feature-empty">No database release records match this view.</div>'}
      </section>
    `;
}
