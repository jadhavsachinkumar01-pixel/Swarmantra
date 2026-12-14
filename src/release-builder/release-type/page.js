import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Release Type";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Select whether this release is a single, EP, or album.", slug: "release-type" }); } };
