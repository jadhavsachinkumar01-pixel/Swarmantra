import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Track List";
export default { title, render() { return renderFeaturePage(markup, { title, description: "List tracks in the intended order.", slug: "track-list" }); } };
