export type AdminRoute = {
  label: string;
  path: string;
};

export const ADMIN_ROUTES: AdminRoute[] = [
  { label: 'Theme Editor', path: '/themes/current/editor' },
  { label: 'Edit Code', path: '/themes/current' },
  { label: 'Products', path: '/products' },
  { label: 'Collections', path: '/collections' },
  { label: 'Files', path: '/settings/files' },
  { label: 'Discounts', path: '/discounts' },
  { label: 'Markets', path: '/settings/markets' },
  { label: 'Metaobjects', path: '/content/entries' },
  { label: 'Customers', path: '/customers' },
  { label: 'Orders', path: '/orders' },
];

export function buildAdminUrl(storeHandle: string, path: string): string {
  return `https://admin.shopify.com/store/${storeHandle}${path}`;
}

export function storeHandleFromDomain(domain: string | null): string | null {
  if (!domain) return null;
  const m = domain.match(/^([^.]+)\.myshopify\.com$/);
  return m ? m[1] : null;
}
