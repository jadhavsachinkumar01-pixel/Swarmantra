import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Cover Artwork Upload";
export default { title, render() { return renderFeaturePage(markup, { title, description: "A dedicated cover artwork upload page. This screen uses frontend-only placeholder states until its existing data source is connected.", slug: "artwork-upload" }); } };
