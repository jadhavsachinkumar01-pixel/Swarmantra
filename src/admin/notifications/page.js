import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
import { renderNotificationsPage } from '../../shared/pages/workspace-pages.js';
const title = "Notifications";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, { title, description: "Database-backed notifications.", slug: "notifications" });
  return shell.replace(/<section class="feature-panel">[\s\S]*?<\/section>/, renderNotificationsPage(account));
} };
