import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Copyright Declaration";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Confirm required rights and permissions.", slug: "copyright-declaration" }); } };
