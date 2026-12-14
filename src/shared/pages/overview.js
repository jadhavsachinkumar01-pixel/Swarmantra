import { escapeHtml } from '../utils/html.js';

export function renderOverview(account) {
  if (account.databaseError) {
    return `<section class="feature-panel"><h3>Data unavailable</h3><div class="feature-empty">${escapeHtml(account.databaseError)}</div></section>`;
  }

  if (account.role === 'admin') {
    const dashboard = account.adminDashboard || {
      users: account.profiles || [],
      labels: account.labels || [],
      producers: account.producers || [],
      releases: account.releases || [],
      unreadNotifications: (account.notifications || []).filter(item => !item.is_read)
    };
    const cards = [
      ['Registered users', dashboard.users.length],
      ['Pending accounts', dashboard.users.filter(profile => profile.account_status === 'pending').length],
      ['Approved releases', dashboard.releases.filter(release => release.status === 'approved').length],
      ['Awaiting release review', dashboard.releases.filter(release =>
        ['submitted', 'pending_review'].includes(release.status)
      ).length]
    ];

    return `
      <div class="feature-summary">
        ${cards.map(([label, value]) => `
          <div class="card"><div class="muted">${escapeHtml(label)}</div><strong>${escapeHtml(value)}</strong></div>
        `).join('')}
      </div>
      <section class="feature-panel">
        <h3>Platform records</h3>
        <div class="feature-empty">${dashboard.unreadNotifications.length} unread notifications · ${dashboard.labels.length} labels · ${dashboard.producers.length} producers</div>
      </section>
    `;
  }

  const releases = account.releases || [];
  const notifications = account.notifications || [];
  const cards = [
    ['My releases', releases.length],
    ['Under review', releases.filter(release => ['submitted', 'pending_review'].includes(release.status)).length],
    ['Approved', releases.filter(release => release.status === 'approved').length],
    ['Unread notifications', notifications.filter(notification => !notification.is_read).length]
  ];

  return `
    <div class="feature-summary">
      ${cards.map(([label, value]) => `
        <div class="card"><div class="muted">${escapeHtml(label)}</div><strong>${escapeHtml(value)}</strong></div>
      `).join('')}
    </div>
    <section class="feature-panel">
      <h3>Recent releases</h3>
      ${releases.length ? `
        <div class="panel table-wrap"><table>
          <thead><tr><th>RELEASE</th><th>ARTIST</th><th>TYPE</th><th>STATUS</th></tr></thead>
          <tbody>${releases.slice(0, 5).map(release => `
            <tr><td>${escapeHtml(release.title)}</td><td>${escapeHtml(release.artist_name || '')}</td><td>${escapeHtml(release.release_type || '')}</td><td>${escapeHtml(release.status)}</td></tr>
          `).join('')}</tbody>
        </table></div>
      ` : '<div class="feature-empty">No release records found.</div>'}
    </section>
  `;
}
