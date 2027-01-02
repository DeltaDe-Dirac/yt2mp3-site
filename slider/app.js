'use strict';
// Selects a time range and hands it to the bot. The button under the bot's card cannot use Telegram.WebApp.sendData,
// so the page opens a link to the bot (b) with the range inside.
// The page gets a duration (d), a one-time code (j) and the bot's public name; the bot re-checks the range and the code.
// After # come the video's ID, the title and the artist (p): a browser does not send that part to the page's server.
const TEXTS = {
  en: {title: 'Choose a part', start: 'Start', length: 'Length', end: 'End', full: 'Full track', convert: 'Convert',
    near: 'A part is at least 10 seconds',
    badLink: 'The link is incomplete. Open this page with the button in the bot.', sent: 'Sent to the bot.',
    outside: 'Open this page with the button in the bot: it cannot send from here.', whole: 'The full track',
    hint: 'Move the circles. Hold one still to go by seconds', fine: 'Fine mode: one second at a time', badTime: 'Could not read the time. Example: 1:02:03 or 2:45',
    fixed: 'Corrected: a part is at least 10 seconds and stays inside the track',
    failed: 'Not sent. Close this page and open it again with the button in the bot.'},
  ru: {title: 'Выбор отрезка', start: 'Начало', length: 'Длина', end: 'Конец', full: 'Весь трек', convert: 'Конвертировать',
    near: 'Отрезок не короче 10 секунд',
    badLink: 'Ссылка неполная. Откройте страницу кнопкой в боте.', sent: 'Отправлено боту.',
    outside: 'Откройте страницу кнопкой в боте: здесь отправить нельзя.', whole: 'Весь трек',
    hint: 'Ведите кружки. Задержите палец – пойдёт по секунде', fine: 'Точный режим: по одной секунде', badTime: 'Не понял время. Пример: 1:02:03 или 2:45',
    fixed: 'Поправил: отрезок от 10 секунд и в пределах записи',
    failed: 'Не отправилось. Закройте страницу и откройте её снова кнопкой в боте.'},
  he: {title: 'בחירת קטע', start: 'התחלה', length: 'אורך', end: 'סוף', full: 'הקובץ המלא', convert: 'המרה',
    near: 'קטע הוא 10 שניות לפחות',
    badLink: 'הקישור לא שלם. פתחו את הדף מהכפתור בבוט.', sent: 'נשלח לבוט.',
    outside: 'פתחו את הדף מהכפתור בבוט: מכאן אי אפשר לשלוח.', whole: 'הקובץ המלא',
    hint: 'הזיזו את העיגולים. החזיקו במקום למעבר לפי שניות', fine: 'מצב מדויק: שנייה אחר שנייה', badTime: 'לא הבנתי את הזמן. דוגמה: 1:02:03 או 2:45',
    fixed: 'תיקנתי: קטע של 10 שניות לפחות ובתוך ההקלטה',
    failed: 'לא נשלח. סגרו את הדף ופתחו אותו שוב מהכפתור בבוט.'},
};
(() => {
  const MIN = 10;
  const query = new URLSearchParams(location.search);
  const d = query.get('d') || '', code = query.get('j') || '', bot = query.get('b') || '';
  const valid = /^[1-9][0-9]{0,4}$/.test(d) && Number(d) <= 86400 && /^[A-Za-z0-9_-]{8,32}$/.test(code)
    && /^(?:[A-Za-z][A-Za-z0-9_]{1,28}bot)?$/i.test(bot);
  const lang = Object.hasOwn(TEXTS, query.get('l') || '') ? query.get('l') : 'en', text = TEXTS[lang];
  const duration = valid ? Number(d) : 0;
  const app = window.Telegram && window.Telegram.WebApp;
  const inside = Boolean(app && app.platform && app.platform !== 'unknown');
  const short = duration <= MIN;
  const get = id => document.getElementById(id);
  const ui = {start: get('start'), end: get('end'), left: get('left'), right: get('right')};
  const disc = get('disc'), knobs = {start: get('knobStart'), end: get('knobEnd')};
  let start = 0, end = duration, full = short, active = 'start', sent = false, note = '';

  const held = {start: null, end: null};      // the finger that holds each edge: two fingers can work at once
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
      knobs[name].setAttribute('transform', 'rotate(' + ((duration ? 270 * value / duration : 0) - 45) + ')');
      for (const el of [thumb, knobs[name]]) {
        el.setAttribute('aria-valuemin', low);
        el.setAttribute('aria-valuemax', high);
        el.setAttribute('aria-valuenow', value);
        el.setAttribute('aria-valuetext', show(value));
      }
    }
    get('span').style.left = ui.left.style.left;
    get('span').style.right = (duration ? 100 - 100 * b / duration : 0) + '%';
    const from = duration ? 1000 * a / duration : 0, size = duration ? 1000 * (b - a) / duration : 0;
    get('part').setAttribute('stroke-dasharray', '0 ' + from + ' ' + size + ' 2000');
    get('length').textContent = show(b - a);
    get('total').textContent = show(duration);
    get('from').textContent = show(a);      // on the disc: where the piece starts and ends
    get('to').textContent = show(b);
    get('face').classList.toggle('long', duration >= 3600);
    for (const id of ['bar', 'dial']) {
      get(id).hidden = short || !valid;
      get(id).classList.toggle('off', off || full);
    }
    const fine = ['start', 'end'].find(name => held[name] && held[name].fine);
    for (const name of ['start', 'end'])
      knobs[name].firstElementChild.setAttribute('r', held[name] && held[name].fine ? 34 : 22);
    get('dial').classList.toggle('fine', Boolean(fine));
    get('middle').textContent = fine ? show(now(fine)) : '';      // over the cover: the time of the edge being moved
    if (disc.lastElementChild !== knobs[active]) disc.appendChild(knobs[active]);    // the circle in use is on top
    get('full').setAttribute('aria-pressed', String(full));
    get('full').disabled = off || short;
    get('convert').disabled = off || !inside;
    get('status').textContent = !valid ? text.badLink
      : sent ? text.sent
      : note || (!inside ? text.outside
      : fine ? text.fine : full ? text.whole : text.hint);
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
  const other = name => name === 'start' ? 'end' : 'start';

  for (const [name, thumb] of [['start', ui.left], ['end', ui.right]]) {
    thumb.addEventListener('pointerdown', e => {
      if (held[name] || !valid || sent || full || e.button !== 0) return;
      const width = get('rail').getBoundingClientRect().width;
      if (!width) return;
      e.preventDefault();
      if (document.activeElement) document.activeElement.blur();
      thumb.setPointerCapture(e.pointerId);
      held[name] = {id: e.pointerId, on: thumb, x: e.clientX, width, from: now(name)};
      move(name, now(name));
    });
    const mine = e => held[name] && held[name].on === thumb && held[name].id === e.pointerId;
    thumb.addEventListener('pointermove', e => {
      if (mine(e)) move(name, held[name].from + (e.clientX - held[name].x) * duration / held[name].width);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      thumb.addEventListener(type, e => {
        if (!mine(e)) return;
        const {from, width} = held[name];
        held[name] = null;
        // the handles cover each other: a tap brings the lower one up
        if (type === 'pointerup' && now(name) === from && (end - start) * width / duration < 16) {
          active = other(name);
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

  // The arc, 270 degrees with the gap at the bottom, holds the whole track: the start of it is at the lower left,
  // the end at the lower right.
  const RADIUS = 136, MARKS = 60;
  // impactOccurred, not selectionChanged: Telegram for Android plays the latter for 1 ms, too weak to feel.
  let ticked = 0;
  function tick(style) {
    const t = performance.now();
    if (style === 'medium' && t - ticked < 70) return;
    ticked = t;
    try {
      if (inside && app.isVersionAtLeast('6.1')) app.HapticFeedback.impactOccurred(style);
    } catch { /* an old app: no vibration */ }
  }
  function point(e) {
    const box = disc.getBoundingClientRect(), k = 336 / box.width;
    return {x: (e.clientX - box.left) * k - 168, y: (e.clientY - box.top) * k - 168};
  }
  // How far along the arc a finger is, in units of the drawing. Counted from its last position, so in the gap it goes on
  // below 0 or above the length, and a circle stays at its end instead of jumping across.
  const LENGTH = 1.5 * Math.PI * RADIUS, ROUND = 2 * Math.PI * RADIUS;
  const along = (p, last) => {
    const way = (Math.atan2(-p.y, -p.x) + Math.PI / 4) * RADIUS - last;
    return last + way - ROUND * Math.round(way / ROUND);
  };
  // In fine mode a second takes this much of the finger's way
  const HOLD = 1500;      // how long a finger rests on a circle before it goes second by second, in ms
  const SECOND = Math.max(8, 1.5 * LENGTH / duration);
  const place = name => {
    const a = (1.5 * now(name) / duration - .25) * Math.PI;
    return {x: -RADIUS * Math.cos(a), y: -RADIUS * Math.sin(a)};
  };
  const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const paired = () => gap(place('start'), place('end')) < 16;
  // A circle is taken by a touch near it or anywhere on the arc: then the nearest one.
  function pick(p) {
    const far = name => gap(p, place(name));
    const at = along(p, LENGTH / 2), onArc = at >= 0 && at <= LENGTH && Math.abs(Math.hypot(p.x, p.y) - RADIUS) <= 34;
    const near = ['start', 'end'].filter(name => !held[name] && (onArc || far(name) <= 48));
    if (near.length < 2) return near[0];
    if (paired()) return active;
    return far('start') < far('end') ? 'start' : 'end';
  }
  const holder = e => ['start', 'end'].find(name => held[name] && held[name].on === disc && held[name].id === e.pointerId);
  disc.addEventListener('pointerdown', e => {
    if (!valid || sent || full || e.button !== 0) return;
    const p = point(e), name = pick(p);
    if (!name) return;
    e.preventDefault();
    if (document.activeElement) document.activeElement.blur();
    disc.setPointerCapture(e.pointerId);
    const at = along(p, LENGTH * now(name) / duration);
    held[name] = {id: e.pointerId, on: disc, at, last: at, from: now(name), pair: paired(), still: true, fine: false, rest: p, since: e.timeStamp, timer: 0};
    wait(held[name]);
    move(name, now(name));
  });
  // A finger that rests on a circle turns fine mode on, until it is lifted.
  function wait(h) {
    clearTimeout(h.timer);
    h.timer = setTimeout(() => {
      const name = ['start', 'end'].find(n => held[n] === h);
      if (!name) return;
      h.fine = true;
      h.at = h.last;
      h.from = now(name);
      active = name;
      note = '';
      tick('heavy');
      draw();
    }, HOLD);
  }
  disc.addEventListener('pointermove', e => {
    let name = holder(e);
    if (!name) return;
    const p = point(e), h = held[name];
    if (h.fine && e.timeStamp - h.since < HOLD) h.fine = false;      // the page was late, the finger did not rest
    if (!h.fine && gap(p, h.rest) > 5) {
      h.rest = p;
      h.since = e.timeStamp;
      wait(h);
    }
    if (Math.hypot(p.x, p.y) < 20) return;      // near the middle the direction means nothing
    const at = h.last = along(p, h.last);
    if (h.still) {
      if (Math.abs(at - h.at) <= 3) return;
      h.still = false;
      // The circles lie on each other and the upper one cannot go this way: take the other one.
      const inward = name === 'start' ? at > h.at : at < h.at;
      if (h.pair && inward && end - start === MIN && !held[other(name)]) {
        held[name] = null;
        name = other(name);
        held[name] = h;
        h.from = now(name);
      }
    }
    const want = h.fine ? h.from + (at - h.at) / SECOND
      : at <= 0 ? 0 : at >= LENGTH ? duration : h.from + (at - h.at) * duration / LENGTH;
    const mark = () => h.fine ? now(name) : Math.floor(now(name) * MARKS / duration), before = mark();
    move(name, want);
    if (mark() !== before) tick('medium');
    if (Math.abs(want - now(name)) > 1) {
      if (h.fine) { h.at = at; h.from = now(name); }      // at the limit: the way back starts at once
      if (end - start === MIN) { note = text.near; draw(); }
    }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) disc.addEventListener(type, e => {
    const name = holder(e);
    if (!name) return;
    const h = held[name];
    clearTimeout(h.timer);
    held[name] = null;
    if (type === 'pointerup' && h.pair && h.still && !h.fine) active = other(name);
    draw();
  });
  disc.addEventListener('contextmenu', e => e.preventDefault());      // a long touch is ours
  for (const name of ['start', 'end']) knobs[name].addEventListener('keydown', e => {
    const step = {ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -60, PageUp: 60}[e.key];
    if (step) { e.preventDefault(); move(name, now(name) + step); if (document.activeElement !== knobs[name]) knobs[name].focus(); }
  });
  const SVG = 'http://www.w3.org/2000/svg';
  for (let i = 0; i <= MARKS; i++) {
    const el = document.createElementNS(SVG, 'path');
    if (i % 5 === 0) el.setAttribute('class', 'five');
    el.setAttribute('d', i % 5 ? 'M-154 0H-159' : 'M-152 0H-162');
    el.setAttribute('transform', 'rotate(' + (270 * i / MARKS - 45) + ')');
    get('marks').appendChild(el);
  }

  // The song. All of it is optional: a button sent before has no p, and then only the notes are there.
  function song() {
    const packed = /[#&?]p=([A-Za-z0-9_-]+)/.exec(location.hash);
    try {
      const bytes = Uint8Array.from(atob(packed[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)).map(x => typeof x === 'string' ? x : '');
    } catch { return []; }
  }
  // The title and the artist above the disc. Plain text only, it comes from YouTube.
  const tidy = words => words.replace(/\s+/g, ' ').trim();
  function label(title, artist) {
    for (const [id, words] of [['song', tidy(title)], ['artist', tidy(artist)]]) {
      get(id).textContent = words;
      get(id).dir = /^[^\p{L}]*[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(words) ? 'rtl' : 'ltr';
    }
    get('name').hidden = !tidy(title + artist);
    fit();
  }
  // A title that does not fit goes by slowly; with "reduce motion" on the phone it takes two lines and stands still.
  function fit() {
    const el = get('song'), words = el.dataset.words || el.textContent;
    el.classList.remove('wide');
    el.textContent = words;
    if (el.scrollWidth <= el.clientWidth) return;
    el.dataset.words = words;
    const row = document.createElement('div');
    for (const copy of [0, 1]) {
      const one = document.createElement('span');
      one.textContent = words;
      if (copy) one.setAttribute('aria-hidden', 'true');
      row.appendChild(one);
    }
    el.replaceChildren(row);
    el.classList.add('wide');
    const way = row.firstChild.getBoundingClientRect().width + 48;      // 48 is the gap in the style
    row.style.setProperty('--way', (el.dir === 'rtl' ? way : -way) + 'px');
    row.style.setProperty('--time', way / 32 + 's');
  }
  function cover(id, names) {
    if (!names.length) return;
    const url = 'https://i.ytimg.com/vi/' + id + '/' + names[0] + '.jpg', img = new Image();
    img.addEventListener('error', () => cover(id, names.slice(1)));
    img.addEventListener('load', () => {
      if (img.naturalWidth <= 120) return cover(id, names.slice(1));      // YouTube's grey stand-in
      const el = document.createElementNS(SVG, 'image');
      for (const [k, v] of Object.entries({href: url, x: -84, y: -104, width: 168, height: 168, preserveAspectRatio: 'xMidYMid slice'})) el.setAttribute(k, v);
      get('cover').replaceChildren(el);
    });
    img.src = url;
  }

  // Telegram for Android minimizes the page as soon as it opens the bot's chat, and a minimized page cannot close itself.
  // It opens the chat at once when it remembers the bot's name, so the name comes in a new mix of capital and small letters
  // (they mean the same bot): Telegram then asks its server first, and the page closes in the meantime.
  const mixed = name => name.replace(/[a-z]/gi, x => Math.random() < .5 ? x.toLowerCase() : x.toUpperCase());
  get('full').addEventListener('click', () => { full = !full; note = ''; draw(); });
  get('convert').addEventListener('click', () => {
    if (!valid || !inside || sent || held.start || held.end) return;
    try {
      if (bot) {
        app.openTelegramLink('https://t.me/' + mixed(bot) + '?start=v1-' + code + (full ? '-full' : '-' + start + '-' + end));
        app.close();
      } else app.sendData('v1:' + code + (full ? ':full' : ':trim:' + start + ':' + end));      // a button under the message field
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
      const lines = ['status', 'name'].map(id => get(id).getBoundingClientRect());
      for (let i = Math.round(w * (h - top) / 1900); i > 0; i--) {
        const x = random() * w, y = top + 6 + random() * (h - top - 6), r = .4 + random() * .8, light = .35 + random() * .65, big = random() < .07;
        if (lines.some(line => y > line.top + scrollY - 4 && y < line.bottom + scrollY + 4)) continue;      // the words stay clean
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
  window.addEventListener('resize', () => { fit(); paint(); });

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = text.title;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = text[el.dataset.t];
  for (const el of [ui.left, knobs.start]) el.setAttribute('aria-label', text.start);
  for (const el of [ui.right, knobs.end]) el.setAttribute('aria-label', text.end);

  // The admin can look at the other theme on this phone: the button in the dashboard keeps it here, for both pages.
  const THEME = 'yt2mp3-theme';
  const chosen = () => { try { const x = localStorage.getItem(THEME); return x === 'dark' || x === 'light' ? x : ''; } catch { return ''; } };
  if (inside) {
    app.ready();
    app.expand();
    if (app.disableVerticalSwipes) app.disableVerticalSwipes();
    const theme = () => {
      const dark = (chosen() || app.colorScheme) === 'dark';
      document.documentElement.classList.toggle('dark', dark);
      if (app.isVersionAtLeast('6.1')) app.setBackgroundColor(dark ? '#151b33' : '#eaf5fd');
      if (app.isVersionAtLeast('6.9')) app.setHeaderColor(dark ? '#070a16' : '#a9d3f5');
      paint();
    };
    theme();
    app.onEvent('themeChanged', theme);
  }
  const [video = '', title = '', artist = ''] = song();
  label(title, artist);
  draw();
  paint();
  if (/^[A-Za-z0-9_-]{11}$/.test(video)) cover(video, ['hq720', 'mqdefault']);
})();
