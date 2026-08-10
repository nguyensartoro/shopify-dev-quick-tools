export function buildPreviewUrl(themeId: string, sourceUrl?: string): string {
  const url = new URL(sourceUrl ?? window.location.href);
  url.searchParams.set('preview_theme_id', themeId);
  url.searchParams.set('pb', '0');
  return url.toString();
}
