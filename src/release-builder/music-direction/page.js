import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Music Direction";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Add producer, music director, genre, and subgenre.", slug: "music-direction" }); } };
