import { escapeHtml } from '../utils/html.js';

export function renderSidebar(navigationElement, menuItems, activePath) {
  const groups = menuItems.reduce((allGroups, item) => {
    if (!allGroups[item.group]) allGroups[item.group] = [];
    allGroups[item.group].push(item);
    return allGroups;
  }, {});

  navigationElement.innerHTML = Object.entries(groups).map(([groupName, items]) => `
    <section class="nav-group">
      <div class="workspace-label">${escapeHtml(groupName)}</div>
      ${items.map(item => `
        <a
          class="nav${item.path === activePath ? ' active' : ''}"
          href="${escapeHtml(item.path)}"
          data-route
          title="${escapeHtml(item.title)}"
        >
          <span class="nav-icon" aria-hidden="true">♫</span>
          <span>${escapeHtml(item.title)}</span>
        </a>
      `).join('')}
    </section>
  `).join('');
}
