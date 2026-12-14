import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderAnnouncementsPage } from '../../shared/pages/workspace-pages.js';
const title = "Announcements";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Manage temporary announcement previews.',
    slug: 'announcements'
  });
  return replaceFeaturePanel(shell, renderAnnouncementsPage(account));
} };
