import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Artist Settings";
export default { title, render() { return renderFeaturePage(markup, { title, description: "A dedicated artist settings page. This screen uses frontend-only placeholder states until its existing data source is connected.", slug: "settings" }); } };
