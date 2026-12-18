import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderUserManagement } from '../../shared/pages/management-pages.js';
const title = "User Management";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Registered account profiles from Supabase.',
    slug: 'users'
  });
  return replaceFeaturePanel(shell, renderUserManagement(account));
} };
