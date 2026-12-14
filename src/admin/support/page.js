import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderSupportPage } from '../../shared/pages/workspace-pages.js';
const title = "Support Tickets";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Review browser-session support previews only.',
    slug: 'support'
  });
  return replaceFeaturePanel(shell, renderSupportPage(account));
} };
