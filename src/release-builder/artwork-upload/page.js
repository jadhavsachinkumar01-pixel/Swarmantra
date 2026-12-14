import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Artwork Upload";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Choose cover art locally; selection does not upload it.", slug: "artwork-upload" }); } };
