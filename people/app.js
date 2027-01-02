'use strict';
// The bot's people page. The list arrives in the address after #, which a browser does not send to any server.
// Changes are collected here and go to the bot together; the bot checks all of them again. The button under the bot's message
// cannot use Telegram.WebApp.sendData, so the page opens a link to the bot (b) with the changes packed inside.
// Without b the page was opened by the previous bot, from a button under the message field, and sendData works.
const TEXTS = {
  en: {title: 'Dashboard', theme: 'Light or dark theme, on this phone only', space: 'Storage', of: 'of', gb: 'GB', week: 'MP3 in 7 days', all: 'MP3 in all', made: 'Conversions', today: 'Today',
    people: 'Users', nobody: 'Nobody yet. Add the first number with the plus.', shut: 'Close', you: 'Admin', waiting: 'not joined yet', last: 'last {d}', never: 'no downloads yet',
    add: 'Add a number', name: 'Name or note', withLink: 'Also make a personal link', addButton: 'Add to the list',
    saveNote: 'Change the name', link: 'Make a personal link', remove: 'Remove', undo: 'Undo', free: 'Unblock',
    access: 'Access', stopped: 'Blocked', black: 'Blacklist', tried: 'No access', empty: 'Empty.', who: 'Who', inWeek: '7 days', inAll: 'All time', times: 'Times', lastOne: 'Last', firstOne: 'first {d}',
    more: 'Next rows', first: 'Back to the first rows', rows: 'Rows {a}–{b} of {z}', cancelLink: 'Cancel the link', linked: 'has a link', willUnlink: 'the link will be cancelled', willAdd: 'will be added', willAddLink: 'will be added, with a link', willNote: 'new name: {x}', willLink: 'a link will come in the chat', willRemove: 'will be removed and lose access', willFree: 'will be unblocked',
    back: 'Back to the lists', earlier: 'Earlier', newest: 'To the latest', whole: 'Full track', piece: 'Part', trash: 'Remove {x}', keep: 'Keep {x}',
    features: 'Features', onAll: 'On for everyone', offAll: 'Off for everyone except you', willOn: 'will be switched on for everyone', willOff: 'will be switched off for everyone except you',
    leave: 'Close without applying the changes?', send: 'Apply changes: {n}', none: 'No changes yet', badNumber: 'This does not look like a phone number.', twice: 'This number is already on the list.', many: 'Up to {n} changes at a time. Apply these first.',
    full: 'These do not all fit in one go. Apply the earlier changes first, then add this one.', long: 'This name is too long. Make it shorter.',
    sent: 'Sent to the bot.', failed: 'Not sent. Close this page and open it again with the button in the bot.',
    badLink: 'Nothing to show. Open this page with the button in the bot.', outside: 'Open this page with the button in the bot: it cannot send from here.'},
  ru: {title: 'Панель управления', theme: 'Светлая или тёмная тема, только на этом телефоне', space: 'Память', of: 'из', gb: 'ГБ', week: 'MP3 за 7 дней', all: 'MP3 всего', made: 'Конвертации', today: 'Сегодня',
    people: 'Пользователи', nobody: 'Пока никого. Добавьте первый номер плюсом.', shut: 'Закрыть', you: 'Админ', waiting: 'ещё не вошёл', last: 'последний {d}', never: 'загрузок пока нет',
    add: 'Добавить номер', name: 'Имя или заметка', withLink: 'Сразу сделать личную ссылку', addButton: 'Добавить в список',
    saveNote: 'Изменить имя', link: 'Сделать личную ссылку', remove: 'Убрать', undo: 'Отменить', free: 'Разблокировать',
    access: 'Доступ', stopped: 'Заблокирован', black: 'Чёрный список', tried: 'Нет доступа', empty: 'Пусто.', who: 'Кто', inWeek: '7 дней', inAll: 'Всего', times: 'Раз', lastOne: 'Последний', firstOne: 'первый {d}',
    more: 'Следующие строки', first: 'К первым строкам', rows: 'Строки {a}–{b} из {z}', cancelLink: 'Отменить ссылку', linked: 'есть ссылка', willUnlink: 'ссылка будет отменена', willAdd: 'будет добавлен', willAddLink: 'будет добавлен, со ссылкой', willNote: 'новое имя: {x}', willLink: 'ссылка придёт в чат', willRemove: 'будет убран и потеряет доступ', willFree: 'будет разблокирован',
    back: 'Назад к спискам', earlier: 'Раньше', newest: 'К последним', whole: 'Полный трек', piece: 'Часть', trash: 'Убрать: {x}', keep: 'Оставить: {x}',
    features: 'Функции', onAll: 'Включено для всех', offAll: 'Выключено для всех, кроме вас', willOn: 'включится для всех', willOff: 'выключится для всех, кроме вас',
    leave: 'Закрыть, не применяя изменения?', send: 'Применить изменения: {n}', none: 'Изменений пока нет', badNumber: 'Это не похоже на номер телефона.', twice: 'Этот номер уже в списке.', many: 'За один раз до {n} изменений. Сначала примените эти.',
    full: 'Это уже не помещается вместе с остальными. Сначала примените прежние изменения, потом добавьте это.', long: 'Имя слишком длинное. Сократите его.',
    sent: 'Отправлено боту.', failed: 'Не отправилось. Закройте страницу и откройте её снова кнопкой в боте.',
    badLink: 'Показать нечего. Откройте страницу кнопкой в боте.', outside: 'Откройте страницу кнопкой в боте: здесь отправить нельзя.'},
  he: {title: 'לוח בקרה', theme: 'ערכת נושא בהירה או כהה, רק בטלפון הזה', space: 'אחסון', of: 'מתוך', gb: 'GB', week: 'MP3 ב-7 ימים', all: 'MP3 בסך הכול', made: 'המרות', today: 'היום',
    people: 'משתמשים', nobody: 'אין עדיין אף אחד. הוסיפו מספר ראשון בכפתור הפלוס.', shut: 'סגירה', you: 'מנהל', waiting: 'עוד לא הצטרף', last: 'אחרון {d}', never: 'אין עדיין הורדות',
    add: 'הוספת מספר', name: 'שם או הערה', withLink: 'ליצור גם קישור אישי', addButton: 'הוספה לרשימה',
    saveNote: 'שינוי השם', link: 'יצירת קישור אישי', remove: 'הסרה', undo: 'ביטול', free: 'שחרור מחסימה',
    access: 'גישה', stopped: 'חסום', black: 'רשימה שחורה', tried: 'אין גישה', empty: 'ריק.', who: 'מי', inWeek: '7 ימים', inAll: 'סך הכול', times: 'פעמים', lastOne: 'אחרון', firstOne: 'ראשון {d}',
    more: 'השורות הבאות', first: 'חזרה לשורות הראשונות', rows: 'שורות {a}–{b} מתוך {z}', cancelLink: 'ביטול הקישור', linked: 'יש קישור', willUnlink: 'הקישור יבוטל', willAdd: 'יתווסף', willAddLink: 'יתווסף, עם קישור', willNote: 'שם חדש: {x}', willLink: 'הקישור יגיע לצ׳אט', willRemove: 'יוסר ויאבד גישה', willFree: 'ישוחרר מחסימה',
    back: 'חזרה לרשימות', earlier: 'מוקדם יותר', newest: 'אל האחרונות', whole: 'הקובץ המלא', piece: 'קטע', trash: 'הסרה: {x}', keep: 'להשאיר: {x}',
    features: 'אפשרויות', onAll: 'פועל אצל כולם', offAll: 'כבוי אצל כולם חוץ ממך', willOn: 'יופעל אצל כולם', willOff: 'יכובה אצל כולם חוץ ממך',
    leave: 'לסגור בלי להחיל את השינויים?', send: 'החלת שינויים: {n}', none: 'אין עדיין שינויים', badNumber: 'זה לא נראה כמו מספר טלפון.', twice: 'המספר כבר ברשימה.', many: 'עד {n} שינויים בבת אחת. החילו קודם את אלה.',
    full: 'זה כבר לא נכנס יחד עם השאר. החילו קודם את השינויים הקודמים ואז הוסיפו את זה.', long: 'השם ארוך מדי. קצרו אותו.',
    sent: 'נשלח לבוט.', failed: 'לא נשלח. סגרו את הדף ופתחו אותו שוב מהכפתור בבוט.',
    badLink: 'אין מה להציג. פתחו את הדף מהכפתור בבוט.', outside: 'פתחו את הדף מהכפתור בבוט: מכאן אי אפשר לשלוח.'},
};
// What the admin can switch on and off for everyone else: [name, what it does]. A new one goes to the end, here and in the bot's features.py.
const CARDS = [
  {en: ['Saved searches', 'Keeps what people search for and pick for 90 days, to find the right songs more accurately later. While this is off, people are not told about it.'],
    ru: ['Запись поисков', 'Хранит запросы и выбор песен 90 дней, чтобы потом точнее подбирать песни. Пока выключено, люди не получают сообщений о записи.'],
    he: ['שמירת חיפושים', 'שומר את החיפושים ואת הבחירות 90 יום, כדי לדייק בהמשך בבחירת השירים. כל עוד זה כבוי, אנשים לא מקבלים על זה הודעות.']},
];
(async () => {
  const MOST = 20, ROOM = 39;      // bytes: a link to a bot holds 64 characters, 11 of them are the mark and the code
  const asBot = new URLSearchParams(location.search).get('b') || '', bot = /^[A-Za-z][A-Za-z0-9_]{1,28}bot$/i.test(asBot) ? asBot : '';
  const asked = new URLSearchParams(location.search).get('l') || '';
  const lang = Object.hasOwn(TEXTS, asked) ? asked : 'en';
  const t = (key, words = {}) => TEXTS[lang][key].replace(/\{(\w)\}/g, (_, k) => words[k]);
  const get = id => document.getElementById(id);
  const app = window.Telegram && window.Telegram.WebApp;
  const inside = Boolean(app && app.platform && app.platform !== 'unknown');

  function make(tag, name, text) {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text !== undefined) el.textContent = text;      // never as HTML: names come from other people
    return el;
  }
  const phone = n => '\u2066+' + n + '\u2069';
  const apart = name => '\u2068' + name + '\u2069';      // a name in another direction must not mix up the line
  const day = s => new Date(s * 1000).toLocaleDateString(lang, {day: 'numeric', month: 'short'}).replace(/\.$/, '');

  async function read() {
    const packed = /[#&?]p=([A-Za-z0-9_-]+)/.exec(location.hash);
    if (!packed) return null;
    try {
      const bytes = Uint8Array.from(atob(packed[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const plain = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
      const d = JSON.parse(await new Response(plain).text());
      if (!d.k) {       // the bot before paging
        const sum = (i, own) => d.p.reduce((n, p) => n + p[i], own), rows = d.p.length + d.x.length + d.q.length;
        Object.assign(d, {k: [d.p.length, d.p.filter(p => p[2]).length, d.x.length, d.q.length], w: [sum(3, d.a[0]), sum(4, d.a[1])],
          b: Math.max(0, ...d.p.map(p => p[3])), o: 0, e: rows, z: rows, q: d.q.map(([name, nick, number, count, last]) => ['', name, nick, number, last, count, last])});
      }
      return Array.isArray(d.p) && (Array.isArray(d.d) || Array.isArray(d.x) && Array.isArray(d.q)) && typeof d.n === 'string' ? d : null;
    } catch { return null; }
  }

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  get('name').placeholder = t('name');

  const data = await read();
  const changes = {add: new Map(), note: new Map(), link: new Set(), unlink: new Set(), del: new Set(), free: new Set(), set: new Map()};
  let open = '', sent = false, note = '';
  const total = () => Object.values(changes).reduce((n, c) => n + c.size, 0);

  function button(text, act, name) {
    const el = make('button', name, text);
    el.type = 'button';
    el.addEventListener('click', act);
    return el;
  }
  // One change more, unless there are too many already. Every change can be undone until it is sent.
  function change(act, more = true) {
    if (sent) return false;
    note = more && !bot && total() >= MOST ? t('many', {n: MOST}) : '';
    const before = Object.entries(changes).map(([k, c]) => [k, c instanceof Map ? new Map(c) : new Set(c)]), size = bot && pack(list()).length;
    if (!note) act();
    if (bot && pack(list()).length > Math.max(ROOM, size)) {     // does not fit in the link: put everything back
      for (const [k, c] of before) changes[k] = c;
      note = t(size ? 'full' : 'long');
    }
    draw();
    return !note;
  }

  const list = () => [...[...changes.add].map(([number, {name, link}]) => ['add', number, name, link]),
    ...[...changes.note].map(([number, name]) => ['note', number, name]),
    ...[...changes.set].map(([place, on]) => ['set', place, on]),
    ...['link', 'unlink', 'del', 'free'].flatMap(k => [...changes[k]].map(x => [k, x]))];

  // The same packing is read by the bot, panel.py. Latin, Russian and Hebrew letters take one byte each.
  const LETTERS = [...Array(64).keys()].map(i => String.fromCharCode(0x410 + i)).join('') + 'Ёё' + [...Array(27).keys()].map(i => String.fromCharCode(0x5D0 + i)).join('');
  const KINDS = {add: 1, note: 2, del: 3, link: 4, unlink: 5, free: 6, turn: 7, past: 8, set: 9};
  function pack(rows) {
    const out = [];
    const number = (x, n) => { for (let i = n - 1; i >= 0; i--) out.push(Number(BigInt(x) >> BigInt(8 * i) & 255n)); };
    const named = (kind, flags, middle, name) => {
      const short = [...name].map(c => c >= ' ' && c <= '~' ? c.charCodeAt(0) : LETTERS.includes(c) ? 128 + LETTERS.indexOf(c) : -1);
      const wide = short.includes(-1), bytes = wide ? [...new TextEncoder().encode(name)] : short;
      out.push(KINDS[kind] + flags + (wide ? 64 : 0));
      middle();
      out.push(Math.min(bytes.length, 255), ...bytes);
    };
    for (const [kind, x, name, link] of rows) {
      if (kind === 'add') {
        const digits = x.replace(/[^0-9]/g, ''), even = digits + (digits.length % 2 ? '0' : '');
        named(kind, (link ? 16 : 0) + (x.startsWith('+') ? 32 : 0), () => {
          out.push(digits.length);
          for (let i = 0; i < even.length; i += 2) out.push(parseInt(even.slice(i, i + 2), 16));
        }, name);
      } else if (kind === 'note') named(kind, 0, () => number(x, 5), name);
      else {
        out.push(KINDS[kind]);
        if (kind === 'turn') { out.push('pxqd'.indexOf(x)); number(name, 2); }
        else if (kind === 'set') out.push(x, name ? 1 : 0);
        else if (kind === 'past') { number(x, 5); number(name, 5); }
        else number(x, 5);
      }
    }
    return out;
  }
  // Telegram for Android minimizes the page as soon as it opens the bot's chat, and a minimized page cannot close itself.
  // It opens the chat at once when it remembers the bot's name, so the name comes in a new mix of capital and small letters
  // (they mean the same bot): Telegram then asks its server first, and the page closes in the meantime.
  const mixed = name => name.replace(/[a-z]/gi, x => Math.random() < .5 ? x.toLowerCase() : x.toUpperCase());
  function toBot(rows, before) {
    if (!bot) return app.sendData('p1:' + data.n + ':' + before);
    const packed = btoa(String.fromCharCode(...pack(rows))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    app.openTelegramLink('https://t.me/' + mixed(bot) + '?start=p1-' + data.n + packed);
    app.close();
  }
  const clean = name => name.replace(/\p{C}/gu, '').trim();       // the bot drops invisible characters too

  // What the page has already shown of everybody's conversions stays in this phone's browser storage, so the bot sends only what is missing.
  // {number: [[key, video, title, length, from, to, key of the next older one or 0], …]}, newest first. The key is the time in seconds;
  // conversions made before the bot kept the time have small keys. Those are not taken from the storage: the bot has found their time since,
  // so the same conversion would stand there twice. Without storage the page shows only what came in the address.
  const DATED = 1e9, FIRST_DAY = new Date(2027, 0, 1, 12) / 1000, KEPT = 2000, STORE = 'yt2mp3-history:' + bot.toLowerCase();
  let past = {};
  function keep() {
    try { localStorage.setItem(STORE, JSON.stringify(past)); } catch { /* full or switched off */ }
  }
  function remember() {
    if (!Array.isArray(data.h)) return;
    try { past = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { past = {}; }
    if (typeof past !== 'object' || Array.isArray(past)) past = {};
    if (data.p.length >= data.k[0]) for (const number of Object.keys(past)) if (!data.p.some(p => p[0] === number)) delete past[number];
    data.p.forEach(([number], i) => {
      const [top, groups, next] = data.h[i] || [0, [], 0], fresh = [], before = data.f && data.f[0] === number ? data.f[1] : 0;
      for (const [video, title, length, ...rows] of groups) {
        if (!/^[\w-]{11}$/.test(video)) continue;
        for (const [from, to, ago] of rows) fresh.push([ago < 0 ? -ago : data.t - ago, video, String(title), length, from, to, 0]);
      }
      fresh.forEach((x, n) => { x[6] = n + 1 < fresh.length ? fresh[n + 1][0] : next; });
      const all = new Map((Array.isArray(past[number]) ? past[number] : []).filter(x => x[0] >= DATED && x[0] <= top).map(x => [x[0], x]));
      if (before && all.has(before)) all.get(before)[6] = fresh.length ? fresh[0][0] : next;
      for (const x of fresh) all.set(x[0], x);
      past[number] = [...all.values()].sort((x, y) => y[0] - x[0]).slice(0, KEPT);
      if (!past[number].length) delete past[number];
    });
    keep();
  }
  const clock = (s, long) => [...(long ? [Math.floor(s / 3600)] : []), Math.floor(s / 60) % (long ? 60 : 1e9), s % 60].map(x => String(x).padStart(2, '0')).join(':');
  const fullDay = s => new Date(s * 1000).toLocaleDateString(lang, {day: 'numeric', month: 'long', year: 'numeric'});

  function cover(video) {
    const box = make('span', 'cover'), img = make('img');        // the notes stay if there is no picture
    img.alt = '';
    img.width = img.height = 48;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => img.remove());
    img.addEventListener('load', () => { if (img.naturalWidth <= 120) img.remove(); });       // YouTube's grey stand-in for a deleted video
    img.src = 'https://i.ytimg.com/vi/' + video + '/mqdefault.jpg';
    box.append(icon('notes'), img);
    return box;
  }

  function history(number, i) {
    const box = make('div', 'box'), list = past[number] || [], top = data.h[i] ? data.h[i][0] : 0;
    const ask = (text, key) => button(t(text), () => leave('', [['past', number, key]]), 'ask');
    if (!top) box.append(make('p', 'sub none', t('never')));
    if (top && (!list.length || list[0][0] !== top)) box.append(ask(list.length ? 'newest' : 'earlier', 0));
    let shownDay = '', shownVideo = '';
    list.forEach(([key, video, title, length, from, to, next], n) => {
      const date = fullDay(key >= DATED ? key : FIRST_DAY);       // rows without a time: all made on the day the bot began to keep them
      if (date !== shownDay) { box.append(make('h4', 'day', date)); shownVideo = ''; }
      shownDay = date;
      if (video !== shownVideo) {
        const url = 'https://youtu.be/' + video, link = make('a', 'video');
        link.href = url;
        link.rel = 'noreferrer';
        const words = make('span', 'words');
        words.append(make('b', '', apart(title)), make('span', 'sub', '\u2066youtu.be/' + video + '\u2069'));
        link.append(cover(video), words);
        link.addEventListener('click', e => { if (inside) { e.preventDefault(); app.openLink(url); } });       // the page stays open
        box.append(link);
      }
      shownVideo = video;
      const row = make('div', 'made'), long = length >= 3600;
      row.append(make('span', 'kind', t(from === 0 && to === length ? 'whole' : 'piece')),
        make('span', 'span', '\u2066' + clock(from, long) + '–' + clock(to, long) + ' (' + clock(to - from, long) + ')\u2069'),
        make('span', 'sub', key >= DATED ? hour(key) : ''));
      box.append(row);
      if (next > (n + 1 < list.length ? list[n + 1][0] : 0)) { box.append(ask('earlier', key)); shownVideo = ''; }     // the bot has more in between
    });
    return box;
  }

  const ICONS = {notes: 'M9 17.5V6.5l10-2v11M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
    trash: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5', undo: 'M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3'};
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', ICONS[name]);
    svg.append(path);
    return svg;
  }
  const remove = number => change(() => {
    changes.note.delete(number);
    changes.link.delete(number);
    changes.unlink.delete(number);
    changes.del.add(number);
  }, !changes.note.has(number) && !changes.link.has(number) && !changes.unlink.has(number));

  function marks(number) {
    if (changes.del.has(number)) return [t('willRemove')];
    return [changes.note.has(number) && t('willNote', {x: changes.note.get(number)}), changes.link.has(number) && t('willLink'),
      changes.unlink.has(number) && t('willUnlink')].filter(Boolean);
  }
  function about([number, name, joined, , , last, linked, me]) {       // me: the admin, whose number here is the ID
    const who = make('b');
    who.append(make('i', 'dot' + (joined ? ' on' : '')), me ? t('you') : name ? apart(name) : phone(number));
    return [who, ...(name && !me ? [make('span', 'sub', phone(number))] : []),
      make('span', 'sub', !joined ? t('waiting') + (linked ? ' · ' + t('linked') : '') : last ? t('last', {d: day(last)}) : t('never'))];
  }

  // One row of the list. The bin works right from it, the rest of the row opens the person's own page.
  function person(p, most) {
    const [number, name, joined, week, all, , , me] = p, gone = changes.del.has(number), said = marks(number);
    const card = make('tbody', 'person' + (gone ? ' gone' : '') + (said.length ? ' changed' : '')), row = make('tr', 'line');
    const head = button('', () => turn(number), 'head');
    head.append(...about(p));
    if (joined) {
      const rail = make('span', 'rail'), fill = make('i');
      fill.style.width = (most ? 100 * week / most : 0) + '%';
      rail.append(fill);
      head.append(rail);
    }
    for (const m of said) head.append(make('span', 'mark', m));
    const cell = make('td'), act = make('td', 'bin');
    cell.append(head);
    const bin = button('', () => gone ? change(() => changes.del.delete(number), false) : remove(number), gone ? '' : 'red');
    bin.append(icon(gone ? 'undo' : 'trash'));
    bin.setAttribute('aria-label', t(gone ? 'keep' : 'trash', {x: name || '+' + number}));
    if (!me) act.append(bin);       // the admin cannot be removed
    row.append(cell, make('td', 'count', joined ? week : '–'), make('td', 'count', joined ? all : '–'), act);
    row.addEventListener('click', e => { if (!head.contains(e.target) && !act.contains(e.target)) turn(number); });      // the numbers open the page too
    card.append(row);
    return card;
  }

  // The person's own page: who it is, what can be changed and the conversions by days.
  function personPage(p) {
    const [number, , joined, week, all, , linked] = p, gone = changes.del.has(number), said = marks(number);
    const top = make('div', 'box' + (gone ? ' gone' : '') + (said.length ? ' changed' : '')), head = make('div', 'whole');
    head.append(...about(p), ...said.map(m => make('span', 'mark', m)));
    top.append(head);
    if (joined) {
      const sums = make('dl');
      for (const [key, n] of [['week', week], ['all', all]]) {
        const one = make('div');
        one.append(make('dt', '', t(key)), make('dd', '', n));
        sums.append(one);
      }
      top.append(sums);
    } else if (!gone) {
      const field = make('input');
      field.maxLength = 64;
      field.placeholder = t('name');
      field.setAttribute('aria-label', t('name'));
      field.value = changes.note.get(number) || '';
      const on = changes.link.has(number), off = changes.unlink.has(number);
      top.append(field, button(t('saveNote'), () => {
        const value = clean(field.value);
        change(() => value ? changes.note.set(number, value) : changes.note.delete(number), Boolean(value) && !changes.note.has(number));
      }), button(t(on ? 'undo' : 'link'), () => change(() => {
        if (on) changes.link.delete(number);
        else { changes.link.add(number); changes.unlink.delete(number); }
      }, !on && !changes.unlink.has(number))));
      if (linked) top.append(button(t(off ? 'undo' : 'cancelLink'), () => change(() => {
        if (off) changes.unlink.delete(number);
        else { changes.unlink.add(number); changes.link.delete(number); }
      }, !off && !changes.link.has(number))));
    }
    return [top, ...(joined && Array.isArray(data.h) ? [history(number, data.p.indexOf(p))] : [])];
  }
  let listAt = 0;
  function turn(number) {      // '' goes back to the lists, to the same place
    if (number) listAt = scrollY;
    open = number;
    draw();
    scrollTo(0, number ? 0 : listAt);
  }

  const hour = s => new Date(s * 1000).toLocaleTimeString(lang, {hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});

  // The tabs with a table. Changes wait in all of them until they are applied together.
  // d: who came without access. The bot of the previous version sends two lists instead, x: the blocked ones, q: who tried.
  const TABS = {p: [0, ['who', 'inWeek', 'inAll', '']],
    ...(data && data.d ? {d: [3, ['who', 'times', 'lastOne']]} : {x: [2, ['who', 'lastOne', '']], q: [3, ['who', 'times', 'lastOne']]})};
  const share = (n, all) => '\u2066' + n + ' / ' + all + '\u2069';
  // The switches of the admin, in the order of NAMES in the bot's features.py. A bot without switches sends no v: then there is no such tab.
  const FEATURES = CARDS.slice(0, Array.isArray(data && data.v) ? data.v.length : 0);
  const SHOWN = [...Object.keys(TABS), ...(FEATURES.length ? ['s'] : [])];
  function switches() {
    get('pane-s').replaceChildren(...FEATURES.map((words, i) => {
      const [name, about] = words[lang], waits = changes.set.has(i), on = waits ? changes.set.get(i) : Boolean(data.v[i]);
      const card = button('', () => change(() => waits ? changes.set.delete(i) : changes.set.set(i, !on), !waits), 'box switch' + (waits ? ' changed' : ''));
      const text = make('span', 'words'), rail = make('span', 'toggle');
      text.append(make('b', '', name), make('span', 'about', about), make('span', waits ? 'mark' : 'sub', t(waits ? on ? 'willOn' : 'willOff' : on ? 'onAll' : 'offAll')));
      card.setAttribute('role', 'switch');
      card.setAttribute('aria-checked', String(on));
      rail.append(make('i'));
      card.append(text, rail);
      return card;
    }));
    get('tab-s').querySelector('b').textContent = share(FEATURES.filter((_, i) => data.v[i]).length, FEATURES.length);
  }
  let shown = 'p';
  function plus() {      // adds a number, so it is only over the list of people
    get('plus').hidden = shown !== 'p' || Boolean(open) || sent;
    get('back').hidden = get('person').hidden;      // the way back to the lists, only on a person's own page
    document.body.classList.toggle('plus', !get('plus').hidden);
    document.body.classList.toggle('back', !get('back').hidden);
  }
  function show(tab) {
    shown = tab;
    plus();
    for (const k of SHOWN) {
      get('tab-' + k).setAttribute('aria-selected', String(k === tab));
      get('tab-' + k).tabIndex = k === tab ? 0 : -1;
      get('pane-' + k).hidden = k !== tab;
    }
  }
  function tabs() {
    SHOWN.forEach((k, i) => {
      get('tab-' + k).hidden = false;
      get('tab-' + k).addEventListener('click', () => show(k));
      get('tab-' + k).addEventListener('keydown', e => {
        const step = {ArrowRight: 1, ArrowLeft: -1}[e.key];
        if (!step) return;
        const next = SHOWN[(i + (lang === 'he' ? -step : step) + SHOWN.length) % SHOWN.length];
        show(next);
        get('tab-' + next).focus();
      });
    });
    Object.keys(TABS).forEach((k, i) => {
      const [total, columns] = TABS[k], row = make('tr'), here = Array.isArray(data.o) ? data.o[i] : 0;
      row.append(...columns.map(c => make('th', '', c && t(c))));
      get('pane-' + k).querySelector('thead').append(row);
      get('tab-' + k).querySelector('b').textContent = k === 'd' ? share(data.k[2], data.k[3]) : k === 'p' ? share(data.k[1], data.k[0]) : data.k[total];      // blocked / all who tried, joined / all on the list
      // A long list does not fit in one address: the bot answers with a new button for the next rows of this tab.
      const end = here + data[k].length, pager = get('pane-' + k).querySelector('.pager');
      if (!Array.isArray(data.o) || (!here && end >= data.k[total])) return;
      pager.append(make('span', 'sub', t('rows', {a: here + 1, b: end, z: data.k[total]})));
      if (end < data.k[total]) pager.append(button(t('more'), () => leave('from:' + k + ':' + end, [['turn', k, end]])));
      if (here) pager.append(button(t('first'), () => leave('from:' + k + ':0', [['turn', k, 0]])));
      pager.hidden = false;
    });
    show(SHOWN.includes(data.g) ? data.g : 'p');
  }

  function draw() {
    const most = data.b;
    const line = (name, cells) => {
      const body = make('tbody', name), row = make('tr');
      row.append(...cells.map(([kind, ...inside]) => { const cell = make('td', kind); cell.append(...inside); return cell; }));
      body.append(row);
      return body;
    };
    const fresh = [...changes.add].map(([number, {name, link}]) => line('changed', [
      ['', make('b', '', name ? apart(name) : '\u2066' + number + '\u2069'), make('span', 'sub', name ? '\u2066' + number + '\u2069' : ''), make('span', 'mark', t(link ? 'willAddLink' : 'willAdd'))],
      ['act', button(t('undo'), () => change(() => changes.add.delete(number), false))]]));
    for (const body of fresh) body.querySelector('.act').colSpan = 3;
    const at = (id, name, nick, number) => {
      const rows = [name && apart(name), nick && apart('@' + nick), number && phone(number), '\u2066ID ' + id + '\u2069'].filter(Boolean);
      return [make('b', '', rows[0]), ...rows.slice(1).map(x => make('span', 'sub', x))];
    };
    const fill = (tab, bodies, empty) => {
      const table = get('pane-' + tab).querySelector('table'), none = get('pane-' + tab).querySelector('.none');
      for (const old of [...table.tBodies]) old.remove();
      table.append(...bodies);
      table.hidden = !bodies.length;
      none.hidden = Boolean(bodies.length);
      none.textContent = empty;
    };
    fill('p', [...fresh, ...data.p.map(p => person(p, most))], t('nobody'));
    const tried = ([id, name, nick, number, last, count, first], ...more) => [
      ['', ...at(id, name, nick, number), ...(first && first < last ? [make('span', 'sub', t('firstOne', {d: day(first)}))] : [])],
      ['count', count ?? '–'], ['date', ...(last ? [day(last), make('span', 'sub', hour(last))] : ['–'])], ...more];
    if (data.d) fill('d', data.d.map(x => {
      const [id] = x, on = changes.free.has(id), body = line(on ? 'changed' : '', tried(x));
      if (!x[7]) return body;
      const row = make('tr', 'stop'), cell = make('td'), box = make('div');       // a line of its own: the button does not squeeze the numbers
      cell.colSpan = 3;
      box.append(make('span', on ? 'mark' : 'red', t(on ? 'willFree' : 'stopped')), button(t(on ? 'undo' : 'free'), () => change(() => on ? changes.free.delete(id) : changes.free.add(id), !on)));
      cell.append(box);
      row.append(cell);
      body.append(row);
      return body;
    }), t('empty'));
    else fill('x', data.x.map(([id, name, nick, number, last]) => {
      const on = changes.free.has(id);
      return line(on ? 'changed' : '', [['', ...at(id, name, nick, number), ...(on ? [make('span', 'mark', t('willFree'))] : [])], ['date', last ? day(last) : ''],
        ['act', button(t(on ? 'undo' : 'free'), () => change(() => on ? changes.free.delete(id) : changes.free.add(id), !on))]]);
    }), t('empty'));
    if (data.q) fill('q', data.q.map(x => line('', tried(x))), t('empty'));
    if (FEATURES.length) switches();
    const one = data.p.find(p => p[0] === open);
    get('person').replaceChildren(...(one ? personPage(one) : []));
    get('person').hidden = !one;
    get('lists').hidden = Boolean(one);
    const n = total();
    guard();
    get('send').textContent = n ? t('send', {n}) : t('none');
    get('send').disabled = !n || !inside || sent;
    plus();
    const adding = get('adding').open;
    get('wrong').textContent = adding ? note : '';
    get('status').textContent = sent ? t('sent') : !adding && note || (inside ? '' : t('outside'));
  }

  // The cross closes the page. Telegram asks first while there are changes that were not applied.
  let guarded = false;
  function guard() {
    const want = total() > 0 && !sent;
    if (!inside || want === guarded || !app.isVersionAtLeast('6.2')) return;
    guarded = want;
    if (want) app.enableClosingConfirmation();
    else app.disableClosingConfirmation();
  }

  // Close the page, telling the bot what to show next. Changes that were not applied are lost, so ask first.
  function leave(next, rows) {
    if (sent || !inside) return;
    const go = () => {
      if (sent) return;
      sent = true;
      guard();
      try { toBot(rows, next); } catch { app.close(); }
    };
    if (total() && app.isVersionAtLeast('6.2')) app.showConfirm(t('leave'), yes => { if (yes) go(); });
    else go();
  }

  function start() {
    const gb = mb => (mb / 1024).toLocaleString(lang, {maximumFractionDigits: 1});
    const [used, limit] = data.c;
    get('used').textContent = gb(used) + ' ' + t('gb');
    get('limit').textContent = t('of') + ' ' + gb(limit);
    get('part').setAttribute('stroke-dasharray', Math.min(1000, 1000 * used / limit) + ' 2000');
    get('week').textContent = data.w[0];
    get('all').textContent = data.w[1];
    get('today').textContent = data.w[2];
    get('today').parentElement.hidden = data.w[2] === undefined;      // the bot of the previous version does not send it
    tabs();
    remember();
    if (data.f) open = data.f[0];       // the button came for this person's earlier conversions
    // The bot of the previous version pages all three lists together.
    if (typeof data.o === 'number' && (data.o || data.e < data.z)) {
      get('rows').textContent = t('rows', {a: data.o + 1, b: data.e, z: data.z});
      if (data.e < data.z) get('pages').append(button(t('more'), () => leave('from:' + data.e)));
      if (data.o) get('pages').append(button(t('first'), () => leave('from:0')));
      get('pages').hidden = false;
    }
    const adding = get('adding');
    get('plus').setAttribute('aria-label', t('add'));
    get('back').setAttribute('aria-label', t('back'));
    get('back').addEventListener('click', () => turn(''));
    get('shut').setAttribute('aria-label', t('shut'));
    get('plus').addEventListener('click', () => { note = ''; draw(); adding.showModal(); });
    get('shut').addEventListener('click', () => adding.close());
    adding.addEventListener('click', e => { if (e.target === adding) adding.close(); });      // a tap outside the window
    adding.addEventListener('close', () => { note = ''; draw(); });
    get('add').addEventListener('submit', e => {
      e.preventDefault();
      const number = get('number').value.trim(), digits = number.replace(/\D/g, '');
      const same = n => n.replace(/\D/g, '').slice(-9) === digits.slice(-9);
      if (digits.length < 8 || digits.length > 17) { note = t('badNumber'); return draw(); }
      if (data.p.some(p => !p[7] && same(p[0])) || [...changes.add.keys()].some(same)) { note = t('twice'); return draw(); }
      if (!change(() => changes.add.set(number, {name: clean(get('name').value), link: get('link').checked}))) return;
      get('number').value = get('name').value = '';
      get('number').blur();
      adding.close();
    });
    get('send').addEventListener('click', () => {
      if (sent || !total() || !inside) return;
      const rows = list();
      sent = true;
      guard();
      try {
        toBot(rows, JSON.stringify(rows));
        for (const number of changes.del) delete past[number];
        if (changes.del.size) keep();
      } catch { sent = false; note = t('failed'); }
      draw();
    });
    document.querySelector('main').hidden = document.querySelector('footer').hidden = false;
    draw();
  }

  // The sky: stars at night, clouds by day, the same as on the page with the arc.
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
      color.forEach((one, i) => g.addColorStop(i / 2, 'rgba(' + one + ')'));
      c.fillStyle = g;
      c.fillRect(-r, -r, 2 * r, 2 * r);
      c.restore();
    };
    const back = c.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, dark ? '#070a16' : '#a9d3f5');
    back.addColorStop(1, dark ? '#151b33' : '#eaf5fd');
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    if (dark) {
      const haze = ['58,47,107,.6', '58,47,107,.3', '58,47,107,0'];
      blob(w * .9, h * .25, w * .6, haze, .8);
      blob(w * .1, h * .8, w * .7, haze, .7);
      for (let i = Math.round(w * h / 1900); i > 0; i--) {
        const x = random() * w, y = random() * h, r = .4 + random() * .8, light = .35 + random() * .65, big = random() < .07;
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
          blob(x * w + dx * s, y * h + dy * s, r * s, white, .75);
      }
    }
  }
  window.addEventListener('resize', paint);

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
    get('theme').setAttribute('aria-label', t('theme'));
    get('theme').hidden = false;
    get('theme').addEventListener('click', () => {
      const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      try {
        if (next === app.colorScheme) localStorage.removeItem(THEME);      // Telegram's own theme again
        else localStorage.setItem(THEME, next);
      } catch { /* no storage: nothing to switch */ }
      theme();
    });
  }
  paint();
  if (data) start();
  else get('status').textContent = t('badLink');
})();
