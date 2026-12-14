import { escapeHtml } from '../utils/html.js';

export function renderFeaturePage(markup, pageInfo) {
  return markup
    .replaceAll('{{title}}', escapeHtml(pageInfo.title))
    .replaceAll('{{description}}', escapeHtml(pageInfo.description))
    .replaceAll('{{page-id}}', escapeHtml(pageInfo.slug));
}

export function replaceFeaturePanel(markup, panelMarkup) {
  return markup.replace(
    /<section class="feature-panel">[\s\S]*?<\/section>/,
    panelMarkup
  );
}
