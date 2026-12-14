import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Store Selection";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Select intended stores; no delivery is triggered.", slug: "store-selection" }); } };
