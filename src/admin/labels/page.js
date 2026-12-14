import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderLabelManagement } from '../../shared/pages/management-pages.js';
const title = "Music Label Management";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Manage label records stored in Supabase.',
    slug: 'labels'
  });
  return replaceFeaturePanel(shell, renderLabelManagement(account));
} };
