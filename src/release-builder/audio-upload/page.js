import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Audio Upload";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Choose an audio file locally; selection does not upload it.", slug: "audio-upload" }); } };
