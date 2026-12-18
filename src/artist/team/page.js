import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderTeamPage } from '../../shared/pages/workspace-pages.js';
const title = "Team Management";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Manage temporary team invitation previews.',
    slug: 'team'
  });
  return replaceFeaturePanel(shell, renderTeamPage(account));
} };
