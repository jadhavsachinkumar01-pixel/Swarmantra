import { supabase } from '../../../supabase-config.js';

function normalizeError(error, fallback) {
  return new Error(error?.message || fallback);
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, account_status, status_reason, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw normalizeError(error, 'Profile could not be loaded.');
  return data;
}

export async function updateProfile(userId, values) {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: values.fullName,
      phone: values.phone,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId)
    .select('full_name, phone')
    .single();

  if (error) throw normalizeError(error, 'Profile could not be updated.');
  return {
    fullName: data.full_name,
    phone: data.phone
  };
}

export async function ensureProfile(user) {
  let profile = await getProfile(user.id);
  if (profile) return profile;

  const metadata = user.user_metadata || {};
  const requestedRole = ['artist', 'producer'].includes(metadata.role)
    ? metadata.role
    : 'producer';

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      full_name: metadata.full_name || user.email?.split('@')[0] || 'SwarMantra User',
      email: user.email || '',
      phone: metadata.phone || '',
      role: requestedRole,
      account_status: 'pending'
    })
    .select('id, full_name, email, phone, role, account_status, status_reason, created_at, updated_at')
    .single();

  if (error) throw normalizeError(error, 'Profile could not be created.');
  return data;
}

export async function getAdminDashboard() {
  const [profiles, artists, producers, releases, pendingApprovals, notifications] =
    await Promise.all([
      supabase.from('profiles').select('id, role, account_status, created_at'),
      supabase.from('artists').select('id'),
      supabase.from('producers').select('id'),
      supabase.from('releases').select('id, status'),
      supabase.from('approval_requests').select('id').eq('status', 'pending'),
      supabase.from('notifications').select('id').eq('is_read', false)
    ]);

  for (const result of [profiles, artists, producers, releases, pendingApprovals, notifications]) {
    if (result.error) throw normalizeError(result.error, 'Dashboard data could not be loaded.');
  }

  return {
    users: profiles.data || [],
    artists: artists.data || [],
    producers: producers.data || [],
    releases: releases.data || [],
    pendingApprovals: pendingApprovals.data || [],
    unreadNotifications: notifications.data || []
  };
}

export async function getProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, role, account_status, status_reason, approved_at, rejected_at, suspended_at, created_at')
    .order('created_at', { ascending: false });
  if (error) throw normalizeError(error, 'Registered users could not be loaded.');
  return data || [];
}

export async function setAccountStatus(userId, status, reason = '') {
  const { error } = await supabase.rpc('admin_set_account_status', {
    p_user_id: userId,
    p_status: status,
    p_reason: reason
  });
  if (error) throw normalizeError(error, 'Account status could not be updated.');
}

export async function getArtists() {
  const { data, error } = await supabase
    .from('artists')
    .select('id, name, email, phone, status, owner_id, profile_id, created_at')
    .order('created_at', { ascending: false });
  if (error) throw normalizeError(error, 'Artists could not be loaded.');
  return data || [];
}

export async function createArtist(values) {
  const { data, error } = await supabase
    .from('artists')
    .insert({
      name: values.name,
      email: values.email,
      phone: values.phone,
      status: 'pending'
    })
    .select('id')
    .single();
  if (error) throw normalizeError(error, 'Artist could not be created.');
  return data;
}

export async function deleteArtist(id) {
  const { error } = await supabase
    .from('artists')
    .delete()
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw normalizeError(error, 'Artist could not be deleted.');
}

export async function getProducers(account) {
  let query = supabase
    .from('producers')
    .select('id, name, email, notes, status, owner_id, profile_id, artist_id, created_at')
    .order('created_at', { ascending: false });
  if (account.role !== 'admin') {
    query = query.eq('owner_id', account.userId);
  }
  const { data, error } = await query;
  if (error) throw normalizeError(error, 'Producers could not be loaded.');
  return data || [];
}

export async function createProducer(account, values) {
  const { data, error } = await supabase
    .from('producers')
    .insert({
      name: values.name,
      email: values.email,
      notes: values.notes,
      owner_id: account.userId,
      profile_id: account.userId,
      status: 'pending'
    })
    .select('id')
    .single();
  if (error) throw normalizeError(error, 'Producer could not be created.');
  return data;
}

export async function deleteProducer(id) {
  const { error } = await supabase
    .from('producers')
    .delete()
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw normalizeError(error, 'Producer could not be deleted.');
}

export async function getReleases(account) {
  let query = supabase
    .from('releases')
    .select('id, owner_id, artist_id, producer_id, title, artist_name, release_type, language, genre, description, release_date, isrc, upc, status, rejection_reason, correction_notes, submitted_at, reviewed_at, copyright_declared, ownership_declared, created_at, updated_at')
    .order('created_at', { ascending: false });
  if (account.role !== 'admin') {
    query = query.eq('owner_id', account.userId);
  }
  const { data, error } = await query;
  if (error) throw normalizeError(error, 'Releases could not be loaded.');
  return data || [];
}

export async function createRelease(account, draft) {
  const fields = Object.assign({}, ...Object.values(draft || {}));
  const trackTitles = String(fields.trackList || '')
    .split(/\r?\n/)
    .map(value => value.trim())
    .filter(Boolean);

  const payload = {
    owner_id: account.userId,
    title: fields.title || fields.releaseTitle || 'Untitled release',
    artist_name: fields.primaryArtist || fields.artistName || '',
    release_type: fields.releaseType || 'Single',
    language: fields.language || '',
    genre: fields.genre || '',
    description: fields.description || '',
    release_date: fields.releaseDate || null,
    isrc: fields.isrc || null,
    upc: fields.upc || null,
    copyright_declared: fields.ownership === 'yes' || fields.copyright === 'accepted',
    ownership_declared: fields.ownership === 'yes',
    status: 'draft'
  };

  const { data: release, error } = await supabase
    .from('releases')
    .insert(payload)
    .select('id')
    .single();
  if (error) throw normalizeError(error, 'Release could not be saved.');

  if (trackTitles.length) {
    const tracks = trackTitles.map((title, index) => ({
      release_id: release.id,
      track_number: index + 1,
      track_title: title
    }));
    const { error: tracksError } = await supabase
      .from('release_tracks')
      .insert(tracks);
    if (tracksError) throw normalizeError(tracksError, 'Release tracks could not be saved.');
  }

  return release;
}

export async function submitRelease(releaseId) {
  const { data, error } = await supabase
    .from('releases')
    .update({
      status: 'submitted',
      submitted_at: new Date().toISOString(),
      rejection_reason: null,
      correction_notes: null,
      updated_at: new Date().toISOString()
    })
    .eq('id', releaseId)
    .in('status', ['draft', 'corrections_required'])
    .select('id')
    .single();
  if (error) throw normalizeError(error, 'Release could not be submitted.');

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw normalizeError(userError, 'Signed-in user could not be verified.');
  if (!userData.user) throw new Error('You must be signed in to submit a release.');

  const { error: approvalError } = await supabase
    .from('approval_requests')
    .insert({
      request_type: 'release',
      subject_id: releaseId,
      requested_by: userData.user.id,
      status: 'pending',
      submitted_at: new Date().toISOString()
    });
  if (approvalError) {
    throw normalizeError(approvalError, 'Release approval request could not be saved.');
  }

  return data;
}

export async function updateRelease(releaseId, values) {
  const { error } = await supabase
    .from('releases')
    .update({
      title: values.title,
      artist_name: values.artist_name,
      release_type: values.release_type,
      language: values.language,
      genre: values.genre,
      description: values.description,
      release_date: values.release_date || null,
      isrc: values.isrc || null,
      upc: values.upc || null,
      updated_at: new Date().toISOString()
    })
    .eq('id', releaseId);
  if (error) throw normalizeError(error, 'Release could not be updated.');
}

export async function reviewRelease(releaseId, status, reason = '') {
  const { error } = await supabase.rpc('admin_review_release', {
    p_release_id: releaseId,
    p_status: status,
    p_reason: reason
  });
  if (error) throw normalizeError(error, 'Release could not be reviewed.');
}

export async function getNotifications(account) {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, type, title, message, related_type, related_id, is_read, created_at')
    .eq('recipient_id', account.userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw normalizeError(error, 'Notifications could not be loaded.');
  return data || [];
}

export async function markNotificationRead(notificationId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  if (error) throw normalizeError(error, 'Notification could not be updated.');
}

export async function markAllNotificationsRead(account) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', account.userId)
    .eq('is_read', false);
  if (error) throw normalizeError(error, 'Notifications could not be updated.');
}

export async function getActivityLogs() {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('id, actor_id, action, entity_type, entity_id, metadata, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw normalizeError(error, 'Activity logs could not be loaded.');
  return data || [];
}
