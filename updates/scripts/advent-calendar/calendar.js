(function () {
  'use strict';
  const root = document.getElementById('mariasm-advent-2026');
  if (!root || root.dataset.ready === 'true') return;
  const year = 2026;
  const key = 'mariasm:advent:2026:v1';
  const cards = Array.from(root.querySelectorAll('.mac-card[data-day]'));
  const status = root.querySelector('[data-calendar-status]');
  const dateLabel = root.querySelector('[data-calendar-date]');
  const openedLabel = root.querySelector('[data-calendar-opened]');
  const progress = root.querySelector('progress');
  const todayButton = root.querySelector('[data-calendar-today]');
  const memoryNote = root.querySelector('[data-calendar-memory]');
  const dialog = root.querySelector('dialog');
  const dialogBody = root.querySelector('[data-calendar-reveal]');
  const closeButton = root.querySelector('[data-calendar-close]');
  const useDialog = typeof dialog.showModal === 'function';
  let lastSummary;
  let saved = readSaved();
  let lastLimit;

  function readSaved() {
    try {
      const value = JSON.parse(window.localStorage.getItem(key) || '[]');
      return new Set(Array.isArray(value) ? value.filter(n => Number.isInteger(n) && n >= 1 && n <= 24) : []);
    } catch (_) {
      return new Set();
    }
  }

  /* Calendar date helpers are inlined by the static builder. */

  function remember(day) {
    for (const n of readSaved()) saved.add(n);
    saved.add(day);
    try {
      window.localStorage.setItem(key, JSON.stringify(Array.from(saved).sort((a, b) => a - b)));
    } catch (_) {
      memoryNote.textContent = 'Your opened gifts are remembered for this visit.';
    }
  }

  function refresh() {
    const date = seasonDate();
    for (const card of cards) {
      const day = Number(card.dataset.day);
      const locked = day > date.limit;
      const opened = saved.has(day) && !locked;
      const today = date.y === year && date.m === 12 && day === date.d;
      card.classList.toggle('mac-locked', locked);
      card.classList.toggle('mac-opened', opened);
      card.classList.toggle('mac-today', today);
      card.open = opened;
      const summary = card.querySelector('summary');
      const action = locked ? 'Unlocks ' + day + ' December' : opened ? 'Open again' : today ? 'Today · open me' : 'Open me';
      summary.setAttribute('aria-label', 'December ' + day + ' — ' + action);
      summary.setAttribute('aria-disabled', String(locked));
      if (useDialog) {
        summary.setAttribute('aria-haspopup', 'dialog');
        summary.setAttribute('aria-controls', dialog.id);
      }
      card.querySelector('.mac-state').textContent = locked ? 'Opens Dec ' + day : opened ? '✓ Open again' : today ? 'Today · open me' : 'Open me';
    }
    const count = Array.from(saved).filter(day => day <= date.limit).length;
    openedLabel.textContent = 'Opened ' + count + ' of 24';
    progress.value = count;
    dateLabel.textContent = date.y > year ? 'The 2026 collection · all 24 surprises are ready.' : date.limit === 0 ? 'Our first surprise opens on 1 December 2026.' : new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Rome', day:'numeric', month:'long', year:'numeric'}).format(date.now) + ' · ' + date.limit + (date.limit === 1 ? ' gift ready to open' : ' gifts ready to open');
    todayButton.disabled = date.limit === 0;
    todayButton.textContent = date.limit === 0 ? 'Starts 1 December' : date.y === year && date.m === 12 && date.d <= 24 ? '🎁 Open today’s gift' : '🎁 Open December 24';
    if (lastLimit !== undefined && lastLimit !== date.limit) status.textContent = 'A new December surprise is ready!';
    lastLimit = date.limit;
    if (dialog.open && Number(dialog.dataset.day) > date.limit) dialog.close();
    return date.limit;
  }

  function openGift(card) {
    const day = Number(card.dataset.day);
    const limit = refresh();
    if (day > limit) {
      status.textContent = 'A little patience! Gift ' + day + ' opens on ' + day + ' December 2026, at midnight in Italy.';
      return;
    }
    lastSummary = card.querySelector('summary');
    remember(day);
    refresh();
    if (useDialog) {
      dialogBody.innerHTML = card.querySelector('.mac-surprise').innerHTML;
      dialogBody.querySelector('h3').id = 'mac-reveal-title';
      dialog.dataset.day = String(day);
      root.querySelector('[data-calendar-reveal-day]').textContent = 'December ' + day + ' · your little surprise';
      root.querySelector('[data-calendar-icon]').textContent = card.dataset.icon;
      if (!dialog.open) dialog.showModal();
      document.documentElement.classList.add('mac-modal-open');
      closeButton.focus({preventScroll:true});
    } else {
      card.open = true;
    }
    status.textContent = 'Gift ' + day + ' opened. You can come back to this surprise whenever you like.';
  }

  for (const card of cards) {
    card.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      if (!useDialog && card.open) { card.open = false; return; }
      openGift(card);
    });
  }
  todayButton.addEventListener('click', () => {
    const limit = refresh();
    const card = cards.find(c => Number(c.dataset.day) === limit);
    if (card) openGift(card);
  });

  if (useDialog) {
    const close = () => dialog.close();
    closeButton.addEventListener('click', close);
    root.querySelector('[data-calendar-back]').addEventListener('click', close);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('mac-modal-open');
      if (lastSummary) lastSummary.focus({preventScroll:true});
    });
    dialog.addEventListener('click', event => {
      if (event.target.closest('a')) close();
    });
    root.classList.add('mac-enhanced');
  }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { saved = readSaved(); refresh(); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.setInterval(refresh, 60000);
  todayButton.hidden = false;
  root.dataset.ready = 'true';
  refresh();
})();
