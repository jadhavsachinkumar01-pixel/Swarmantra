import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderProducerManagement } from '../../shared/pages/management-pages.js';
const title = "Producer Management";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Manage temporary producer previews. No account or database records are created.',
    slug: 'producers'
  });
  return replaceFeaturePanel(
    shell,
    renderProducerManagement(account, '/admin/add-producer')
  );
} };
