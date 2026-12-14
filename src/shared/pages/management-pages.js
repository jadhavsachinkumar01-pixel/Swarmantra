import { escapeHtml } from '../utils/html.js';

function emptyMessage(message) {
  return `<div class="feature-empty">${escapeHtml(message)}</div>`;
}

export function renderLabelManagement(account) {
  if (account.databaseError) {
    return `<section class="feature-panel"><h3>Labels unavailable</h3><div class="feature-empty">${escapeHtml(account.databaseError)}</div></section>`;
  }
  const labels = account.labels || [];
    if (!labels.length) {
      return `
        <section class="feature-panel">
          <div class="feature-actions">
            <a class="btn" data-route href="/admin/add-label">Add Label</a>
          </div>
          ${emptyMessage('No label records found in Supabase.')}
        </section>
      `;
    }

    return `
      <section class="feature-panel">
        <div class="feature-actions"><a class="btn" data-route href="/admin/add-label">Add Label</a></div>
        <div class="panel table-wrap">
          <table><thead><tr><th>LABEL</th><th>EMAIL</th><th>PHONE</th><th>STATUS</th></tr></thead>
            <tbody>${labels.map(label => `
              <tr>
                <td>${escapeHtml(label.name)}</td>
                <td>${escapeHtml(label.email || '—')}</td>
                <td>${escapeHtml(label.phone || '—')}</td>
                <td><span class="status-label">${escapeHtml(label.status || 'pending')}</span></td>
              </tr>
            `).join('')}</tbody>
          </table>
        </div>
      </section>
    `;
}

export function renderProducerManagement(account, addPath) {
  if (account.databaseError) {
    return `<section class="feature-panel"><h3>Producers unavailable</h3><div class="feature-empty">${escapeHtml(account.databaseError)}</div></section>`;
  }
  const producers = account.producers || [];
    return `
      <section class="feature-panel">
        <div class="feature-actions"><a class="btn" data-route href="${escapeHtml(addPath)}">Add Producer</a></div>
        ${producers.length ? `
          <div class="panel table-wrap">
            <table><thead><tr><th>PRODUCER</th><th>EMAIL</th><th>NOTES</th><th>STATUS</th></tr></thead>
              <tbody>${producers.map(producer => `
                <tr>
                  <td>${escapeHtml(producer.name)}</td>
                  <td>${escapeHtml(producer.email || '—')}</td>
                  <td>${escapeHtml(producer.notes || '—')}</td>
                  <td><span class="status-label">${escapeHtml(producer.status || 'pending')}</span></td>
                </tr>
              `).join('')}</tbody>
            </table>
          </div>
        ` : emptyMessage('No producer records found in Supabase.')}
      </section>
    `;
}

export function renderAddLabelForm() {
  return `
    <section class="feature-panel">
      <form class="feature-form" data-preview-form data-preview-action="label">
        <label>Label name<input name="name" required maxlength="100"></label>
        <label>Official email<input name="email" type="email"></label>
        <label>Phone<input name="phone" type="tel" maxlength="20"></label>
        <div class="full"><button class="btn" type="submit">Create Label</button></div>
      </form>
    </section>
  `;
}

export function renderAddProducerForm() {
  return `
    <section class="feature-panel">
      <form class="feature-form" data-preview-form data-preview-action="producer">
        <label>Producer name<input name="name" required maxlength="100"></label>
        <label>Email<input name="email" type="email"></label>
        <label class="full">Notes<textarea name="notes" maxlength="300"></textarea></label>
        <div class="full"><button class="btn" type="submit">Create Producer</button></div>
      </form>
    </section>
  `;
}
