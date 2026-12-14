import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "ISRC and UPC";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Enter identifiers if they have already been assigned.", slug: "isrc-upc" }); } };
