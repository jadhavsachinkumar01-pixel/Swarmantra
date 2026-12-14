import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Final Review";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Review this frontend-only draft before preview submission.", slug: "final-review" }); } };
