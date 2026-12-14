import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderSupportPage } from '../../shared/pages/workspace-pages.js';
const title = "Support Center";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Create a browser-session support request preview.',
    slug: 'support'
  });
  return replaceFeaturePanel(shell, renderSupportPage(account));
} };
