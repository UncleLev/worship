// Shared by the store and by the script the root layout injects. The script runs
// before React so an install prompt fired early is not lost.

export const CHANGE_EVENT = 'install:change';
export const PROMPT_GLOBAL = '__installPrompt';

export const CAPTURE_SCRIPT = `(function () {
  function keep(event) {
    window.${PROMPT_GLOBAL} = event;
    window.dispatchEvent(new Event('${CHANGE_EVENT}'));
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    keep(e);
  });
  window.addEventListener('appinstalled', function () {
    keep(null);
  });
})();`;
