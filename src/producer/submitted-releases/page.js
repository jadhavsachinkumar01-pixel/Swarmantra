import markup from './page.html?raw';
import './page.css';
import { renderFeaturePage } from '../../shared/components/page-shell.js';
import { renderReleaseList } from '../../shared/pages/release-list.js';
const title="Submitted Releases";
const slug="submitted-releases";
export default {title,render({account}){const shell=renderFeaturePage(markup,{title,description:"View releases saved in Supabase for this account.",slug});return shell.replace(/<section class="feature-panel">[\s\S]*?<\/section>/,renderReleaseList(account,slug,title));}};
