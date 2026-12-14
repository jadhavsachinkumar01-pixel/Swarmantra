import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
import { escapeHtml } from '../../shared/utils/html.js';
const title = "User Management";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Registered accounts and approval status from Supabase.',
    slug: 'users'
  });
  if (account.databaseError) {
    return shell.replace(/<div class="feature-empty">[\s\S]*?<\/div>/, `<div class="feature-empty">${escapeHtml(account.databaseError)}</div>`);
  }
  const profiles = account.profiles || [];
  const table = profiles.length ? `
    <div class="panel table-wrap">
      <table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th><th>ACTION</th></tr></thead>
      <tbody>${profiles.map(profile => `
        <tr>
          <td>${escapeHtml(profile.full_name || '—')}</td>
          <td>${escapeHtml(profile.email || '—')}</td>
          <td>${escapeHtml(profile.role || '—')}</td>
          <td>${escapeHtml(profile.account_status || 'pending')}</td>
          <td>
            ${profile.role !== 'admin' ? `
              ${profile.account_status !== 'approved' ? `<button class="btn secondary" data-account-status="approved" data-user-id="${escapeHtml(profile.id)}">Approve</button>` : ''}
              ${profile.account_status !== 'rejected' ? `<button class="btn ghost" data-account-status="rejected" data-user-id="${escapeHtml(profile.id)}">Reject</button>` : ''}
              ${profile.account_status !== 'suspended' ? `<button class="btn ghost" data-account-status="suspended" data-user-id="${escapeHtml(profile.id)}">Suspend</button>` : ''}
              ${profile.account_status === 'suspended' ? `<button class="btn secondary" data-account-status="approved" data-user-id="${escapeHtml(profile.id)}">Reactivate</button>` : ''}
            ` : 'Admin'}
          </td>
        </tr>
      `).join('')}</tbody></table>
    </div>
  ` : '<div class="feature-empty">No registered profile records found.</div>';
  return shell.replace(/<div class="feature-empty">[\s\S]*?<\/div>/, table);
} };
