// Runs in MAIN world to access Shopify globals on storefronts.
// Writes a serialized snapshot to documentElement.dataset for the
// isolated content script to read.

type Snapshot = {
  shop: string | null;
  themeId: string | null;
  themeName: string | null;
  themeRole: string | null;
};

declare global {
  interface Window {
    Shopify?: {
      shop?: string;
      theme?: { id?: number | string; name?: string; role?: string };
    };
  }
}

(function () {
  const write = (): boolean => {
    const s = window.Shopify;
    const snapshot: Snapshot = {
      shop: s?.shop ?? null,
      themeId: s?.theme?.id != null ? String(s.theme.id) : null,
      themeName: s?.theme?.name ?? null,
      themeRole: s?.theme?.role ?? null,
    };
    document.documentElement.dataset.sdtShopify = JSON.stringify(snapshot);
    window.dispatchEvent(new CustomEvent('sdt:shopify-ready'));
    return !!snapshot.shop;
  };

  if (write()) return;

  // Storefronts populate window.Shopify during page scripts. Retry briefly.
  let attempts = 0;
  const id = window.setInterval(() => {
    attempts++;
    if (write() || attempts > 20) {
      window.clearInterval(id);
    }
  }, 250);

  window.addEventListener('load', () => write(), { once: true });
})();

export {};
