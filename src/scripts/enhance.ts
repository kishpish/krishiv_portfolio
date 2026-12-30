// Everything here is wired to `astro:page-load`. With <ClientRouter /> in the
// layout a module script runs once per session, not once per page, and that
// event fires on the first load as well as after each client-side navigation.
import { initAllLandscapes } from './landscape';
import { initSoundboard } from './soundboard';
import { initTheme } from './theme';

function boot(): void {
  // First: the attribute is already set by the inline script in the head, but
  // the button's label and the theme-color meta are this module's job, and the
  // hero canvas reads its colours out of the resolved palette.
  initTheme();
  initAllLandscapes();
  initSoundboard();
}

document.addEventListener('astro:page-load', boot);

// If the router is not present for any reason, nothing would ever call boot,
// so run it directly too. Both paths are idempotent.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
