import { getPreviewRecords } from '../services/preview-data.js';
import { escapeHtml } from '../utils/html.js';

function table(headers, rows) {
  if (!rows.length) return '<div class="feature-empty">No preview records in this browser session.</div>';
  return `<div class="panel table-wrap"><table><thead><tr>${headers.map(item => `<th>${escapeHtml(item)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

export function renderSupportPage(account) {
  const tickets = getPreviewRecords('tickets').filter(ticket =>
    account.role === 'admin' || ticket.ownerId === account.userId
  );

  if (account.role === 'admin') {
    return `
      <section class="feature-panel">
        <p class="feature-note">Only session-preview requests are listed; no support database is connected.</p>
        ${table(['SUBJECT','PRIORITY','STATUS','ACTION'], tickets.map(ticket => `
          <tr><td>${escapeHtml(ticket.subject)}</td><td>${escapeHtml(ticket.priority)}</td><td>${escapeHtml(ticket.status)}</td>
          <td>${ticket.status === 'Open (preview)' ? `<button class="btn secondary" data-ticket-resolve="${escapeHtml(ticket.id)}">Resolve preview</button>` : '—'}</td></tr>
        `))}
      </section>
    `;
  }

  return `
    <section class="feature-panel">
      <p class="feature-note">This request remains in this browser session. It is not sent to support.</p>
      <form class="feature-form" data-preview-form data-preview-action="ticket">
        <label>Subject<input name="subject" required maxlength="150"></label>
        <label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Low</option></select></label>
        <label class="full">Message<textarea name="message" required maxlength="3000"></textarea></label>
        <div class="full"><button class="btn" type="submit">Create Request Preview</button></div>
      </form>
      <h3>My request previews</h3>
      ${table(['SUBJECT','PRIORITY','STATUS'], tickets.map(ticket =>
        `<tr><td>${escapeHtml(ticket.subject)}</td><td>${escapeHtml(ticket.priority)}</td><td>${escapeHtml(ticket.status)}</td></tr>`
      ))}
    </section>
  `;
}

export function renderAnnouncementsPage(account) {
  const announcements = getPreviewRecords('announcements');
  return `
    <section class="feature-panel">
      <p class="feature-note">Announcements shown here are temporary previews. Nothing is published or sent.</p>
      ${account.role === 'admin' ? `
        <form class="feature-form" data-preview-form data-preview-action="announcement">
          <label class="full">Announcement<textarea name="message" required maxlength="1000"></textarea></label>
          <div class="full"><button class="btn" type="submit">Publish Preview</button></div>
        </form>
      ` : ''}
      ${announcements.length ? announcements.map(item => `
        <article class="card announcement-card"><p>${escapeHtml(item.message)}</p><small>${escapeHtml(item.createdAt)} · session preview</small></article>
      `).join('') : '<div class="feature-empty">No announcements in this browser session.</div>'}
    </section>
  `;
}

export function renderTeamPage(account) {
  const invitations = getPreviewRecords('invitations').filter(item => item.ownerId === account.userId);
  return `
    <section class="feature-panel">
      <p class="feature-note">Invitation previews do not create an account or send an email.</p>
      <form class="feature-form" data-preview-form data-preview-action="invitation">
        <label>Email<input name="email" type="email" required></label>
        <label>Access area<select name="access"><option>Release metadata</option><option>Reports (future)</option><option>Support requests</option></select></label>
        <div class="full"><button class="btn" type="submit">Add Invitation Preview</button></div>
      </form>
      ${table(['EMAIL','ACCESS','STATUS'], invitations.map(item =>
        `<tr><td>${escapeHtml(item.email)}</td><td>${escapeHtml(item.access)}</td><td>${escapeHtml(item.status)}</td></tr>`
      ))}
    </section>
  `;
}

export function renderProfilePage(account) {
  return `
    <section class="feature-panel">
      <p class="feature-note">Profile values below are shown from the authenticated session. Save Preview changes only this tab's display.</p>
      <form class="feature-form" data-preview-form data-preview-action="profile">
        <label>Full name<input name="fullName" value="${escapeHtml(account.fullName || '')}" maxlength="100"></label>
        <label>Email<input value="${escapeHtml(account.email || '')}" disabled></label>
        <label>Account type<input value="${escapeHtml(account.role)}" disabled></label>
        <div class="full"><button class="btn" type="submit">Save Preview</button></div>
      </form>
    </section>
  `;
}

export function renderActivityPage() {
  const activity = getPreviewRecords('activity');
  return `
    <section class="feature-panel">
      <p class="feature-note">This is not an audit log. Entries exist only in this browser session.</p>
      ${table(['ACTION','TIME'], activity.map(item =>
        `<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(item.createdAt)}</td></tr>`
      ))}
    </section>
  `;
}

export function renderNotificationsPage(account) {
  if (account.databaseError) {
    return `<section class="feature-panel"><h3>Notifications</h3><div class="feature-empty">${escapeHtml(account.databaseError)}</div></section>`;
  }
  const notifications = account.notifications || [];
  return `
    <section class="feature-panel">
      <div class="feature-actions">
        ${notifications.some(item => !item.is_read) ? '<button class="btn" data-notifications-read>Mark all read</button>' : ''}
      </div>
      ${notifications.length ? `
        <div class="panel table-wrap">
          <table><thead><tr><th>NOTIFICATION</th><th>MESSAGE</th><th>STATUS</th><th>TIME</th><th>ACTION</th></tr></thead>
          <tbody>${notifications.map(notification => `
            <tr>
              <td>${escapeHtml(notification.title)}</td>
              <td>${escapeHtml(notification.message)}</td>
              <td>${notification.is_read ? 'Read' : 'Unread'}</td>
              <td>${escapeHtml(notification.created_at || '—')}</td>
              <td>${notification.is_read ? '—' : `<button class="btn ghost" data-notification-read="${escapeHtml(notification.id)}">Mark read</button>`}</td>
            </tr>
          `).join('')}</tbody></table>
        </div>
      ` : '<div class="feature-empty">No notifications found.</div>'}
    </section>
  `;
}
