'use strict';
// Selects a time range and hands it to the bot through Telegram.WebApp.sendData.
// The page gets only a duration (d) and a one-time code (j); the bot re-checks both.
const TEXTS = {
  en: {title: 'Choose a part', start: 'Start', length: 'Length', end: 'End', full: 'Full track', convert: 'Convert',
    near: 'A part is at least 10 seconds',
    badLink: 'The link is incomplete. Open this page with the button in the bot.', sent: 'Sent to the bot.',
    outside: 'Open this page with the button in the bot: it cannot send from here.', whole: 'The full track',
    hint: 'Turn the circles: one full turn is a minute', badTime: 'Could not read the time. Example: 1:02:03 or 2:45',
    fixed: 'Corrected: a part is at least 10 seconds and stays inside the track',
    failed: 'Not sent. Close this page and open it again with the button in the bot.'},
  ru: {title: 'Выбор отрезка', start: 'Начало', length: 'Длина', end: 'Конец', full: 'Весь трек', convert: 'Конвертировать',
    near: 'Отрезок не короче 10 секунд',
    badLink: 'Ссылка неполная. Откройте страницу кнопкой в боте.', sent: 'Отправлено боту.',
    outside: 'Откройте страницу кнопкой в боте: здесь отправить нельзя.', whole: 'Весь трек',
    hint: 'Крутите кружки: один оборот – минута', badTime: 'Не понял время. Пример: 1:02:03 или 2:45',
    fixed: 'Поправил: отрезок от 10 секунд и в пределах записи',
    failed: 'Не отправилось. Закройте страницу и откройте её снова кнопкой в боте.'},
  he: {title: 'בחירת קטע', start: 'התחלה', length: 'אורך', end: 'סוף', full: 'הקובץ המלא', convert: 'המרה',
    near: 'קטע הוא 10 שניות לפחות',
    badLink: 'הקישור לא שלם. פתחו את הדף מהכפתור בבוט.', sent: 'נשלח לבוט.',
    outside: 'פתחו את הדף מהכפתור בבוט: מכאן אי אפשר לשלוח.', whole: 'הקובץ המלא',
    hint: 'סובבו את העיגולים: סיבוב מלא הוא דקה', badTime: 'לא הבנתי את הזמן. דוגמה: 1:02:03 או 2:45',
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
  const disc = get('disc'), knobs = {start: get('knobStart'), end: get('knobEnd')};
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
      knobs[name].setAttribute('transform', 'rotate(' + value % 60 * 6 + ')');
      for (const el of [thumb, knobs[name]]) {
        el.setAttribute('aria-valuemin', low);
        el.setAttribute('aria-valuemax', high);
        el.setAttribute('aria-valuenow', value);
        el.setAttribute('aria-valuetext', show(value));
      }
    }
    get('span').style.left = ui.left.style.left;
    get('span').style.right = (duration ? 100 - 100 * b / duration : 0) + '%';
    get('length').textContent = show(b - a);
    get('total').textContent = show(duration);
    for (const id of ['bar', 'dial']) {
      get(id).hidden = short || !valid;
      get(id).classList.toggle('off', off || full);
    }
    get('middle').textContent = show(b - a);
    if (disc.lastElementChild !== knobs[active]) disc.appendChild(knobs[active]);    // the circle in use is on top
    get('full').setAttribute('aria-pressed', String(full));
    get('full').disabled = off || short;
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
  function now(name) { return name === 'start' ? start : end; }

  for (const [name, thumb] of [['start', ui.left], ['end', ui.right]]) {
    thumb.addEventListener('pointerdown', e => {
      if (drag || spin || sent || full || e.button !== 0) return;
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
      thumb.addEventListener(type, e => {
        if (!mine(e)) return;
        const {from, width} = drag;
        drag = null;
        // the handles cover each other: a tap brings the lower one up
        if (type === 'pointerup' && now(name) === from && (end - start) * width / duration < 16) {
          active = name === 'start' ? 'end' : 'start';
          draw();
        }
      });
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

  // The disc: one full turn is a minute. Both circles are on one track; a tap on a pair brings the lower one up.
  const RADIUS = 82;
  let spin = null, ticked = 0;
  function tick() {
    const t = performance.now();
    if (t - ticked < 25) return;
    ticked = t;
    try {
      if (inside && app.isVersionAtLeast('6.1')) app.HapticFeedback.selectionChanged();
    } catch { /* an old app: no vibration */ }
  }
  function point(e) {
    const box = disc.getBoundingClientRect(), k = 272 / box.width;
    return {x: (e.clientX - box.left - box.width / 2) * k, y: (e.clientY - box.top - box.height / 2) * k};
  }
  const angle = p => Math.atan2(p.x, -p.y) * 180 / Math.PI;
  const place = name => {
    const a = now(name) % 60 * Math.PI / 30;
    return {x: RADIUS * Math.sin(a), y: -RADIUS * Math.cos(a)};
  };
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const paired = () => gap(place('start'), place('end')) < 16;
  function pick(p) {
    const a = gap(p, place('start')), b = gap(p, place('end'));
    if (Math.min(a, b) > 30) return null;
    return paired() ? active : a < b ? 'start' : 'end';
  }
  disc.addEventListener('pointerdown', e => {
    if (!valid || sent || full || drag || spin || e.button !== 0) return;
    const p = point(e), name = pick(p);
    if (!name) return;
    e.preventDefault();
    if (document.activeElement) document.activeElement.blur();
    disc.setPointerCapture(e.pointerId);
    spin = {id: e.pointerId, name, last: angle(p), want: now(name), from: now(name), pair: paired()};
    move(name, now(name));
  });
  disc.addEventListener('pointermove', e => {
    if (!spin || spin.id !== e.pointerId) return;
    const p = point(e), {name} = spin;
    if (Math.hypot(p.x, p.y) < 20) return;      // near the middle the direction means nothing
    const a = angle(p), before = now(name);
    spin.want += ((a - spin.last + 540) % 360 - 180) / 6;
    spin.last = a;
    move(name, spin.want);
    const over = spin.want - now(name);
    if (Math.abs(over) > 60) spin.want -= Math.sign(over) * 60;     // turned far past the limit: no need to unwind it all
    if (now(name) !== before) tick();
    if (Math.abs(over) > 1 && end - start === MIN) { note = text.near; draw(); }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) disc.addEventListener(type, e => {
    if (!spin || spin.id !== e.pointerId) return;
    const {name, from, pair} = spin;
    spin = null;
    if (type === 'pointerup' && pair && now(name) === from) { active = name === 'start' ? 'end' : 'start'; draw(); }
  });
  for (const name of ['start', 'end']) knobs[name].addEventListener('keydown', e => {
    const step = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -60, PageUp: 60}[e.key];
    if (step) { e.preventDefault(); move(name, now(name) + step); if (document.activeElement !== knobs[name]) knobs[name].focus(); }
  });
  for (let i = 0; i < 60; i++) {
    const big = i % 15 === 0, el = document.createElementNS('http://www.w3.org/2000/svg', big ? 'text' : 'path');
    if (big) {
      el.setAttribute('x', 119 * Math.sin(i * Math.PI / 30));
      el.setAttribute('y', 6 - 119 * Math.cos(i * Math.PI / 30));
      el.textContent = i;
    } else {
      if (i % 5 === 0) el.setAttribute('class', 'five');
      el.setAttribute('d', i % 5 ? 'M0-118V-123' : 'M0-116V-126');
      el.setAttribute('transform', 'rotate(' + i * 6 + ')');
    }
    get('marks').appendChild(el);
  }

  get('full').addEventListener('click', () => { full = !full; note = ''; draw(); });
  get('convert').addEventListener('click', () => {
    if (!valid || !inside || sent || drag || spin) return;
    try {
      app.sendData('v1:' + code + (full ? ':full' : ':trim:' + start + ':' + end));
      sent = true;
    } catch {
      note = text.failed;
    }
    draw();
  });

  // The sky behind the disc: stars at night, clouds by day. Drawn once, not on every turn.
  let wide = 0, tall = 0;
  function paint() {
    const sky = get('sky'), c = sky.getContext('2d'), dark = document.documentElement.classList.contains('dark');
    if (!c) return;
    const w = innerWidth, scale = Math.min(window.devicePixelRatio || 1, 2);
    tall = w === wide ? Math.max(tall, innerHeight) : innerHeight;      // the keyboard must not move the sky
    wide = w;
    const h = tall;
    sky.width = w * scale;
    sky.height = h * scale;
    sky.style.height = h + 'px';
    c.scale(scale, scale);
    let seed = 7;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const blob = (x, y, r, color, flat) => {
      c.save();
      c.translate(x, y);
      c.scale(1, flat);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, 'rgba(' + color[0] + ')');
      g.addColorStop(.5, 'rgba(' + color[1] + ')');
      g.addColorStop(1, 'rgba(' + color[2] + ')');
      c.fillStyle = g;
      c.fillRect(-r, -r, 2 * r, 2 * r);
      c.restore();
    };
    const back = c.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, dark ? '#070a16' : '#a9d3f5');
    back.addColorStop(1, dark ? '#151b33' : '#eaf5fd');
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    const top = get('panel').getBoundingClientRect().bottom + scrollY;
    if (dark) {
      const haze = ['58,47,107,.6', '58,47,107,.3', '58,47,107,0'];
      blob(w * .9, top + (h - top) * .2, w * .6, haze, .8);
      blob(w * .1, top + (h - top) * .8, w * .7, haze, .7);
      const line = get('status').getBoundingClientRect();
      for (let i = Math.round(w * (h - top) / 1900); i > 0; i--) {
        const x = random() * w, y = top + 6 + random() * (h - top - 6), r = .4 + random() * .8, light = .35 + random() * .65, big = random() < .07;
        if (y > line.top + scrollY - 4 && y < line.bottom + scrollY + 4) continue;      // the hint stays clean
        if (big) blob(x, y, 8, ['200,215,255,.55', '200,215,255,.12', '200,215,255,0'], 1);
        c.fillStyle = 'rgba(255,255,255,' + (big ? 1 : light) + ')';
        c.beginPath();
        c.arc(x, y, big ? 1.5 : r, 0, 7);
        c.fill();
      }
    } else {
      const white = ['255,255,255,.95', '255,255,255,.7', '255,255,255,0'];
      for (const [x, y, size] of [[.08, .1, 1], [.95, .2, 1.1], [.02, .5, .9], [.98, .62, .8], [.25, .84, 1.2], [.85, .95, 1.1]]) {
        const s = size * Math.min(w, 480) / 375;
        for (const [dx, dy, r] of [[-44, 8, 30], [-18, -6, 40], [16, -12, 44], [46, 6, 32], [0, 12, 48]])
          blob(x * w + dx * s, top + y * (h - top) + dy * s, r * s, white, .75);
      }
    }
  }
  window.addEventListener('resize', paint);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = text.title;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = text[el.dataset.t];
  for (const el of [ui.left, knobs.start]) el.setAttribute('aria-label', text.start);
  for (const el of [ui.right, knobs.end]) el.setAttribute('aria-label', text.end);

  if (inside) {
    app.ready();
    app.expand();
    if (app.disableVerticalSwipes) app.disableVerticalSwipes();
    const theme = () => {
      const dark = app.colorScheme === 'dark';
      document.documentElement.classList.toggle('dark', dark);
      if (app.isVersionAtLeast('6.1')) app.setBackgroundColor(dark ? '#151b33' : '#eaf5fd');
      if (app.isVersionAtLeast('6.9')) app.setHeaderColor(dark ? '#070a16' : '#a9d3f5');
      paint();
    };
    theme();
    app.onEvent('themeChanged', theme);
  }
  draw();
  paint();
})();
