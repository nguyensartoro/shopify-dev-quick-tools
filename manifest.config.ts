import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json';

export default defineManifest({
  manifest_version: 3,
  name: 'Shopify Dev Quick Tools',
  version: pkg.version,
  description: pkg.description,
  action: {
    default_popup: 'src/popup/index.html',
    default_title: 'Shopify Dev Tools',
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  content_scripts: [
    {
      matches: ['https://*.myshopify.com/*', 'https://admin.shopify.com/*'],
      js: ['src/content/main-world.ts'],
      world: 'MAIN',
      run_at: 'document_idle',
    },
    {
      matches: ['https://*.myshopify.com/*', 'https://admin.shopify.com/*'],
      js: ['src/content/index.tsx'],
      run_at: 'document_idle',
    },
    {
      matches: [
        'https://admin.shopify.com/*',
        'https://*.myshopify.com/*',
        'https://*.shopifyapps.com/*',
      ],
      js: ['src/content/row-injector-entry.ts'],
      run_at: 'document_idle',
      all_frames: true,
    },
  ],
  permissions: ['storage', 'tabs', 'activeTab', 'scripting'],
  host_permissions: [
    'https://*.myshopify.com/*',
    'https://admin.shopify.com/*',
    'https://*.shopifyapps.com/*',
  ],
});
