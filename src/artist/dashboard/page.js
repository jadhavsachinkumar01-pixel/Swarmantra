import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
import { renderOverview } from '../../shared/pages/overview.js';
const title = "Artist Overview";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'A quick view of saved data for this artist account.',
    slug: 'dashboard'
  });
  return shell.replace(
    /<div class="feature-summary">[\s\S]*?<\/section>/,
    renderOverview(account)
  );
} };
