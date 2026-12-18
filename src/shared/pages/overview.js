import { escapeHtml } from '../utils/html.js';

function getStatus(release) {
  return String(release.status || '').toLowerCase();
}

function formatStatus(status) {
  return String(status || 'draft')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, character => character.toUpperCase());
}

export function renderOverview(account) {
  const releases = account.releases || [];
  const artists = account.artists || [];
  const producers = account.producers || [];
  const submittedReleases = releases.filter(release => getStatus(release) === 'submitted').length;
  const cards = account.role === 'admin'
    ? [
      ['Artists', artists.length],
      ['Producers', producers.length],
      ['Releases', releases.length],
      ['Awaiting review', submittedReleases]
    ]
    : [
      ['Your releases', releases.length],
      ['Draft releases', releases.filter(release => getStatus(release) === 'draft').length],
      ['Under review', submittedReleases],
      ['Approved releases', releases.filter(release => getStatus(release) === 'approved').length]
    ];

  return `
    <div class="feature-summary">
      ${cards.map(([label, value]) => `
        <div class="card"><div class="muted">${escapeHtml(label)}</div><strong>${escapeHtml(value)}</strong></div>
      `).join('')}
    </div>
    <section class="feature-panel">
      <h3>Recent saved releases</h3>
      ${releases.length ? `
        <div class="panel table-wrap"><table>
          <thead><tr><th>RELEASE</th><th>ARTIST</th><th>TYPE</th><th>STATUS</th></tr></thead>
          <tbody>${releases.slice(0, 5).map(release => `
            <tr>
              <td>${escapeHtml(release.title || 'Untitled release')}</td>
              <td>${escapeHtml(release.artist_name || '—')}</td>
              <td>${escapeHtml(release.release_type || '—')}</td>
              <td>${escapeHtml(formatStatus(release.status))}</td>
            </tr>
          `).join('')}</tbody>
        </table></div>
      ` : '<div class="feature-empty">No saved releases for this account yet.</div>'}
      <p class="step-help">Counts and releases are loaded from Supabase for the signed-in account.</p>
    </section>
  `;
}
