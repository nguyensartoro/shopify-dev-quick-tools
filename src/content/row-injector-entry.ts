import { startThemeRowInjection } from './theme-row-injector';

console.log('[SDT] row-injector loaded in:', window.location.href);
(window as unknown as { __sdtInjectorLoaded: string }).__sdtInjectorLoaded = window.location.href;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => startThemeRowInjection(), { once: true });
} else {
  startThemeRowInjection();
}
