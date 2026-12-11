(() => {
  // Prevent duplicate injection (e.g., if both extension and userscript are active)
  if (document.getElementById('lf-panel')) return;

  let keepCount = Math.max(1, Number(localStorage.getItem('lf_keep_count')) || 3);
  let autoMode = localStorage.getItem('lf_auto_mode') === 'true';
  let minimized = localStorage.getItem('lf_minimized') === 'true';
  let isHiddenState = false;
  let lastUrl = location.href;

  // Build floating UI panel
  const panel = document.createElement('div');
  panel.id = 'lf-panel';
  if (minimized) panel.classList.add('lf-minimized');

  panel.innerHTML = `
    <button id="lf-toggle-min" title="Collapse / Expand">⚡</button>
    <button id="lf-main-btn" class="lf-hideable">Hide old</button>
    <div id="lf-count-box" class="lf-hideable" title="Number of recent messages to keep visible">
      <button id="lf-dec" aria-label="Decrease">-</button>
      <span id="lf-count-val">${keepCount}</span>
      <button id="lf-inc" aria-label="Increase">+</button>
    </div>
    <button id="lf-auto-btn" class="lf-hideable" title="Automatically hide older messages">Auto</button>
  `;

  document.body.appendChild(panel);

  const mainBtn = document.getElementById('lf-main-btn');
  const autoBtn = document.getElementById('lf-auto-btn');
  const countVal = document.getElementById('lf-count-val');

  function updateUI(hiddenCount) {
    if (autoMode) {
      autoBtn.classList.add('lf-active');
      mainBtn.textContent = hiddenCount > 0 ? `Hidden: ${hiddenCount}` : 'All visible';
      mainBtn.disabled = true;
      mainBtn.style.opacity = '0.75';
    } else {
      autoBtn.classList.remove('lf-active');
      mainBtn.disabled = false;
      mainBtn.style.opacity = '1';
      mainBtn.textContent = isHiddenState ? `Restore (${hiddenCount})` : 'Hide old';
    }
  }

  function applyHiding() {
    const turns = Array.from(document.querySelectorAll('ms-chat-turn'));
    const hideLimit = Math.max(0, turns.length - keepCount);

    turns.forEach((turn, idx) => {
      if (idx < hideLimit) {
        turn.classList.add('lag-fix-hidden');
      } else {
        turn.classList.remove('lag-fix-hidden');
      }
    });

    isHiddenState = hideLimit > 0;
    updateUI(hideLimit);
  }

  function restoreAll() {
    document.querySelectorAll('.lag-fix-hidden').forEach((el) => {
      el.classList.remove('lag-fix-hidden');
    });
    isHiddenState = false;
    updateUI(0);
  }

  // Manual hide / restore toggle
  mainBtn.addEventListener('click', () => {
    if (autoMode) return;
    if (!isHiddenState) {
      const turns = document.querySelectorAll('ms-chat-turn');
      if (turns.length <= keepCount) {
        mainBtn.textContent = `≤ ${keepCount} msgs`;
        setTimeout(() => updateUI(0), 1200);
        return;
      }
      applyHiding();
    } else {
      restoreAll();
    }
  });

  // Auto-hide mode toggle
  autoBtn.addEventListener('click', () => {
    autoMode = !autoMode;
    localStorage.setItem('lf_auto_mode', autoMode);
    if (autoMode) {
      applyHiding();
    } else {
      restoreAll();
    }
  });

  // Decrease kept turns count
  document.getElementById('lf-dec').addEventListener('click', () => {
    if (keepCount > 1) {
      keepCount--;
      localStorage.setItem('lf_keep_count', keepCount);
      countVal.textContent = keepCount;
      if (autoMode || isHiddenState) applyHiding();
    }
  });

  // Increase kept turns count
  document.getElementById('lf-inc').addEventListener('click', () => {
    if (keepCount < 50) {
      keepCount++;
      localStorage.setItem('lf_keep_count', keepCount);
      countVal.textContent = keepCount;
      if (autoMode || isHiddenState) applyHiding();
    }
  });

  // Minimize panel to a single icon
  document.getElementById('lf-toggle-min').addEventListener('click', () => {
    minimized = !minimized;
    localStorage.setItem('lf_minimized', minimized);
    panel.classList.toggle('lf-minimized', minimized);
  });

  // Watch for new chat turns and SPA route changes
  let debounceTimer;
  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        if (!autoMode) restoreAll();
      }
      if (autoMode) {
        applyHiding();
      }
    }, 150);
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Initial pass if auto-mode was saved
  if (autoMode) {
    applyHiding();
  } else {
    updateUI(0);
  }
})();