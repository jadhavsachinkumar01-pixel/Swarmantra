import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Artist Information";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Add primary and featured artists.", slug: "artist-information" }); } };
