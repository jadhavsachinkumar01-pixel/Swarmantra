import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderProducerManagement } from '../../shared/pages/management-pages.js';
const title = "My Producers";
export default { title, render({ account }) {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Your browser-session producer previews only.',
    slug: 'producers'
  });
  return replaceFeaturePanel(
    shell,
    renderProducerManagement(account, '/label/add-producer')
  );
} };
