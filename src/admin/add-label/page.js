import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage, replaceFeaturePanel } from '../../shared/components/page-shell.js';
import { renderAddLabelForm } from '../../shared/pages/management-pages.js';

const title = 'Add Label Preview';

export default {
  title,
  render() {
    const shell = renderFeaturePage(markup, {
      title,
      description: 'Create a temporary label preview. This does not assign a real customer owner.',
      slug: 'add-label'
    });
    return replaceFeaturePanel(shell, renderAddLabelForm());
  }
};
