// Release form values stay in memory only. Never put audio files or private data in localStorage.
const steps = {};
const localFiles = {};

export function saveReleaseStep(stepName, values) {
  steps[stepName] = {
    ...steps[stepName],
    ...values
  };
}

export function getReleaseStep(stepName) {
  return { ...(steps[stepName] || {}) };
}

export function getReleaseDraft() {
  return Object.fromEntries(
    Object.entries(steps).map(([stepName, values]) => [
      stepName,
      { ...values }
    ])
  );
}

export function saveReleaseFile(stepName, fieldName, file) {
  const key = `${stepName}:${fieldName}`;
  if (file) {
    localFiles[key] = file;
  } else {
    delete localFiles[key];
  }
}

export function getReleaseFile(stepName, fieldName) {
  return localFiles[`${stepName}:${fieldName}`] || null;
}

export function getReleaseFileNames() {
  return Object.entries(localFiles).map(([key, file]) => ({
    field: key.split(':').pop(),
    name: file.name
  }));
}

export function clearReleaseDraft() {
  Object.keys(steps).forEach(stepName => delete steps[stepName]);
  Object.keys(localFiles).forEach(fileKey => delete localFiles[fileKey]);
}
