
import { supabase } from '../../supabase-config.js';
import { ensureProfile } from '../shared/services/database-service.js';
import loginPage from './login/page.js';
import signupPage from './signup/page.js';
import './auth.css';

const content = document.getElementById('content');
const appShell = document.querySelector('.app-shell');
const roleSelect = document.getElementById('role');

let currentMode = 'login';
let currentRole = 'label';
let activeUserId = null;
let dashboardModule = null;

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function showMessage(message, error = false) {
  const box = document.getElementById('auth-message');
  if (!box) return;

  box.textContent = message;
  box.style.color = error ? '#b42318' : '#17865c';
}

function showAuth() {
  activeUserId = null;
  document.body.className = 'auth-mode';

  if (appShell) appShell.style.display = 'block';

  const sidebar = document.querySelector('.sidebar');
  const topbar = document.querySelector('.topbar');
  const notice = document.querySelector('.notice');
  const footer = document.querySelector('footer');

  if (sidebar) sidebar.style.display = 'none';
  if (topbar) topbar.style.display = 'none';
  if (notice) notice.style.display = 'none';
  if (footer) footer.style.display = 'none';

  content.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-logo">♫</div>
        <h1>SwarMantra</h1>
        <p class="auth-subtitle">India Music Distribution Platform</p>

        <div class="auth-tabs">
          <button type="button" id="login-tab"
            class="${currentMode === 'login' ? 'selected' : ''}">
            Login
          </button>
          <button type="button" id="signup-tab"
            class="${currentMode === 'signup' ? 'selected' : ''}">
            Sign Up
          </button>
        </div>

        <form id="auth-form">
          <label>ACCOUNT TYPE</label>
          <select id="account-role" required>
            <option value="admin">Admin</option>
            <option value="label">Music Label</option>
            <option value="producer">Producer</option>
          </select>

          <div id="auth-fields" class="auth-fields"></div>

          <button class="auth-submit" type="submit" id="auth-submit">
            Login
          </button>
        </form>

        <p id="auth-message" class="auth-message"></p>

        <p class="auth-footnote">
          Your account is protected by Supabase Authentication.
        </p>
      </div>
    </div>
  `;

  const accountRole = document.getElementById('account-role');
  const authFields = document.getElementById('auth-fields');
  const submit = document.getElementById('auth-submit');

  accountRole.value = currentRole;

  function updateForm() {
    currentRole = accountRole.value;

    let isSignup = currentMode === 'signup';
    const isAdmin = currentRole === 'admin';

    if (isSignup && isAdmin) {
      currentMode = 'login';
      isSignup = false;
    }

    authFields.innerHTML = isSignup ? signupPage.markup : loginPage.markup;

    submit.textContent = isSignup ? 'Create Account' : 'Login';

    document.getElementById('login-tab')
      .classList.toggle('selected', !isSignup);

    document.getElementById('signup-tab')
      .classList.toggle('selected', isSignup);

    document.getElementById('signup-tab').disabled = isAdmin;

    const password = document.getElementById('password');
    if (password) {
      password.autocomplete = isSignup
        ? 'new-password'
        : 'current-password';
    }
  }

  accountRole.addEventListener('change', updateForm);

  document.getElementById('login-tab').addEventListener('click', () => {
    currentMode = 'login';
    updateForm();
  });

  document.getElementById('signup-tab').addEventListener('click', () => {
    if (currentRole === 'admin') return;
    currentMode = 'signup';
    updateForm();
  });

  updateForm();

  document.getElementById('auth-form').addEventListener('submit', async event => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const passwordValue = document.getElementById('password').value;
    const isSignup = currentMode === 'signup';
    const selectedRole = accountRole.value;

    submit.disabled = true;
    submit.textContent = 'Please wait...';
    showMessage('');

    try {
      if (isSignup) {
        if (selectedRole === 'admin') {
          throw new Error('Admin signup is not allowed.');
        }

        const fullName = document.getElementById('full-name').value.trim();
        const phone = document.getElementById('phone').value.trim();

        if (!fullName) {
          throw new Error('Please enter your full name.');
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password: passwordValue,
          options: {
            data: {
              full_name: fullName,
              phone,
              role: selectedRole
            }
          }
        });

        if (error) throw error;

        if (data.session) {
          await openUserDashboard(data.session);
        } else {
          showMessage(
            'Account created. Please confirm your email, then login.'
          );
          currentMode = 'login';
          updateForm();
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: passwordValue
        });

        if (error) throw error;

        await openUserDashboard(data.session);
      }
    } catch (error) {
      showMessage(error.message || 'Something went wrong.', true);
    } finally {
      submit.disabled = false;
      submit.textContent =
        currentMode === 'signup' ? 'Create Account' : 'Login';
    }
  });
}

async function openUserDashboard(session) {
  if (!session?.user) {
    showAuth();
    return;
  }

  const user = session.user;

  if (activeUserId === user.id) return;

  const { data: initialProfile, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, account_status, status_reason')
    .eq('id', user.id)
    .maybeSingle();

  let profile = initialProfile;

  if (error || !profile) {
    try {
      profile = await ensureProfile(user);
    } catch (profileError) {
      await supabase.auth.signOut();
      showAuth();
      showMessage(profileError.message || 'Account profile not found. Please contact support.', true);
      return;
    }
  }

  const userRole = String(profile.role || '').toLowerCase();

  if (!['admin', 'label', 'producer'].includes(userRole)) {
    await supabase.auth.signOut();
    showAuth();
    showMessage('Invalid account role.', true);
    return;
  }

  const accountStatus = String(profile.account_status || 'pending').toLowerCase();
  if (userRole !== 'admin' && accountStatus !== 'approved') {
    await supabase.auth.signOut();
    showAuth();
    const statusMessage = {
      pending: 'Your account is pending Admin approval.',
      rejected: `Your account was rejected${profile.status_reason ? `: ${profile.status_reason}` : '.'}`,
      suspended: `Your account is suspended${profile.status_reason ? `: ${profile.status_reason}` : '.'}`
    }[accountStatus] || 'Your account is not approved to access this workspace.';
    showMessage(statusMessage, true);
    return;
  }

  activeUserId = user.id;

  document.body.className = '';

  if (appShell) appShell.style.display = 'flex';

  const sidebar = document.querySelector('.sidebar');
  const topbar = document.querySelector('.topbar');
  const notice = document.querySelector('.notice');
  const footer = document.querySelector('footer');

  if (sidebar) sidebar.style.display = '';
  if (topbar) topbar.style.display = '';
  if (notice) notice.style.display = '';
  if (footer) footer.style.display = '';

  if (roleSelect) {
    roleSelect.disabled = true;
    const roleSwitch = roleSelect.closest('.role-switch');
    if (roleSwitch) roleSwitch.style.display = 'none';
  }

  const topActions = document.querySelector('.top-actions');

  if (topActions) {
    topActions.innerHTML = `
      <span class="logged-user">${escapeHTML(user.email)}</span>
      <button class="btn secondary" id="logout-button" type="button">Logout</button>
    `;
    document.getElementById('logout-button')
      .addEventListener('click', logout);
  }

  const accountName = document.querySelector('.sidebar-bottom b');
  const accountRole = document.querySelector('.sidebar-bottom small');
  if (accountName) {
    accountName.textContent = profile.full_name || user.email;
  }
  if (accountRole) {
    accountRole.textContent = {
      admin: 'Administrator',
      label: 'Music Label',
      producer: 'Producer'
    }[userRole];
  }

  try {
    if (!dashboardModule) {
      dashboardModule = await import('../app.js');
    }

    if (typeof dashboardModule.initializeSwarMantraApp !== 'function') {
      throw new Error('Dashboard module did not initialize.');
    }

    await dashboardModule.initializeSwarMantraApp({
      role: userRole,
      userId: user.id,
      email: user.email,
      fullName: profile.full_name || user.email,
      accountStatus
    });
  } catch (error) {
    dashboardModule = null;
    console.error('Dashboard loading error:', error);
    content.innerHTML = `
      <div class="card">
        <h2>Dashboard Loading Error</h2>
        <p class="muted">${escapeHTML(error.message || 'Please try again.')}</p>
      </div>
    `;
  }
}

function showMemberDashboard(user, profile, userRole) {
  document.body.className = 'member-mode';

  const sidebar = document.querySelector('.sidebar');
  const topbar = document.querySelector('.topbar');
  const notice = document.querySelector('.notice');
  const footer = document.querySelector('footer');

  if (sidebar) sidebar.style.display = 'none';
  if (topbar) topbar.style.display = 'none';
  if (notice) notice.style.display = 'none';
  if (footer) footer.style.display = 'none';

  content.innerHTML = `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-logo">♫</div>
        <h1>Welcome to SwarMantra</h1>
        <p class="auth-subtitle">
          ${userRole === 'label' ? 'Music Label Account' : 'Producer Account'}
        </p>
        <h3>${escapeHTML(profile.full_name || user.email)}</h3>
        <p class="muted">
          Your account is successfully authenticated.
          Your music workspace is being prepared.
        </p>
        <p class="auth-footnote">${escapeHTML(user.email)}</p>
        <button class="auth-submit" id="member-logout">Logout</button>
      </div>
    </div>
  `;

  document.getElementById('member-logout')
    .addEventListener('click', logout);
}

async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  showAuth();
}

async function startApp() {
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') {
      showAuth();
    }
  });

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    showAuth();
    showMessage(error.message, true);
    return;
  }

  if (data.session) {
    await openUserDashboard(data.session);
  } else {
    showAuth();
  }
}

startApp();