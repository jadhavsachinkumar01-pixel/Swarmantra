import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Track Title";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Enter the title and artist for the current track.", slug: "track-title" }); } };
