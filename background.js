/* Open the extension settings when its toolbar button is clicked. */
const api = typeof browser !== 'undefined' ? browser : chrome;

api.action.onClicked.addListener(() => {
  const result = api.runtime.openOptionsPage();
  // Firefox and modern Chromium return a Promise; older callback-style
  // implementations may return undefined.
  if (result && typeof result.catch === 'function') {
    result.catch((error) => console.error('Could not open AI Studio Lag Fix settings:', error));
  }
});

api.runtime.onMessage.addListener((message) => {
  if (message?.type === 'OPEN_OPTIONS') {
    const result = api.runtime.openOptionsPage();
    if (result && typeof result.catch === 'function') {
      result.catch((error) => console.error('Could not open AI Studio Lag Fix settings:', error));
    }
  }
});
