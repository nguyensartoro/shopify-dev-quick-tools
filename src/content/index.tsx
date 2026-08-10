import React from 'react';
import { createRoot } from 'react-dom/client';
import { Toolbar } from './Toolbar';
import styles from './style.css?inline';

const HOST_ID = 'sdt-toolbar-root';

function inject() {
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText =
    'all: initial; position: fixed; inset: 0; z-index: 2147483647; pointer-events: none;';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = styles;
  shadow.appendChild(style);

  const mount = document.createElement('div');
  mount.style.cssText = 'pointer-events: auto;';
  shadow.appendChild(mount);

  createRoot(mount).render(
    <React.StrictMode>
      <Toolbar />
    </React.StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inject, { once: true });
} else {
  inject();
}
