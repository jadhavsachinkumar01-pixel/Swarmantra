import { getHomePath, getRouteByPath } from '../navigation/menus.js';

// Keep URL changes and page rendering in one small place.
export function createRouter({ getRole, renderRoute }) {
  let renderId = 0;

  async function open(path, replace = false) {
    const role = getRole();
    const route = getRouteByPath(path);
    const creatorAllowed = route?.role === 'creator'
      && ['artist', 'producer'].includes(role);
    const roleAllowed = route?.role === role;

    if (!route || (!creatorAllowed && !roleAllowed)) {
      path = getHomePath(role);
      if (replace) {
        window.history.replaceState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }
    } else if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }
    }

    const currentRoute = getRouteByPath(path);
    const currentRenderId = ++renderId;
    await renderRoute(currentRoute, currentRenderId, () => renderId);
  }

  function onPopState() {
    open(window.location.pathname, true);
  }

  window.addEventListener('popstate', onPopState);

  return {
    open,
    stop() {
      window.removeEventListener('popstate', onPopState);
    }
  };
}
