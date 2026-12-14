import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderActivityPage } from '../../shared/pages/workspace-pages.js';
const title = "Activity Logs";
export default { title, render() {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Actions recorded in this browser session only.',
    slug: 'activity'
  });
  return replaceFeaturePanel(shell, renderActivityPage());
} };
