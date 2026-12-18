import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderArtistManagement } from '../../shared/pages/management-pages.js';
const title = "Artist Management";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Manage artist records saved in Supabase.',
    slug: 'artists'
  });
  return replaceFeaturePanel(shell, renderArtistManagement(account));
} };
