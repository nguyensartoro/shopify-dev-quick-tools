import { copyToClipboard } from '../utils/clipboard';

const ROW_MARKER = 'data-sdt-row';
const BTN_MARKER = 'data-sdt-btn';

function getStoreHandle(): string | null {
  const m = window.location.pathname.match(/^\/store\/([^/]+)/);
  return m ? m[1] : null;
}

function handleFromHref(href: string): string | null {
  const m = href.match(/admin\.shopify\.com\/store\/([^/]+)/);
  return m ? m[1] : null;
}

function buildStorefrontPreviewUrl(handle: string, themeId: string): string {
  return `https://${handle}.myshopify.com/?preview_theme_id=${themeId}&pb=0`;
}

function querySelectorAllDeep(selector: string): Element[] {
  const results: Element[] = [];
  const walk = (root: Document | ShadowRoot) => {
    results.push(...Array.from(root.querySelectorAll(selector)));
    root.querySelectorAll('*').forEach((el) => {
      const sr = (el as Element & { shadowRoot: ShadowRoot | null }).shadowRoot;
      if (sr) walk(sr);
    });
  };
  walk(document);
  return results;
}

function findThemeLinks(): { link: HTMLAnchorElement; themeId: string }[] {
  const links = querySelectorAllDeep(
    'a.Polaris-Button[href*="/themes/"]'
  ) as HTMLAnchorElement[];
  const out: { link: HTMLAnchorElement; themeId: string }[] = [];
  const seenAnchors = new WeakSet<HTMLAnchorElement>();
  links.forEach((link) => {
    if (seenAnchors.has(link)) return;
    const href = link.getAttribute('href') ?? '';
    const m = href.match(/\/themes\/(\d+)(?:\/editor)?(?:[/?#]|$)/);
    if (!m) return;
    seenAnchors.add(link);
    out.push({ link, themeId: m[1] });
  });
  return out;
}

function findActionContainer(link: HTMLElement): HTMLElement | null {
  let el: HTMLElement | null = link;
  for (let i = 0; i < 10 && el; i++) {
    if (el.classList?.contains('Polaris-ButtonGroup')) return el;
    el = el.parentElement;
  }
  el = link;
  for (let i = 0; i < 6 && el; i++) {
    const parent: HTMLElement | null = el.parentElement;
    if (!parent) return null;
    const actions = parent.querySelectorAll('button, a[href]');
    if (actions.length >= 2) return parent;
    el = parent;
  }
  return null;
}

function makeButton(label: string, title: string, onClick: (btn: HTMLButtonElement) => void): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.title = title;
  btn.className =
    'Polaris-Button Polaris-Button--pressable Polaris-Button--variantSecondary Polaris-Button--sizeMedium Polaris-Button--textAlignCenter';
  btn.setAttribute(BTN_MARKER, '1');

  const text = document.createElement('span');
  text.className = 'Polaris-Text--root Polaris-Text--bodySm Polaris-Text--medium';
  text.textContent = label;
  btn.appendChild(text);

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    onClick(btn);
  });
  return btn;
}

function flash(btn: HTMLButtonElement, msg: string) {
  const text = btn.querySelector('span');
  if (!text) return;
  const original = text.textContent;
  text.textContent = msg;
  setTimeout(() => {
    if (text.isConnected) text.textContent = original;
  }, 1200);
}

function injectForLink(link: HTMLAnchorElement, themeId: string, handle: string | null) {
  if (link.hasAttribute(ROW_MARKER)) return;
  link.setAttribute(ROW_MARKER, themeId);

  const container = findActionContainer(link);
  if (!container) return;
  if (container.querySelector(`[${BTN_MARKER}][data-sdt-theme="${themeId}"]`)) return;

  const wrapItem = (btn: HTMLButtonElement) => {
    const item = document.createElement('div');
    item.className = 'Polaris-ButtonGroup__Item';
    item.setAttribute(BTN_MARKER, 'item');
    item.setAttribute('data-sdt-theme', themeId);
    item.appendChild(btn);
    return item;
  };

  const items: HTMLElement[] = [];

  items.push(
    wrapItem(
      makeButton('Copy ID', `Copy theme ID ${themeId}`, async (btn) => {
        const ok = await copyToClipboard(themeId);
        flash(btn, ok ? 'Copied' : 'Failed');
      })
    )
  );

  if (handle) {
    const url = buildStorefrontPreviewUrl(handle, themeId);
    const urlNoCache = `${url}&skipCache`;
    items.push(
      wrapItem(
        makeButton('Copy URL', 'Copy preview URL', async (btn) => {
          const ok = await copyToClipboard(url);
          flash(btn, ok ? 'Copied' : 'Failed');
        })
      )
    );
    items.push(
      wrapItem(
        makeButton('Url No Cache', 'Copy preview URL with skipCache', async (btn) => {
          const ok = await copyToClipboard(urlNoCache);
          flash(btn, ok ? 'Copied' : 'Failed');
        })
      )
    );
  }

  const anchor = container.firstChild;
  for (const item of items) container.insertBefore(item, anchor);
}

let scheduled = false;
function scan() {
  const topHandle = getStoreHandle();
  for (const { link, themeId } of findThemeLinks()) {
    const handle = topHandle ?? handleFromHref(link.href);
    injectForLink(link, themeId, handle);
  }
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    scan();
  });
}

let observer: MutationObserver | null = null;

export function startThemeRowInjection() {
  if (observer) return;

  scan();
  observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true });

  let lastUrl = window.location.href;
  window.setInterval(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      schedule();
    }
  }, 500);
}
