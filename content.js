(() => {
  const KEEP_COUNT = 3;

  const btn = document.createElement('button');
  btn.id = 'lag-fixer-btn';
  btn.textContent = `⚡ Unload old (keep ${KEEP_COUNT})`;

  let detachedTurns = [];
  let parentContainer = null;

  btn.addEventListener('click', () => {
    if (detachedTurns.length === 0) {
      const turns = Array.from(document.querySelectorAll('ms-chat-turn'));
      if (turns.length <= KEEP_COUNT) {
        alert(`There are ${KEEP_COUNT} or fewer messages in the chat — nothing to unload.`);
        return;
      }

      parentContainer = turns[0].parentElement;
      const toHide = turns.slice(0, turns.length - KEEP_COUNT);

      toHide.forEach(turn => {
        detachedTurns.push(turn);
        turn.remove();
      });

      btn.textContent = `👁 Restore hidden (${detachedTurns.length})`;
    } else {
      if (parentContainer) {
        const firstVisible = parentContainer.querySelector('ms-chat-turn');
        detachedTurns.forEach(turn => {
          parentContainer.insertBefore(turn, firstVisible);
        });
      }
      detachedTurns = [];
      btn.textContent = `⚡ Unload old (keep ${KEEP_COUNT})`;
    }
  });

  document.body.appendChild(btn);
})();