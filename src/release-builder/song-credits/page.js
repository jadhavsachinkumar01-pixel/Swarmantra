import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
const title = "Song Credits";
export default { title, render() { return renderFeaturePage(markup, { title, description: "Enter composition and lyric credits.", slug: "song-credits" }); } };
