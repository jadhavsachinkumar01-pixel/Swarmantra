import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderAddArtistForm } from '../../shared/pages/management-pages.js';

const title = 'Add Artist';

export default {
  title,
  render() {
    const shell = renderFeaturePage(markup, {
      title,
      description: 'Create an artist record in Supabase.',
      slug: 'add-artist'
    });
    return replaceFeaturePanel(shell, renderAddArtistForm());
  }
};
