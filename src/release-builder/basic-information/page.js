import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Basic Information";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Enter title, language, and explicit-content declaration.", slug: "basic-information" }); } };
