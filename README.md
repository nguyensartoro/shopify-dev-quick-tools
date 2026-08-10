# Shopify Dev Quick Tools

Chrome extension with quick developer utilities for Shopify storefronts and admin.

## Stack

- Vite + React + TypeScript
- CRXJS Vite plugin (Manifest V3)
- TailwindCSS (Shadow DOM isolation for the toolbar)
- pnpm

## Features (MVP)

- Floating dev toolbar (draggable, minimizable, persists position)
- Theme ID detection (storefront + preview URL)
- Preview URL generator (open + copy)
- Quick admin navigation (Theme Editor, Edit Code, Products, etc.)

Product search is intentionally out of scope for v0.1.

## Develop

```bash
pnpm install
pnpm dev
```

Then in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** → select the `dist/` folder
4. Visit any `*.myshopify.com` storefront or `admin.shopify.com` page

`pnpm dev` builds to `dist/` with HMR. Re-load the extension in `chrome://extensions` after changing the manifest or content script entry.

## Build

```bash
pnpm build
```

Outputs a production extension to `dist/`.

## Structure

```
src/
  background/      service worker
  content/         content scripts (isolated + MAIN world detector) + Toolbar
  popup/           toolbar action popup
  shared/          types, storage, admin routes
  utils/           clipboard, preview URL builder
manifest.config.ts CRXJS manifest definition
```

## Notes

- The toolbar mounts into a Shadow DOM so storefront CSS cannot affect it.
- `window.Shopify` is read from MAIN world via a separate content script; the snapshot is passed to the isolated content script via `documentElement.dataset.sdtShopify`.
- Settings (toolbar position, minimized, hidden) are stored in `chrome.storage.local`.
