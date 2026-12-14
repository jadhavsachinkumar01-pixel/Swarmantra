import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Lyrics";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Add lyrics; this draft stays in memory only.", slug: "lyrics" }); } };
