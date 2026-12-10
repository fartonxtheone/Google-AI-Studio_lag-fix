(() => {
  const KEEP_COUNT = 3;

  if (document.getElementById('lag-fixer-btn')) return;

  const btn = document.createElement('button');
  btn.id = 'lag-fixer-btn';
  btn.textContent = `⚡ Hide old (keep ${KEEP_COUNT})`;

  let hiddenTurns = [];

  btn.addEventListener('click', () => {
    if (hiddenTurns.length === 0) {
      const turns = Array.from(document.querySelectorAll('ms-chat-turn'));
      if (turns.length <= KEEP_COUNT) {
        alert(`В чате ${KEEP_COUNT} или меньше сообщений — скрывать нечего.`);
        return;
      }

      const toHide = turns.slice(0, turns.length - KEEP_COUNT);
      toHide.forEach(turn => {
        turn.classList.add('lag-fixer-hidden');
        hiddenTurns.push(turn);
      });

      btn.textContent = `👁 Restore hidden (${hiddenTurns.length})`;
    } else {
      hiddenTurns.forEach(turn => {
        turn.classList.remove('lag-fixer-hidden');
      });
      hiddenTurns = [];
      btn.textContent = `⚡ Hide old (keep ${KEEP_COUNT})`;
    }
  });

  document.body.appendChild(btn);
})();