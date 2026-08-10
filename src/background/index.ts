chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[SDT] Shopify Dev Quick Tools installed');
  }
});

export {};
