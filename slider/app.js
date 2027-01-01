'use strict';
// Selects a time range and hands it to the bot through Telegram.WebApp.sendData.
// The page gets only a duration (d) and a one-time code (j); the bot re-checks both.
const TEXTS = {
  en: {title: 'Choose a part', start: 'Start', length: 'Length', end: 'End', full: 'Full track', reset: 'Reset', convert: 'Convert',
    minute: 'm', movesStart: 'The buttons move the start', movesEnd: 'The buttons move the end',
    badLink: 'The link is incomplete. Open this page with the button in the bot.', sent: 'Sent to the bot.',
    outside: 'Open this page with the button in the bot: it cannot send from here.', whole: 'The full track',
    hint: 'Drag the handles or type the time', badTime: 'Could not read the time. Example: 1:02:03 or 2:45',
    fixed: 'Corrected: a part is at least 10 seconds and stays inside the track',
    failed: 'Not sent. Close this page and open it again with the button in the bot.'},
  ru: {title: 'Выбор отрезка', start: 'Начало', length: 'Длина', end: 'Конец', full: 'Целиком', reset: 'Сбросить', convert: 'Конвертировать',
    minute: 'м', movesStart: 'Кнопки двигают начало', movesEnd: 'Кнопки двигают конец',
    badLink: 'Ссылка неполная. Откройте страницу кнопкой в боте.', sent: 'Отправлено боту.',
    outside: 'Откройте страницу кнопкой в боте: здесь отправить нельзя.', whole: 'Запись целиком',
    hint: 'Двигайте ручки или впишите время', badTime: 'Не понял время. Пример: 1:02:03 или 2:45',
    fixed: 'Поправил: отрезок от 10 секунд и в пределах записи',
    failed: 'Не отправилось. Закройте страницу и откройте её снова кнопкой в боте.'},
  he: {title: 'בחירת קטע', start: 'התחלה', length: 'אורך', end: 'סוף', full: 'הקובץ המלא', reset: 'איפוס', convert: 'המרה',
    minute: 'ד׳', movesStart: 'הכפתורים מזיזים את ההתחלה', movesEnd: 'הכפתורים מזיזים את הסוף',
    badLink: 'הקישור לא שלם. פתחו את הדף מהכפתור בבוט.', sent: 'נשלח לבוט.',
    outside: 'פתחו את הדף מהכפתור בבוט: מכאן אי אפשר לשלוח.', whole: 'הקובץ המלא',
    hint: 'גררו את הידיות או הקלידו זמן', badTime: 'לא הבנתי את הזמן. דוגמה: 1:02:03 או 2:45',
    fixed: 'תיקנתי: קטע של 10 שניות לפחות ובתוך ההקלטה',
    failed: 'לא נשלח. סגרו את הדף ופתחו אותו שוב מהכפתור בבוט.'},
};
(() => {
  const MIN = 10;
  const query = new URLSearchParams(location.search);
  const d = query.get('d') || '', code = query.get('j') || '';
  const valid = /^[1-9][0-9]{0,4}$/.test(d) && Number(d) <= 86400 && /^[A-Za-z0-9_-]{8,32}$/.test(code);
  const lang = Object.hasOwn(TEXTS, query.get('l') || '') ? query.get('l') : 'en', text = TEXTS[lang];
  const duration = valid ? Number(d) : 0;
  const app = window.Telegram && window.Telegram.WebApp;
  const inside = Boolean(app && app.platform && app.platform !== 'unknown');
  const short = duration <= MIN;
  const get = id => document.getElementById(id);
  const ui = {start: get('start'), end: get('end'), left: get('left'), right: get('right')};
  let start = 0, end = duration, full = short, active = 'start', drag = null, sent = false, note = '';

  const two = n => String(n).padStart(2, '0');
  function show(n) {
    const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60;
    return (h ? h + ':' + two(m) : m) + ':' + two(n % 60);
  }
  function parse(text) {
    const parts = text.trim().split(/[:.\s]+/);
    if (parts.length > 3 || !parts.every(p => /^[0-9]{1,5}$/.test(p))) return null;
    if (parts.slice(1).some(p => Number(p) > 59)) return null;
    return parts.reduce((sum, p) => sum * 60 + Number(p), 0);
  }

  function draw() {
    const a = full ? 0 : start, b = full ? duration : end, off = !valid || sent;
    for (const [name, value, thumb, low, high] of [
      ['start', a, ui.left, 0, end - MIN], ['end', b, ui.right, start + MIN, duration]]) {
      if (document.activeElement !== ui[name]) ui[name].value = show(value);
      ui[name].disabled = off || full;
      thumb.style.left = (duration ? 100 * value / duration : 0) + '%';
      thumb.classList.toggle('active', active === name);
      thumb.setAttribute('aria-valuemin', low);
      thumb.setAttribute('aria-valuemax', high);
      thumb.setAttribute('aria-valuenow', value);
      thumb.setAttribute('aria-valuetext', show(value));
    }
    get('span').style.left = ui.left.style.left;
    get('span').style.right = (duration ? 100 - 100 * b / duration : 0) + '%';
    get('length').textContent = show(b - a);
    get('total').textContent = show(duration);
    get('editor').hidden = full || !valid;
    get('which').textContent = active === 'start' ? text.movesStart : text.movesEnd;
    get('full').setAttribute('aria-pressed', String(full));
    get('full').disabled = get('reset').disabled = off || short;
    for (const b of get('steps').children) b.disabled = off;
    get('convert').disabled = off || !inside;
    get('status').textContent = !valid ? text.badLink
      : sent ? text.sent
      : note || (!inside ? text.outside
      : full ? text.whole : text.hint);
  }

  function move(name, value) {
    if (!valid || sent || full || !Number.isFinite(value)) return;
    value = Math.round(value);
    active = name;
    note = '';
    if (name === 'start') start = Math.max(0, Math.min(end - MIN, value));
    else end = Math.min(duration, Math.max(start + MIN, value));
    draw();
  }
  const now = name => name === 'start' ? start : end;

  for (const [name, thumb] of [['start', ui.left], ['end', ui.right]]) {
    thumb.addEventListener('pointerdown', e => {
      if (drag || sent || full || e.button !== 0) return;
      const width = get('rail').getBoundingClientRect().width;
      if (!width) return;
      e.preventDefault();
      if (document.activeElement) document.activeElement.blur();
      thumb.setPointerCapture(e.pointerId);
      drag = {id: e.pointerId, name, x: e.clientX, width, from: now(name)};
      move(name, now(name));
    });
    const mine = e => drag && drag.name === name && drag.id === e.pointerId;
    thumb.addEventListener('pointermove', e => {
      if (mine(e)) move(name, drag.from + (e.clientX - drag.x) * duration / drag.width);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      thumb.addEventListener(type, e => { if (mine(e)) drag = null; });
    thumb.addEventListener('keydown', e => {
      const step = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -60, PageUp: 60}[e.key];
      if (step) { e.preventDefault(); move(name, now(name) + step); }
    });
    ui[name].addEventListener('focus', () => { active = name; draw(); ui[name].select(); });
    ui[name].addEventListener('keydown', e => { if (e.key === 'Enter') ui[name].blur(); });
    ui[name].addEventListener('blur', () => {
      const value = parse(ui[name].value);
      if (value === null) {
        note = text.badTime;
        draw();
      } else if (value !== now(name)) {
        move(name, value);
        if (now(name) !== value) { note = text.fixed; draw(); }
      } else draw();
    });
  }
  get('steps').addEventListener('click', e => {
    const step = Number(e.target.dataset.step);
    if (step) move(active, now(active) + step);
  });
  get('full').addEventListener('click', () => { full = !full; note = ''; draw(); });
  get('reset').addEventListener('click', () => { full = false; start = 0; end = duration; note = ''; draw(); });
  get('convert').addEventListener('click', () => {
    if (!valid || !inside || sent || drag) return;
    try {
      app.sendData('v1:' + code + (full ? ':full' : ':trim:' + start + ':' + end));
      sent = true;
    } catch {
      note = text.failed;
    }
    draw();
  });

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = text.title;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = text[el.dataset.t];
  ui.left.setAttribute('aria-label', text.start);
  ui.right.setAttribute('aria-label', text.end);
  for (const b of get('steps').children)
    if (Math.abs(b.dataset.step) === 60) b.textContent = (b.dataset.step < 0 ? '−' : '+') + '1 ' + text.minute;

  if (inside) {
    app.ready();
    app.expand();
    if (app.disableVerticalSwipes) app.disableVerticalSwipes();
  }
  draw();
})();
