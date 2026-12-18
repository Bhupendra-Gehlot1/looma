import { currentUser, refreshSession } from '@/services/auth';

import { buildDecapConfig } from './config';
import './theme.css';

/**
 * Decap CMS, the page editor. It runs on a page of its own (`/decap/`) that the
 * Looma shell shows in a frame, because Decap brings its own global styles and
 * React tree. Decap never talks to GitHub: its "proxy" backend posts to
 * looma-service (`/admin/decap`), which holds the GitHub App credentials, opens the pull
 * request and merges it once its checks pass.
 *
 * Decap itself is loaded as a script from decap/index.html (a pinned version from a CDN)
 * rather than bundled: the bundle is large enough that building it inside the small stage
 * container ran out of memory.
 */
declare global {
  interface Window {
    CMS?: { init: (options: { config: unknown }) => void };
  }
}

/**
 * Decap's proxy backend posts with a bare fetch: no cookies. looma-service is on a sibling
 * host, so without this the session cookies would never be sent. Calls to the Management API
 * are repeated with credentials, and once with a fresh session if the short-lived cookie ran out.
 */
const API = (import.meta.env.VITE_API_GATEWAY_HOST ?? '').replace(/\/+$/, '');
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (!API || !url.startsWith(`${API}/admin/`)) return realFetch(input, init);
  const send = () => realFetch(input, { ...init, credentials: 'include' });
  const res = await send();
  if (res.status === 401 && (await refreshSession())) return send();
  return res;
};

/**
 * Decap's own "Login" screen checks nothing for the proxy backend: it only stores which
 * backend is in use. The person already signed in on the Looma page that frames this one,
 * so store that choice up front and Decap goes straight to its content list.
 */
try {
  if (!localStorage.getItem('decap-cms-user')) {
    localStorage.setItem('decap-cms-user', JSON.stringify({ backendName: 'proxy' }));
  }
} catch {
  // Storage blocked: Decap shows its Login button, which still works.
}

/**
 * Signing out belongs to Looma (the left bar), not to Decap: Decap's account menu holds only its
 * own Log out, which would clear Decap's stored choice and show its Login screen. Hide the menu.
 */
const hideAccountMenu = document.createElement('style');
// Also the "/" link to the site, which has nowhere useful to go.
hideAccountMenu.textContent =
  '[aria-label="Account options dropdown"],[class*="AppHeaderSiteLink"]{display:none!important}';
document.head.appendChild(hideAccountMenu);

if (!window.CMS) throw new Error('The page editor could not load. Reload the page.');
const cms = window.CMS;

// The collections depend on who is signed in (their own folder, plus guest pages for admins).
currentUser().then(
  (me) => {
    if (!me) {
      window.location.replace(`/login?next=${encodeURIComponent('/pages')}`);
      return;
    }
    cms.init({ config: buildDecapConfig(me) });
  },
  () => {
    document.body.textContent = 'The page editor could not reach Looma. Reload the page.';
  },
);
