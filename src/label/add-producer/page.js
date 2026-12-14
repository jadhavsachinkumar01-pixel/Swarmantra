import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderAddProducerForm } from '../../shared/pages/management-pages.js';
const title = "Add Producer";
export default { title, render() {
  const shell = renderFeaturePage(markup, {
    title,
    description: 'Add a temporary producer preview for this browser session.',
    slug: 'add-producer'
  });
  return replaceFeaturePanel(shell, renderAddProducerForm());
} };
