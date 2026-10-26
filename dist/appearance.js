// Apply the saved appearance before styles render, including in the desktop app.
(() => {
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'light';
  function apply(value) {
    preference = ['light', 'dark', 'system'].includes(value) ? value : 'light';
    const dark = preference === 'dark' || (preference === 'system' && system.matches);
    document.documentElement.dataset.appearance = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#171717' : '#f7f7f7');
    return preference;
  }
  let saved;
  try { saved = JSON.parse(localStorage.getItem('reader-settings') || '{}')?.appearance; } catch {}
  window.readerAppearance = {apply};
  apply(saved);
  system.addEventListener('change', () => apply(preference));
})();
