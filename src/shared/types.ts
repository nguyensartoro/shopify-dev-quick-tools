export type ToolbarPosition = { x: number; y: number };

export type Settings = {
  position: ToolbarPosition;
  minimized: boolean;
  hidden: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  position: { x: -1, y: -1 },
  minimized: false,
  hidden: false,
};

export type ShopifyContext = {
  isShopify: boolean;
  isAdmin: boolean;
  isStorefront: boolean;
  storeDomain: string | null;
  storeHandle: string | null;
  themeId: string | null;
  themeName: string | null;
  themeRole: string | null;
  previewThemeId: string | null;
  currentPath: string;
};

export type MainWorldPayload = {
  shop: string | null;
  themeId: string | null;
  themeName: string | null;
  themeRole: string | null;
};
