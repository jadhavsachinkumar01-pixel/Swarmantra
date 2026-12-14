import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Track Details";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Add track number, duration, and original release date.", slug: "track-details" }); } };
