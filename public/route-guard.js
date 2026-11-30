/**
 * Client-side fallback routing for unhandled paths.
 * Redirects any path not matching the known route structure to /404.html.
 * Runs synchronously in <head> before first paint — do NOT add type="module".
 */
(function () {
  var path = window.location.pathname;
  if (path !== '/' && path !== '/index.html' && !path.startsWith('/assets/') && !path.startsWith('/src/')) {
    window.location.replace('/404.html');
  }
})();
