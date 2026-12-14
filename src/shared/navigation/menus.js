// Each menu item points to one independently loaded page module.
const adminItems = [
  ['dashboard', 'Overview', 'Dashboard'],
  ['analytics', 'Analytics Overview', 'Dashboard'],
  ['users', 'User Management', 'Dashboard'],
  ['labels', 'Music Label Management', 'Catalog'],
  ['add-label', 'Add Label Preview', 'Catalog'],
  ['producers', 'Producer Management', 'Catalog'],
  ['add-producer', 'Add Producer Preview', 'Catalog'],
  ['releases', 'All Music Releases', 'Catalog'],
  ['approvals', 'Release Approval Center', 'Catalog'],
  ['pending-releases', 'Pending Releases', 'Catalog'],
  ['approved-releases', 'Approved Releases', 'Catalog'],
  ['rejected-releases', 'Rejected Releases', 'Catalog'],
  ['distribution', 'Distribution Management', 'Operations'],
  ['dsp-partners', 'DSP Partner Management', 'Operations'],
  ['royalties', 'Royalty Reports', 'Operations'],
  ['payments', 'Payments Management', 'Operations'],
  ['support', 'Support Tickets', 'Workspace'],
  ['notifications', 'Notifications', 'Workspace'],
  ['announcements', 'Announcements', 'Workspace'],
  ['activity', 'Activity Logs', 'Workspace'],
  ['profile', 'Admin Profile', 'Workspace'],
  ['settings', 'Platform Settings', 'Workspace']
];

const labelItems = [
  ['dashboard', 'Label Overview', 'Dashboard'],
  ['profile', 'Label Profile', 'Dashboard'],
  ['producers', 'My Producers', 'Dashboard'],
  ['add-producer', 'Add Producer', 'Dashboard'],
  ['producer-details', 'Producer Details', 'Dashboard'],
  ['releases', 'My Releases', 'Releases'],
  ['add-release', 'Add New Release', 'Releases'],
  ['singles', 'Singles', 'Releases'],
  ['eps', 'EPs', 'Releases'],
  ['albums', 'Albums', 'Releases'],
  ['draft-releases', 'Draft Releases', 'Releases'],
  ['submitted-releases', 'Submitted Releases', 'Releases'],
  ['approved-releases', 'Approved Releases', 'Releases'],
  ['rejected-releases', 'Rejected Releases', 'Releases'],
  ['audio-upload', 'Audio Upload', 'Release Details'],
  ['artwork-upload', 'Cover Artwork', 'Release Details'],
  ['artist-information', 'Artist Information', 'Release Details'],
  ['song-credits', 'Song Credits', 'Release Details'],
  ['lyrics', 'Lyrics', 'Release Details'],
  ['release-metadata', 'Release Metadata', 'Release Details'],
  ['isrc-upc', 'ISRC and UPC', 'Release Details'],
  ['release-date', 'Release Date', 'Release Details'],
  ['store-selection', 'Store Selection', 'Release Details'],
  ['release-status', 'Release Status Tracking', 'Release Details'],
  ['royalties', 'Royalty Reports', 'Finance & Support'],
  ['earnings', 'Earnings Overview', 'Finance & Support'],
  ['payment-history', 'Payment History', 'Finance & Support'],
  ['team', 'Team Management', 'Finance & Support'],
  ['notifications', 'Notifications', 'Finance & Support'],
  ['support', 'Support Center', 'Finance & Support'],
  ['settings', 'Label Settings', 'Finance & Support']
];

const producerItems = [
  ['dashboard', 'Producer Overview', 'Dashboard'],
  ['profile', 'Producer Profile', 'Dashboard'],
  ['my-music', 'My Music', 'Dashboard'],
  ['releases', 'My Releases', 'Dashboard'],
  ['add-release', 'Create New Release', 'Dashboard'],
  ['singles', 'Singles', 'Dashboard'],
  ['eps', 'EPs', 'Dashboard'],
  ['albums', 'Albums', 'Dashboard'],
  ['draft-releases', 'Draft Releases', 'Dashboard'],
  ['submitted-releases', 'Submitted Releases', 'Dashboard'],
  ['approved-releases', 'Approved Releases', 'Dashboard'],
  ['rejected-releases', 'Rejected Releases', 'Dashboard'],
  ['audio-upload', 'Audio Upload', 'Release Details'],
  ['artwork-upload', 'Cover Artwork', 'Release Details'],
  ['song-title-language', 'Song Title and Language', 'Release Details'],
  ['genre', 'Genre and Subgenre', 'Release Details'],
  ['collaborators', 'Artists and Collaborators', 'Release Details'],
  ['song-credits', 'Song Credits', 'Release Details'],
  ['lyrics', 'Lyrics', 'Release Details'],
  ['isrc-upc', 'ISRC and UPC', 'Release Details'],
  ['release-date', 'Release Date', 'Release Details'],
  ['store-selection', 'Store Selection', 'Release Details'],
  ['release-submission', 'Release Submission', 'Release Details'],
  ['release-status', 'Release Status Tracking', 'Release Details'],
  ['analytics', 'Streaming Analytics', 'Insights & Support'],
  ['royalties', 'Royalty Reports', 'Insights & Support'],
  ['earnings', 'Earnings', 'Insights & Support'],
  ['payment-history', 'Payment History', 'Insights & Support'],
  ['notifications', 'Notifications', 'Insights & Support'],
  ['support', 'Support Center', 'Insights & Support'],
  ['settings', 'Producer Settings', 'Insights & Support']
];

function toMenu(role, items) {
  return items.map(([slug, title, group]) => ({
    path: `/${role}/${slug}`,
    role,
    slug,
    title,
    group,
    module: `./${role}/${slug}/page.js`
  }));
}

export const menus = {
  admin: toMenu('admin', adminItems),
  label: toMenu('label', labelItems),
  producer: toMenu('producer', producerItems)
};

export const releaseSteps = [
  { slug: 'release-type', title: 'Release Type' },
  { slug: 'basic-information', title: 'Basic Information' },
  { slug: 'artist-information', title: 'Artist Information' },
  { slug: 'music-direction', title: 'Music Direction' },
  { slug: 'song-credits', title: 'Song Credits' },
  { slug: 'lyrics', title: 'Lyrics' },
  { slug: 'track-list', title: 'Track List' },
  { slug: 'track-title', title: 'Track Title' },
  { slug: 'track-details', title: 'Track Details' },
  { slug: 'audio-upload', title: 'Audio Upload' },
  { slug: 'artwork-upload', title: 'Artwork Upload' },
  { slug: 'isrc-upc', title: 'ISRC and UPC' },
  { slug: 'store-selection', title: 'Store Selection' },
  { slug: 'copyright-declaration', title: 'Copyright Declaration' },
  { slug: 'final-review', title: 'Final Review' }
].map((step, index, steps) => ({
  ...step,
  path: `/release-builder/${step.slug}`,
  role: 'creator',
  module: `./release-builder/${step.slug}/page.js`,
  previous: index > 0 ? `/release-builder/${steps[index - 1].slug}` : null,
  next: index < steps.length - 1
    ? `/release-builder/${steps[index + 1].slug}`
    : null
}));

export function getHomePath(role) {
  return menus[role]?.[0].path || '/';
}

export function getRouteByPath(path) {
  const allRoutes = [
    ...menus.admin,
    ...menus.label,
    ...menus.producer,
    ...releaseSteps
  ];
  return allRoutes.find(route => route.path === path) || null;
}

export function getMenuForRole(role) {
  return menus[role] || [];
}
