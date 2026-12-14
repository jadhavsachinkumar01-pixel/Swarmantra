import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Artist Information";
export default { title, render() { return renderFeaturePage(markup, { title, description: "A dedicated artist information page. This screen uses frontend-only placeholder states until its existing data source is connected.", slug: "artist-information" }); } };
