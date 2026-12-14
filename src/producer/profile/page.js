import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderProfilePage } from '../../shared/pages/workspace-pages.js';
const title = "Producer Profile";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'View the authenticated account and edit a temporary display preview.',
    slug: 'profile'
  });
  return replaceFeaturePanel(shell, renderProfilePage(account));
} };
