let closeTimer;

export function showToast(message, type = 'success') {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'app-toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }

  toast.className = `app-toast ${type}`;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 4000);
}
