import { useEffect, useRef, useState } from 'react';
import { detectShopifyContext, watchContextChange } from './shopify-detect';
import { ShopifyContext, ToolbarPosition } from '../shared/types';
import { ADMIN_ROUTES, buildAdminUrl } from '../shared/admin-routes';
import { getSettings, onSettingsChange, setSettings } from '../shared/storage';
import { copyToClipboard } from '../utils/clipboard';
import { buildPreviewUrl } from '../utils/preview';

export function Toolbar() {
  const [ctx, setCtx] = useState<ShopifyContext>(() => detectShopifyContext());
  const [minimized, setMinimized] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [position, setPosition] = useState<ToolbarPosition | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, dx: 0, dy: 0 });

  useEffect(() => {
    let mounted = true;
    getSettings().then((s) => {
      if (!mounted) return;
      setMinimized(s.minimized);
      setHidden(s.hidden);
      setPosition(s.position.x >= 0 ? s.position : null);
      setLoaded(true);
    });

    const offSettings = onSettingsChange((s) => {
      setMinimized(s.minimized);
      setHidden(s.hidden);
      setPosition(s.position.x >= 0 ? s.position : null);
    });
    const offCtx = watchContextChange(setCtx);

    return () => {
      mounted = false;
      offSettings();
      offCtx();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 1500);
    return () => clearTimeout(id);
  }, [toast]);

  if (!loaded || !ctx.isShopify || hidden) return null;

  const showToast = (msg: string) => setToast(msg);

  const onCopy = async (label: string, text: string | null) => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    showToast(ok ? `${label} copied` : 'Copy failed');
  };

  const onOpenPreview = () => {
    if (!ctx.themeId) return;
    window.open(buildPreviewUrl(ctx.themeId), '_blank', 'noopener,noreferrer');
  };

  const onOpenAdmin = (path: string) => {
    if (!ctx.storeHandle) return;
    window.open(buildAdminUrl(ctx.storeHandle, path), '_blank', 'noopener,noreferrer');
    setAdminOpen(false);
  };

  const toggleMinimize = () => {
    const next = !minimized;
    setMinimized(next);
    void setSettings({ minimized: next });
  };

  const hide = () => {
    setHidden(true);
    void setSettings({ hidden: true });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    drag.current = { active: true, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current.active || !ref.current) return;
    const w = ref.current.offsetWidth;
    const h = ref.current.offsetHeight;
    const x = Math.max(0, Math.min(window.innerWidth - w, e.clientX - drag.current.dx));
    const y = Math.max(0, Math.min(window.innerHeight - h, e.clientY - drag.current.dy));
    setPosition({ x, y });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    if (position) void setSettings({ position });
  };

  const positionStyle: React.CSSProperties = position
    ? { left: `${position.x}px`, top: `${position.y}px` }
    : { right: '16px', bottom: '16px' };

  return (
    <div
      ref={ref}
      className="fixed flex flex-col bg-sdt-bg text-white rounded-lg shadow-2xl border border-white/10 text-sm select-none"
      style={{ ...positionStyle, minWidth: minimized ? 'auto' : '264px' }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 cursor-move border-b border-white/10 touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className="font-semibold text-sdt-accent">
          {minimized ? 'SDT' : 'Shopify Dev Tools'}
        </span>
        <div className="flex gap-0.5 ml-2">
          <IconButton onClick={toggleMinimize} title={minimized ? 'Expand' : 'Minimize'}>
            {minimized ? '▴' : '▾'}
          </IconButton>
          <IconButton onClick={hide} title="Hide (re-enable from extension popup)">
            ×
          </IconButton>
        </div>
      </div>

      {!minimized && (
        <div className="p-3 flex flex-col gap-2">
          <Row label="Theme ID" value={ctx.themeId} />
          {ctx.themeName && <Row label="Name" value={ctx.themeName} />}
          {ctx.themeRole && <Row label="Role" value={ctx.themeRole} />}
          {ctx.storeHandle && <Row label="Store" value={ctx.storeHandle} />}

          <div className="grid grid-cols-2 gap-1.5 mt-1">
            <Btn onClick={() => onCopy('Theme ID', ctx.themeId)} disabled={!ctx.themeId}>
              Copy ID
            </Btn>
            <Btn onClick={onOpenPreview} disabled={!ctx.themeId}>
              Open Preview
            </Btn>
            <Btn
              onClick={() => onCopy('Preview URL', ctx.themeId ? buildPreviewUrl(ctx.themeId) : null)}
              disabled={!ctx.themeId}
            >
              Copy URL
            </Btn>
            <Btn onClick={() => onOpenAdmin('/themes/current')} disabled={!ctx.storeHandle}>
              Edit Code
            </Btn>
          </div>

          <div className="relative">
            <Btn
              onClick={() => setAdminOpen((o) => !o)}
              disabled={!ctx.storeHandle}
              full
              align="between"
            >
              <span>Admin Navigation</span>
              <span className="text-white/60">{adminOpen ? '▾' : '▸'}</span>
            </Btn>
            {adminOpen && (
              <div className="absolute bottom-full mb-1 left-0 right-0 bg-[#0b1322] border border-white/10 rounded shadow-xl max-h-64 overflow-y-auto z-10">
                {ADMIN_ROUTES.map((r) => (
                  <button
                    key={r.path}
                    onClick={() => onOpenAdmin(r.path)}
                    className="w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 text-white"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-sdt-accent text-sdt-bg text-xs px-3 py-1.5 rounded whitespace-nowrap font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="text-white/50">{label}</span>
      <code className="text-sdt-accent truncate max-w-[180px]" title={value ?? ''}>
        {value || '—'}
      </code>
    </div>
  );
}

function Btn({
  children,
  onClick,
  disabled,
  full,
  align,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  full?: boolean;
  align?: 'between' | 'center';
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        'px-2 py-1.5 bg-white/5 hover:bg-white/10 active:bg-white/15',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        'rounded text-xs text-white transition-colors',
        full ? 'w-full' : '',
        align === 'between' ? 'flex items-center justify-between' : '',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

function IconButton({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="px-1.5 py-0.5 hover:bg-white/10 rounded text-xs text-white/80 hover:text-white"
    >
      {children}
    </button>
  );
}
