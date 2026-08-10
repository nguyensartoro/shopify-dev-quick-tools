import { MainWorldPayload, ShopifyContext } from '../shared/types';
import { storeHandleFromDomain } from '../shared/admin-routes';

function readMainWorld(): MainWorldPayload | null {
  const raw = document.documentElement.dataset.sdtShopify;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MainWorldPayload;
  } catch {
    return null;
  }
}

function detectAdminHandle(): string | null {
  if (window.location.host !== 'admin.shopify.com') return null;
  const m = window.location.pathname.match(/^\/store\/([^/]+)/);
  return m ? m[1] : null;
}

function detectAdminThemeId(): string | null {
  const m = window.location.pathname.match(/\/themes\/(\d+)/);
  return m ? m[1] : null;
}

export function detectShopifyContext(): ShopifyContext {
  const host = window.location.host;
  const isModernAdmin = host === 'admin.shopify.com';
  const isLegacyAdmin =
    /\.myshopify\.com$/.test(host) && window.location.pathname.startsWith('/admin');
  const isAdmin = isModernAdmin || isLegacyAdmin;
  const isStorefront = !isAdmin && (host.endsWith('.myshopify.com') || !!readMainWorld()?.shop);
  const isShopify = isAdmin || isStorefront;

  const url = new URL(window.location.href);
  const previewThemeId = url.searchParams.get('preview_theme_id');

  const mw = readMainWorld();
  const adminThemeId = detectAdminThemeId();
  const themeId = mw?.themeId ?? previewThemeId ?? adminThemeId;

  const storefrontDomain = mw?.shop ?? (host.endsWith('.myshopify.com') ? host : null);
  const adminHandle = detectAdminHandle();
  const storeHandle = adminHandle ?? storeHandleFromDomain(storefrontDomain);
  const storeDomain = storefrontDomain ?? (storeHandle ? `${storeHandle}.myshopify.com` : null);

  return {
    isShopify,
    isAdmin,
    isStorefront,
    storeDomain,
    storeHandle,
    themeId,
    themeName: mw?.themeName ?? null,
    themeRole: mw?.themeRole ?? null,
    previewThemeId,
    currentPath: window.location.pathname,
  };
}

export function watchContextChange(cb: (ctx: ShopifyContext) => void): () => void {
  let lastUrl = window.location.href;
  let lastSnapshot = document.documentElement.dataset.sdtShopify ?? '';

  const tick = () => {
    const urlChanged = window.location.href !== lastUrl;
    const snapshotChanged = (document.documentElement.dataset.sdtShopify ?? '') !== lastSnapshot;
    if (urlChanged || snapshotChanged) {
      lastUrl = window.location.href;
      lastSnapshot = document.documentElement.dataset.sdtShopify ?? '';
      cb(detectShopifyContext());
    }
  };

  const interval = window.setInterval(tick, 500);
  const onPop = () => tick();
  const onReady = () => cb(detectShopifyContext());

  window.addEventListener('popstate', onPop);
  window.addEventListener('sdt:shopify-ready', onReady);

  return () => {
    window.clearInterval(interval);
    window.removeEventListener('popstate', onPop);
    window.removeEventListener('sdt:shopify-ready', onReady);
  };
}
