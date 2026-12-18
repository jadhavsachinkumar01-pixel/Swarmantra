// This module stores temporary UI previews only; it never calls Supabase.
const records = {
  artists: [],
  producers: [],
  releases: [],
  tickets: [],
  announcements: [],
  invitations: [],
  activity: []
};

function createId() {
  return crypto.randomUUID();
}

export function getPreviewRecords(collection) {
  return [...(records[collection] || [])];
}

export function addPreviewRecord(collection, record) {
  if (!records[collection]) {
    throw new Error(`Unknown preview collection: ${collection}`);
  }

  const savedRecord = { id: createId(), ...record };
  records[collection].unshift(savedRecord);
  return savedRecord;
}

export function updatePreviewRecord(collection, id, changes) {
  const record = (records[collection] || []).find(item => item.id === id);
  if (!record) return false;
  Object.assign(record, changes);
  return true;
}

export function deletePreviewRecord(collection, id) {
  if (!records[collection]) return false;
  const index = records[collection].findIndex(item => item.id === id);
  if (index < 0) return false;
  records[collection].splice(index, 1);
  return true;
}

export function getPreviewReleases(account) {
  const allReleases = getPreviewRecords('releases');
  return account.role === 'admin'
    ? allReleases
    : allReleases.filter(release => release.ownerId === account.userId);
}

export function updatePreviewRelease(id, changes) {
  const release = records.releases.find(item => item.id === id);
  if (!release) return false;
  Object.assign(release, changes);
  return true;
}

export function addReleasePreview(draft, account, files = []) {
  const fields = Object.assign({}, ...Object.values(draft));
  return addPreviewRecord('releases', {
    ownerId: account.userId,
    ownerRole: account.role,
    title: fields.title || 'Untitled release',
    artist: fields.primaryArtist || 'Artist not entered',
    type: fields.releaseType || 'Single',
    date: fields.releaseDate || '',
    status: 'Submitted',
    rejectionReason: '',
    fields,
    selectedFiles: files.map(file => file.name)
  });
}

export function addActivityPreview(label) {
  addPreviewRecord('activity', {
    label,
    createdAt: new Date().toLocaleString()
  });
}
