(() => {
  'use strict';

  const hasBrowserApi = typeof browser !== 'undefined';
  const api = hasBrowserApi ? browser : chrome;
  const selLang = document.getElementById('sel-lang');
  const selPos = document.getElementById('sel-pos');

  if (!selLang || !selPos || typeof LAG_FIX_LOCALES === 'undefined') {
    console.error('AI Studio Lag Fix: settings page is missing required elements or locale data.');
    return;
  }

  function storageGet(defaults) {
    if (hasBrowserApi) return api.storage.local.get(defaults);

    return new Promise((resolve, reject) => {
      api.storage.local.get(defaults, (result) => {
        const error = api.runtime.lastError;
        if (error) reject(new Error(error.message));
        else resolve(result);
      });
    });
  }

  function storageSet(values) {
    if (hasBrowserApi) return api.storage.local.set(values);

    return new Promise((resolve, reject) => {
      api.storage.local.set(values, () => {
        const error = api.runtime.lastError;
        if (error) reject(new Error(error.message));
        else resolve();
      });
    });
  }

  function updateLabels(langCode) {
    const data = LAG_FIX_LOCALES[langCode] || LAG_FIX_LOCALES['en-US'];
    document.documentElement.lang = langCode;
    document.body.dir = data.script === 'rtl' ? 'rtl' : 'ltr';

    document.getElementById('lbl-lang').textContent = data.langLabel;
    document.getElementById('lbl-pos').textContent = data.posLabel;
    document.getElementById('opt-br').textContent = data.posBR;
    document.getElementById('opt-bl').textContent = data.posBL;
    document.getElementById('opt-tr').textContent = data.posTR;
    document.getElementById('lbl-hint').textContent = data.shortcutHint;
    document.title = `${data.settings} — AI Studio Lag Fix`;
  }

  async function initialize() {
    for (const [code, data] of Object.entries(LAG_FIX_LOCALES)) {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = `${data.name} (${code.toUpperCase()})`;
      selLang.appendChild(option);
    }

    const preferredLanguage = resolveBrowserLocale(navigator.language);

    try {
      const settings = await storageGet({ lang: preferredLanguage, position: 'br' });
      const lang = Object.hasOwn(LAG_FIX_LOCALES, settings.lang)
        ? settings.lang
        : preferredLanguage;
      const position = ['br', 'bl', 'tr'].includes(settings.position)
        ? settings.position
        : 'br';

      selLang.value = lang;
      selPos.value = position;
      updateLabels(lang);

      // Normalize stale or invalid values in storage.
      if (settings.lang !== lang || settings.position !== position) {
        await storageSet({ lang, position });
      }
    } catch (error) {
      console.error('AI Studio Lag Fix: could not load settings:', error);
      selLang.value = preferredLanguage;
      selPos.value = 'br';
      updateLabels(preferredLanguage);
    }
  }

  selLang.addEventListener('change', async () => {
    const lang = Object.hasOwn(LAG_FIX_LOCALES, selLang.value)
      ? selLang.value
      : 'en-US';
    updateLabels(lang);

    try {
      await storageSet({ lang });
    } catch (error) {
      console.error('AI Studio Lag Fix: could not save language:', error);
    }
  });

  selPos.addEventListener('change', async () => {
    const position = ['br', 'bl', 'tr'].includes(selPos.value) ? selPos.value : 'br';

    try {
      await storageSet({ position });
    } catch (error) {
      console.error('AI Studio Lag Fix: could not save panel position:', error);
    }
  });

  initialize();
})();
