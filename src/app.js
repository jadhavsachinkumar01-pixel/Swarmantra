import './shared/styles/dashboard.css';
import { getMenuForRole, getRouteByPath, getHomePath, releaseSteps } from './shared/navigation/menus.js';
import { createRouter } from './shared/router/router.js';
import { renderSidebar } from './shared/components/sidebar.js';
import { updateHeader } from './shared/components/header.js';
import { showToast } from './shared/components/toast.js';
import { escapeHtml } from './shared/utils/html.js';
import {
  createRelease,
  submitRelease,
  reviewRelease,
  updateProfile,
  createProducer,
  createArtist,
  deleteArtist,
  deleteProducer,
  getReleases,
  getNotifications,
  getArtists,
  getProducers,
  getProfiles
} from './shared/services/database-service.js';
import {
  getReleaseFile,
  getReleaseFileNames,
  getReleaseDraft,
  getReleaseStep,
  saveReleaseFile,
  saveReleaseStep
} from './shared/state/release-draft.js';
import {
  addActivityPreview,
  addPreviewRecord,
  updatePreviewRecord
} from './shared/services/preview-data.js';

const pageModules = import.meta.glob([
  './admin/**/page.js',
  './artist/**/page.js',
  './producer/**/page.js',
  './release-builder/**/page.js'
]);

let account = null;
let router = null;
let handlersAdded = false;
let contentElement;
let navigationElement;
let titleElement;

function getAccountRole() {
  return account?.role || '';
}

function readFormValues(form) {
  const values = {};
  const checkboxes = new Map();

  for (const field of form.elements) {
    if (!field.name || field.disabled || field.type === 'file') continue;
    if (['button', 'submit', 'reset'].includes(field.type)) continue;

    if (field.type === 'checkbox') {
      if (!checkboxes.has(field.name)) checkboxes.set(field.name, []);
      if (field.checked) checkboxes.get(field.name).push(field.value);
      continue;
    }

    values[field.name] = field.value;
  }

  for (const [name, selectedValues] of checkboxes) {
    const fields = form.querySelectorAll(
      `input[type="checkbox"][name="${CSS.escape(name)}"]`
    );
    values[name] = fields.length > 1
      ? selectedValues
      : (selectedValues[0] || '');
  }

  return values;
}

function saveStepForm(form) {
  if (!form?.dataset.releaseStep) return;
  saveReleaseStep(form.dataset.releaseStep, readFormValues(form));
}

function restoreStepForm(form) {
  const savedValues = getReleaseStep(form.dataset.releaseStep);

  for (const field of form.elements) {
    if (field.type === 'file') {
      const file = getReleaseFile(form.dataset.releaseStep, field.name);
      const status = field.parentElement.querySelector('[data-file-status]');
      if (file && status) {
        status.textContent = `${file.name} selected locally; no upload occurred.`;
      }
      continue;
    }
    if (!field.name) continue;
    if (!(field.name in savedValues)) continue;

    const savedValue = savedValues[field.name];
    if (field.type === 'checkbox') {
      field.checked = Array.isArray(savedValue)
        ? savedValue.includes(field.value)
        : savedValue === field.value;
    } else {
      field.value = savedValue;
    }
  }
}

function renderReleaseReview() {
  const summary = document.getElementById('release-review-summary');
  if (!summary) return;

  const draft = getReleaseDraft();
  const fields = Object.values(draft).flatMap(step => Object.entries(step));
  const files = getReleaseFileNames();
  if (fields.length === 0) {
    summary.innerHTML = '<p class="feature-empty">No release details entered yet.</p>';
    return;
  }

  summary.innerHTML = `
    <dl class="release-review-list">
      ${fields.map(([name, value]) => `
        <div>
          <dt>${escapeHtml(name.replace(/[A-Z]/g, letter => ` ${letter.toLowerCase()}`))}</dt>
          <dd>${escapeHtml(Array.isArray(value) ? value.join(', ') : value || '—')}</dd>
        </div>
      `).join('')}
      ${files.map(file => `
        <div><dt>${escapeHtml(file.field)}</dt><dd>${escapeHtml(file.name)} (local selection only)</dd></div>
      `).join('')}
    </dl>
  `;
}

async function renderRoute(route, renderId, getCurrentRenderId) {
  if (!route) {
    throw new Error('The requested page is not available for this account.');
  }

  const loadPage = pageModules[route.module];
  if (!loadPage) {
    throw new Error(`Page module is missing: ${route.module}`);
  }

  const module = await loadPage();
  if (renderId !== getCurrentRenderId()) return;

  const page = module.default;
  if (!page || typeof page.render !== 'function') {
    throw new Error(`Page module did not export a renderer: ${route.module}`);
  }

  const dataLoads = [
    ['releases', getReleases(account)],
    ['notifications', getNotifications(account)],
    ['producers', getProducers(account)]
  ];
  if (account.role === 'admin') {
    dataLoads.push(['profiles', getProfiles()]);
    dataLoads.push(['artists', getArtists()]);
  } else {
    account.profiles = [];
    account.artists = [];
  }

  const dataResults = await Promise.allSettled(dataLoads.map(([, request]) => request));
  const dataErrors = [];
  dataResults.forEach((result, index) => {
    const [key] = dataLoads[index];
    if (result.status === 'fulfilled') {
      account[key] = result.value;
    } else {
      account[key] = [];
      dataErrors.push(`${key}: ${result.reason?.message || String(result.reason)}`);
    }
  });
  account.databaseError = dataErrors.join('; ');

  const databaseErrorNotice = account.databaseError
    ? `<div class="card" role="alert"><strong>Some saved data could not be loaded.</strong><p class="muted">${escapeHtml(account.databaseError)}</p></div>`
    : '';
  contentElement.innerHTML = databaseErrorNotice + await page.render({
    account,
    route,
    releaseDraft: getReleaseDraft()
  });
  updateHeader(titleElement, page.title || route.title, account);

  const stepForm = contentElement.querySelector('form[data-release-step]');
  if (stepForm) {
    restoreStepForm(stepForm);
    renderReleaseReview();
  }

  renderSidebar(
    navigationElement,
    getMenuForRole(account.role),
    route.path
  );
}

function showRouteError(error) {
  console.error('Modular page loading error:', error);
  contentElement.innerHTML = `
    <div class="card">
      <h2>Could not open this page</h2>
      <p class="muted">${escapeHtml(error.message || 'Please try again.')}</p>
    </div>
  `;
}

function handleClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const databaseReleaseReview = target.closest('[data-release-review]');
  if (databaseReleaseReview && account.role === 'admin') {
    const status = databaseReleaseReview.dataset.releaseReview;
    let reason = '';
    if (status === 'rejected') {
      reason = window.prompt('Enter the rejection reason:') || '';
      if (!reason.trim()) {
        showToast('A rejection reason is required.', 'error');
        return;
      }
    }
    if (status === 'corrections_required') {
      reason = window.prompt('Explain the corrections required:') || '';
      if (!reason.trim()) {
        showToast('Correction instructions are required.', 'error');
        return;
      }
    }
    if (status === 'approved'
      && !window.confirm('Approve this release in Supabase?')) {
      return;
    }
    reviewRelease(databaseReleaseReview.dataset.id, status, reason.trim())
      .then(() => {
        showToast(`Release ${status.replaceAll('_', ' ')}.`);
        router.open(window.location.pathname, true).catch(showRouteError);
      })
      .catch(showRouteError);
    return;
  }

  const artistDelete = target.closest('[data-artist-delete]');
  if (artistDelete && account.role === 'admin') {
    if (!window.confirm('Delete this artist from Supabase?')) return;
    deleteArtist(artistDelete.dataset.artistDelete)
      .then(() => {
        showToast('Artist deleted from Supabase.');
        return router.open(window.location.pathname, true);
      })
      .catch(showRouteError);
    return;
  }

  const producerDelete = target.closest('[data-producer-delete]');
  if (producerDelete) {
    if (!window.confirm('Delete this producer from Supabase?')) return;
    deleteProducer(producerDelete.dataset.producerDelete)
      .then(() => {
        showToast('Producer deleted from Supabase.');
        return router.open(window.location.pathname, true);
      })
      .catch(showRouteError);
    return;
  }

  const resolveTicket = target.closest('[data-ticket-resolve]');
  if (resolveTicket && account.role === 'admin') {
    if (!window.confirm('Resolve this ticket in the browser-session preview?')) return;
    if (updatePreviewRecord('tickets', resolveTicket.dataset.ticketResolve, {
      status: 'Resolved (preview)'
    })) {
      addActivityPreview('Resolved support ticket preview');
      showToast('Ticket resolved in this browser-session preview only.');
      router.open(window.location.pathname, true).catch(showRouteError);
    }
    return;
  }

  const routeLink = target.closest('a[data-route]');
  if (routeLink) {
    const destination = new URL(routeLink.href, window.location.href);
    if (destination.origin === window.location.origin) {
      event.preventDefault();
      router.open(destination.pathname).catch(showRouteError);
    }
    return;
  }

  const saveButton = target.closest('[data-save-draft]');
  if (saveButton) {
    const form = saveButton.closest('form[data-release-step]');
    saveStepForm(form);
    showToast('Draft saved in memory for this browser tab.');
  }
}

function handleDraftChange(event) {
  const form = event.target.closest('form[data-release-step]');
  if (form && event.target.type === 'file') {
    saveReleaseFile(
      form.dataset.releaseStep,
      event.target.name,
      event.target.files?.[0] || null
    );
    const status = event.target.parentElement.querySelector('[data-file-status]');
    if (status) {
      status.textContent = event.target.files?.[0]
        ? `${event.target.files[0].name} selected locally; no upload occurred.`
        : 'No file selected.';
    }
  } else if (form) {
    saveStepForm(form);
  }

  if (event.target.matches('[data-local-file]')) {
    const message = event.target
      .closest('.feature-panel')
      ?.querySelector('[data-file-message]');
    if (message) {
      message.textContent = event.target.files?.[0]?.name || 'No file selected.';
    }

    if (event.target.matches('[data-release-search]')) {
      const query = event.target.value.trim().toLowerCase();
      contentElement.querySelectorAll('[data-release-row]').forEach(row => {
        row.hidden = !row.textContent.toLowerCase().includes(query);
      });
    }
  }
}

async function handleSubmit(event) {
  const form = event.target;

  if (form.matches('form[data-release-step]')) {
    event.preventDefault();
    saveStepForm(form);
    const stepName = form.dataset.releaseStep;
    const errorBox = form.querySelector('[data-step-error]');
    errorBox.textContent = '';

    const validationMessage = validateReleaseStep(stepName);
    if (validationMessage) {
      errorBox.textContent = validationMessage;
      return;
    }

    const step = releaseSteps.find(
      item => item.slug === stepName
    );

    if (step?.next) {
      await router.open(step.next);
      return;
    }

    const release = await createRelease(account, getReleaseDraft());
    await submitRelease(release.id);
    showToast('Release metadata submitted for Admin review.');
    await router.open(account.role === 'artist' ? '/artist/releases' : '/producer/releases');
    return;
  }

  if (form.matches('form[data-preview-form]')) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const action = form.dataset.previewAction;

    if (action === 'producer') {
      await createProducer(account, {
        name: String(data.name || '').trim(),
        email: String(data.email || '').trim(),
        notes: String(data.notes || '').trim()
      });
      showToast('Producer saved to Supabase.');
      await router.open(account.role === 'admin' ? '/admin/producers' : '/artist/producers');
      return;
    }

    if (action === 'artist' && account.role === 'admin') {
      await createArtist({
        name: String(data.name || '').trim(),
        email: String(data.email || '').trim(),
        phone: String(data.phone || '').trim()
      });
      showToast('Artist saved to Supabase.');
      await router.open('/admin/artists');
      return;
    }

    if (action === 'ticket') {
      addPreviewRecord('tickets', {
        ownerId: account.userId,
        subject: String(data.subject || '').trim(),
        priority: String(data.priority || 'Normal'),
        message: String(data.message || '').trim(),
        status: 'Open (preview)'
      });
      addActivityPreview('Created support request preview');
      showToast('Support request preview created for this session.');
      await router.open(window.location.pathname, true);
      return;
    }

    if (action === 'announcement' && account.role === 'admin') {
      addPreviewRecord('announcements', {
        message: String(data.message || '').trim(),
        createdAt: new Date().toLocaleString()
      });
      addActivityPreview('Published announcement preview');
      showToast('Announcement preview added for this session.');
      await router.open(window.location.pathname, true);
      return;
    }

    if (action === 'invitation' && account.role === 'artist') {
      addPreviewRecord('invitations', {
        ownerId: account.userId,
        email: String(data.email || '').trim().toLowerCase(),
        access: String(data.access || ''),
        status: 'Preview only'
      });
      addActivityPreview('Added team invitation preview');
      showToast('Invitation preview added. No email was sent.');
      await router.open(window.location.pathname, true);
      return;
    }

    if (action === 'profile') {
      const fullName = String(data.fullName || '').trim();
      if (!fullName) {
        showToast('Full name is required.');
        return;
      }

      const updatedProfile = await updateProfile(account.userId, {
        fullName,
        phone: String(data.phone || '').trim()
      });
      account.fullName = updatedProfile.fullName;
      account.phone = updatedProfile.phone;
      updateHeader(titleElement, titleElement.textContent, account);
      showToast('Profile saved to Supabase.');
      return;
    }

    showToast('Preview form validated only; no database record was created.');
  }
}

function validateReleaseStep(stepName) {
  const draft = getReleaseDraft();
  const fields = Object.assign({}, ...Object.values(draft));

  if (stepName === 'audio-upload') {
    const file = getReleaseFile(stepName, 'audioFile');
    if (!file) return 'Choose a WAV or FLAC audio file before continuing.';
    if (!/\.(wav|flac)$/i.test(file.name)) {
      saveReleaseFile(stepName, 'audioFile', null);
      return 'Audio must be a WAV or FLAC file.';
    }
    if (file.size > 500 * 1024 * 1024) {
      saveReleaseFile(stepName, 'audioFile', null);
      return 'Audio file exceeds the 500 MB frontend limit.';
    }
  }

  if (stepName === 'artwork-upload') {
    const file = getReleaseFile(stepName, 'artworkFile');
    if (!file) return 'Choose a JPG or PNG cover image before continuing.';
    if (!/\.(jpe?g|png)$/i.test(file.name)) {
      saveReleaseFile(stepName, 'artworkFile', null);
      return 'Cover artwork must be a JPG or PNG image.';
    }
    if (file.size > 20 * 1024 * 1024) {
      saveReleaseFile(stepName, 'artworkFile', null);
      return 'Cover artwork exceeds the 20 MB frontend limit.';
    }
  }

  if (stepName === 'track-details' && fields.trackDuration
      && !/^\d{1,2}:[0-5]\d$/.test(fields.trackDuration)) {
    return 'Track duration must use mm:ss format, for example 03:42.';
  }

  if (stepName === 'track-list') {
    const trackTitles = String(fields.trackList || '')
      .split(/\r?\n/)
      .map(title => title.trim())
      .filter(Boolean);
    if (trackTitles.length === 0) {
      return 'Add at least one track title before continuing.';
    }
  }

  if (stepName === 'isrc-upc') {
    if (fields.isrc && !/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/i.test(fields.isrc)) {
      return 'ISRC must be 12 characters (for example: INABC2600001).';
    }
    if (fields.upc && !/^\d{12,13}$/.test(fields.upc)) {
      return 'UPC/EAN must contain 12 or 13 digits.';
    }
  }

  if (stepName === 'final-review') {
    const trackTitles = String(fields.trackList || '')
      .split(/\r?\n/)
      .map(title => title.trim())
      .filter(Boolean);

    if (!fields.releaseType || !fields.title || !fields.language
        || !fields.releaseDate || !fields.primaryArtist || !fields.genre
        || trackTitles.length === 0 || !fields.trackTitle
        || !fields.trackNumber || !fields.ownership) {
      return 'Complete all required release, artist, track, and rights details first.';
    }
    if (!getReleaseFile('audio-upload', 'audioFile')
        || !getReleaseFile('artwork-upload', 'artworkFile')) {
      return 'Select both a master audio file and cover artwork before submitting.';
    }
  }

  return '';
}

function addHandlers() {
  if (handlersAdded) return;
  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleDraftChange);
  document.addEventListener('change', handleDraftChange);
  document.addEventListener('submit', event => {
    handleSubmit(event).catch(showRouteError);
  });
  handlersAdded = true;
}

export async function initializeSwarMantraApp(profile) {
  if (!['admin', 'artist', 'producer'].includes(profile?.role)) {
    throw new Error('A verified Admin, Artist, or Producer profile is required.');
  }

  account = profile;
  contentElement = document.getElementById('content');
  navigationElement = document.getElementById('primary-navigation');
  titleElement = document.getElementById('page-title');

  if (!contentElement || !navigationElement || !titleElement) {
    throw new Error('The shared dashboard layout is incomplete.');
  }

  addHandlers();

  if (!router) {
    router = createRouter({
      getRole: getAccountRole,
      renderRoute
    });
  }

  const initialPath = window.location.pathname === '/'
    ? getHomePath(account.role)
    : window.location.pathname;
  await router.open(initialPath, true);
}
