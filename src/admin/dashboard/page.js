import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderOverview } from '../../shared/pages/overview.js';
const title = "Overview";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'A quick view of saved platform data.',
    slug: 'dashboard'
  });
  return shell.replace(
    /<div class="feature-summary">[\s\S]*?<\/section>/,
    renderOverview(account)
  );
} };
