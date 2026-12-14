(() => {
  'use strict';

  // Prevent duplicate injection when the extension is reloaded or another
  // copy of the script is active in the same page.
  if (document.getElementById('lf-panel')) return;

  const hasBrowserApi = typeof browser !== 'undefined';
  const api = hasBrowserApi ? browser : chrome;
  const DEFAULT_KEEP_COUNT = 3;
  const MIN_KEEP_COUNT = 1;
  const MAX_KEEP_COUNT = 50;
  const TURN_SELECTOR = 'ms-chat-turn';

  let keepCount = DEFAULT_KEEP_COUNT;
  let autoMode = false;
  let minimized = false;
  let isHiddenState = false;
  let lastUrl = location.href;
  let currentLang = 'en-US';
  let currentPosition = 'br';
  let feedbackTimer = null;
  let debounceTimer = null;
  let panel;
  let mainBtn;
  let autoBtn;
  let countVal;
  let countBox;
  let locale;

  function storageGet(keys) {
    if (hasBrowserApi) return api.storage.local.get(keys);

    return new Promise((resolve, reject) => {
      api.storage.local.get(keys, (result) => {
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

  function saveSettings(values) {
    storageSet(values).catch((error) => {
      console.error('AI Studio Lag Fix: could not save settings:', error);
    });
  }

  function readLegacyValue(key) {
    try {
      return localStorage.getItem(key);
    } catch (_error) {
      return null;
    }
  }

  function normalizeKeepCount(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return DEFAULT_KEEP_COUNT;
    return Math.min(MAX_KEEP_COUNT, Math.max(MIN_KEEP_COUNT, Math.floor(number)));
  }

  function getLocale(langCode) {
    if (typeof LAG_FIX_LOCALES === 'undefined') return null;
    return LAG_FIX_LOCALES[langCode] || LAG_FIX_LOCALES['en-US'] || null;
  }

  function formatCountLabel(template, count) {
    return String(template || '').replace('{n}', String(count));
  }

  function setTextIfChanged(element, text) {
    if (element && element.textContent !== text) {
      element.textContent = text;
    }
  }

  function applyPanelPresentation() {
    if (!panel) return;

    locale = getLocale(currentLang);
    if (!locale) return;

    panel.classList.toggle('lf-pos-br', currentPosition === 'br');
    panel.classList.toggle('lf-pos-bl', currentPosition === 'bl');
    panel.classList.toggle('lf-pos-tr', currentPosition === 'tr');
    panel.classList.toggle('lf-script-wide', locale.script === 'wide');
    panel.classList.toggle('lf-script-tall', locale.script === 'tall');
    panel.dir = locale.script === 'rtl' ? 'rtl' : 'ltr';

    setTextIfChanged(autoBtn, locale.auto);
    mainBtn.title = locale.shortcutHint;
    countBox.title = formatCountLabel(locale.lessMsgs, keepCount);
    panel.lang = currentLang;
  }

  function updateUI(hiddenCount) {
    if (!locale) return;

    if (autoMode) {
      autoBtn.classList.add('lf-active');
      setTextIfChanged(mainBtn, hiddenCount > 0
        ? `${locale.hidden}: ${hiddenCount}`
        : locale.allVisible);
      mainBtn.disabled = true;
      mainBtn.style.opacity = '0.75';
    } else {
      autoBtn.classList.remove('lf-active');
      mainBtn.disabled = false;
      mainBtn.style.opacity = '1';
      setTextIfChanged(mainBtn, isHiddenState
        ? `${locale.restore} (${hiddenCount})`
        : locale.hide);
    }
  }

  function getTurns() {
    return Array.from(document.querySelectorAll(TURN_SELECTOR));
  }

  function applyHiding() {
    const turns = getTurns();
    const hideLimit = Math.max(0, turns.length - keepCount);

    turns.forEach((turn, index) => {
      const shouldHide = index < hideLimit;
      if (turn.classList.contains('lag-fix-hidden') !== shouldHide) {
        turn.classList.toggle('lag-fix-hidden', shouldHide);
      }
    });

    isHiddenState = hideLimit > 0;
    updateUI(hideLimit);
    return hideLimit;
  }

  function restoreAll() {
    document.querySelectorAll(`${TURN_SELECTOR}.lag-fix-hidden`).forEach((turn) => {
      turn.classList.remove('lag-fix-hidden');
    });

    isHiddenState = false;
    updateUI(0);
  }

  function toggleManualHiding() {
    if (autoMode) return;

    if (isHiddenState) {
      restoreAll();
      return;
    }

    const turns = getTurns();
    if (turns.length <= keepCount) {
      setTextIfChanged(mainBtn, formatCountLabel(locale.lessMsgs, keepCount));
      if (feedbackTimer) clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => updateUI(0), 1200);
      return;
    }

    applyHiding();
  }

  function toggleAutoMode() {
    autoMode = !autoMode;
    saveSettings({ autoMode });

    if (autoMode) applyHiding();
    else restoreAll();
  }

  function changeKeepCount(delta) {
    const nextValue = Math.min(MAX_KEEP_COUNT, Math.max(MIN_KEEP_COUNT, keepCount + delta));
    if (nextValue === keepCount) return;

    keepCount = nextValue;
    countVal.textContent = String(keepCount);
    countBox.title = formatCountLabel(locale.lessMsgs, keepCount);
    saveSettings({ keepCount });

    if (autoMode || isHiddenState) applyHiding();
  }

  function toggleMinimized() {
    minimized = !minimized;
    panel.classList.toggle('lf-minimized', minimized);
    const toggleButton = document.getElementById('lf-toggle-min');
    toggleButton.setAttribute('aria-expanded', String(!minimized));
    toggleButton.title = minimized ? 'Expand panel' : 'Collapse panel';
    saveSettings({ minimized });
  }

  function buildPanel() {
    panel = document.createElement('div');
    panel.id = 'lf-panel';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'AI Studio Lag Fix controls');
    panel.innerHTML = `
      <button id="lf-toggle-min" type="button" title="Collapse panel" aria-label="Collapse or expand panel" aria-expanded="true">⚡</button>
      <button id="lf-main-btn" class="lf-hideable" type="button">Hide old</button>
      <div id="lf-count-box" class="lf-hideable">
        <button id="lf-dec" type="button" aria-label="Keep fewer messages" title="Keep fewer messages">−</button>
        <span id="lf-count-val">${keepCount}</span>
        <button id="lf-inc" type="button" aria-label="Keep more messages" title="Keep more messages">+</button>
      </div>
      <button id="lf-auto-btn" class="lf-hideable" type="button" title="Automatically hide older messages">Auto</button>
    `;

    document.body.appendChild(panel);

    mainBtn = panel.querySelector('#lf-main-btn');
    autoBtn = panel.querySelector('#lf-auto-btn');
    countVal = panel.querySelector('#lf-count-val');
    countBox = panel.querySelector('#lf-count-box');

    mainBtn.addEventListener('click', toggleManualHiding);
    autoBtn.addEventListener('click', toggleAutoMode);
    panel.querySelector('#lf-dec').addEventListener('click', () => changeKeepCount(-1));
    panel.querySelector('#lf-inc').addEventListener('click', () => changeKeepCount(1));
    panel.querySelector('#lf-toggle-min').addEventListener('click', toggleMinimized);

    if (minimized) {
      panel.classList.add('lf-minimized');
      panel.querySelector('#lf-toggle-min').setAttribute('aria-expanded', 'false');
      panel.querySelector('#lf-toggle-min').title = 'Expand panel';
    }

    applyPanelPresentation();
  }

  function handleShortcut(event) {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (String(event.key).toLowerCase() !== 'h') return;
    if (event.repeat) return;

    event.preventDefault();
    if (autoMode) {
      autoMode = false;
      saveSettings({ autoMode: false });
      restoreAll();
    }
    toggleManualHiding();
  }

  function isPanelMutation(mutation) {
    return panel && (mutation.target === panel || panel.contains(mutation.target));
  }

  function scheduleRefresh() {
    if (debounceTimer) clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        if (!autoMode) restoreAll();
      }

      if (autoMode) applyHiding();
    }, 140);
  }

  function startObserver() {
    const observer = new MutationObserver((mutations) => {
      // Ignore changes made inside our own panel so updating its labels cannot
      // retrigger the observer indefinitely.
      if (!mutations.some((mutation) => !isPanelMutation(mutation))) return;
      scheduleRefresh();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('popstate', scheduleRefresh, { passive: true });
    window.addEventListener('hashchange', scheduleRefresh, { passive: true });

    api.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') return;

      if (changes.lang) {
        const nextLang = changes.lang.newValue;
        if (getLocale(nextLang)) {
          currentLang = nextLang;
          applyPanelPresentation();
          updateUI(isHiddenState ? getTurns().filter((turn) => turn.classList.contains('lag-fix-hidden')).length : 0);
        }
      }

      if (changes.position) {
        const nextPosition = changes.position.newValue;
        currentPosition = ['br', 'bl', 'tr'].includes(nextPosition) ? nextPosition : 'br';
        applyPanelPresentation();
      }
    });
  }

  async function initialize() {
    const preferredLanguage = typeof resolveBrowserLocale === 'function'
      ? resolveBrowserLocale(navigator.language)
      : 'en-US';

    try {
      const saved = await storageGet(['keepCount', 'autoMode', 'minimized', 'lang', 'position']);
      const legacyKeepCount = readLegacyValue('lf_keep_count');
      const legacyAutoMode = readLegacyValue('lf_auto_mode');
      const legacyMinimized = readLegacyValue('lf_minimized');

      keepCount = normalizeKeepCount(saved.keepCount ?? legacyKeepCount ?? DEFAULT_KEEP_COUNT);
      autoMode = typeof saved.autoMode === 'boolean'
        ? saved.autoMode
        : legacyAutoMode === 'true';
      minimized = typeof saved.minimized === 'boolean'
        ? saved.minimized
        : legacyMinimized === 'true';
      currentLang = getLocale(saved.lang) ? saved.lang : preferredLanguage;
      currentPosition = ['br', 'bl', 'tr'].includes(saved.position) ? saved.position : 'br';

      // Move the previous version's page-local preferences into extension storage.
      if (saved.keepCount === undefined || saved.autoMode === undefined || saved.minimized === undefined) {
        saveSettings({ keepCount, autoMode, minimized });
      }
      if (saved.lang === undefined || saved.position === undefined) {
        saveSettings({ lang: currentLang, position: currentPosition });
      }
    } catch (error) {
      console.error('AI Studio Lag Fix: could not load settings:', error);
      currentLang = preferredLanguage;
    }

    buildPanel();
    if (autoMode) applyHiding();
    else updateUI(0);

    document.addEventListener('keydown', handleShortcut, true);
    startObserver();
  }

  if (document.body) {
    initialize();
  } else {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  }
})();
