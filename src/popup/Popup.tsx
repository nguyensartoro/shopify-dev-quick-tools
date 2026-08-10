import { useEffect, useState } from 'react';
import { getSettings, setSettings } from '../shared/storage';
import { DEFAULT_SETTINGS } from '../shared/types';

export function Popup() {
  const [hidden, setHidden] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSettings().then((s) => {
      setHidden(s.hidden);
      setMinimized(s.minimized);
      setLoaded(true);
    });
  }, []);

  const reloadActiveTab = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const id = tabs[0]?.id;
      if (id) chrome.tabs.reload(id);
    });
  };

  const toggleHidden = async () => {
    const next = !hidden;
    setHidden(next);
    await setSettings({ hidden: next });
  };

  const toggleMinimized = async () => {
    const next = !minimized;
    setMinimized(next);
    await setSettings({ minimized: next });
  };

  const resetPosition = async () => {
    await setSettings({ position: DEFAULT_SETTINGS.position });
  };

  if (!loaded) return <div className="w-72 h-32 bg-sdt-bg" />;

  return (
    <div className="w-72 bg-sdt-bg text-white p-4 text-sm">
      <h1 className="text-base font-semibold text-sdt-accent mb-3">Shopify Dev Tools</h1>

      <div className="space-y-1.5">
        <Toggle label="Toolbar visible" value={!hidden} onToggle={toggleHidden} />
        <Toggle label="Minimized" value={minimized} onToggle={toggleMinimized} disabled={hidden} />
        <Action onClick={resetPosition}>Reset toolbar position</Action>
        <Action onClick={reloadActiveTab}>Reload current tab</Action>
      </div>

      <p className="mt-4 text-xs text-white/40 leading-relaxed">
        Open a Shopify storefront or admin page to use the toolbar.
      </p>
    </div>
  );
}

function Toggle({
  label,
  value,
  onToggle,
  disabled,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed rounded text-left flex items-center justify-between"
    >
      <span>{label}</span>
      <span className={value ? 'text-sdt-accent' : 'text-white/40'}>
        {value ? 'On' : 'Off'}
      </span>
    </button>
  );
}

function Action({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 rounded text-left"
    >
      {children}
    </button>
  );
}
