'use strict';
// The bot's people page. The list arrives in the address after #, which a browser does not send to any server.
// Changes are collected here and go to the bot together through Telegram.WebApp.sendData; the bot checks all of them again.
const TEXTS = {
  en: {title: 'People', space: 'Storage', of: 'of', gb: 'GB', week: 'MP3 in 7 days', all: 'MP3 in all', joined: 'Joined',
    since: 'Counting since {d}. Your own downloads are included: {w} in 7 days, {a} in all.', notYet: 'Counting starts with the next MP3.',
    people: 'People', legend: '7 days / in all', nobody: 'Nobody yet. Add the first number below.', waiting: 'not joined yet', last: 'last {d}', never: 'no downloads yet',
    add: 'Add a number', name: 'Name or note', withLink: 'Also make a personal link', addButton: 'Add to the list',
    saveNote: 'Change the name', link: 'Make a personal link', remove: 'Remove', undo: 'Undo', free: 'Unblock',
    black: 'Blacklist', tried: 'Who tried without access', empty: 'Empty.', times: '{n} times',
    more: 'Next rows', first: 'Back to the first rows', rows: 'Rows {a}–{b} of {z}', cancelLink: 'Cancel the link', linked: 'has a link', willUnlink: 'the link will be cancelled', willAdd: 'will be added', willAddLink: 'will be added, with a link', willNote: 'new name: {x}', willLink: 'a link will come in the chat', willRemove: 'will be removed and lose access', willFree: 'will be unblocked',
    leave: 'Close without applying the changes?', send: 'Apply changes: {n}', none: 'No changes yet', badNumber: 'This does not look like a phone number.', twice: 'This number is already on the list.', many: 'Up to {n} changes at a time. Apply these first.',
    sent: 'Sent to the bot.', failed: 'Not sent. Close this page and open it again with the button in the bot.',
    badLink: 'Nothing to show. Open this page with the button in the bot.', outside: 'Open this page with the button in the bot: it cannot send from here.'},
  ru: {title: 'Люди', space: 'Память', of: 'из', gb: 'ГБ', week: 'MP3 за 7 дней', all: 'MP3 всего', joined: 'Вошли',
    since: 'Считаю с {d}. Ваши загрузки тоже входят: {w} за 7 дней, {a} всего.', notYet: 'Счёт начнётся со следующего MP3.',
    people: 'Люди', legend: '7 дней / всего', nobody: 'Пока никого. Добавьте первый номер ниже.', waiting: 'ещё не вошёл', last: 'последний {d}', never: 'загрузок пока нет',
    add: 'Добавить номер', name: 'Имя или заметка', withLink: 'Сразу сделать личную ссылку', addButton: 'Добавить в список',
    saveNote: 'Изменить имя', link: 'Сделать личную ссылку', remove: 'Убрать', undo: 'Отменить', free: 'Разблокировать',
    black: 'Чёрный список', tried: 'Кто пробовал без доступа', empty: 'Пусто.', times: 'раз: {n}',
    more: 'Следующие строки', first: 'К первым строкам', rows: 'Строки {a}–{b} из {z}', cancelLink: 'Отменить ссылку', linked: 'есть ссылка', willUnlink: 'ссылка будет отменена', willAdd: 'будет добавлен', willAddLink: 'будет добавлен, со ссылкой', willNote: 'новое имя: {x}', willLink: 'ссылка придёт в чат', willRemove: 'будет убран и потеряет доступ', willFree: 'будет разблокирован',
    leave: 'Закрыть, не применяя изменения?', send: 'Применить изменения: {n}', none: 'Изменений пока нет', badNumber: 'Это не похоже на номер телефона.', twice: 'Этот номер уже в списке.', many: 'За один раз до {n} изменений. Сначала примените эти.',
    sent: 'Отправлено боту.', failed: 'Не отправилось. Закройте страницу и откройте её снова кнопкой в боте.',
    badLink: 'Показать нечего. Откройте страницу кнопкой в боте.', outside: 'Откройте страницу кнопкой в боте: здесь отправить нельзя.'},
  he: {title: 'אנשים', space: 'אחסון', of: 'מתוך', gb: 'GB', week: 'MP3 ב-7 ימים', all: 'MP3 בסך הכול', joined: 'הצטרפו',
    since: 'הספירה מאז {d}. גם ההורדות שלכם כלולות: {w} ב-7 ימים, {a} בסך הכול.', notYet: 'הספירה תתחיל ב-MP3 הבא.',
    people: 'אנשים', legend: '7 ימים / סך הכול', nobody: 'אין עדיין אף אחד. הוסיפו מספר ראשון למטה.', waiting: 'עוד לא הצטרף', last: 'אחרון {d}', never: 'אין עדיין הורדות',
    add: 'הוספת מספר', name: 'שם או הערה', withLink: 'ליצור גם קישור אישי', addButton: 'הוספה לרשימה',
    saveNote: 'שינוי השם', link: 'יצירת קישור אישי', remove: 'הסרה', undo: 'ביטול', free: 'שחרור מחסימה',
    black: 'רשימה שחורה', tried: 'מי ניסה בלי גישה', empty: 'ריק.', times: '{n} פעמים',
    more: 'השורות הבאות', first: 'חזרה לשורות הראשונות', rows: 'שורות {a}–{b} מתוך {z}', cancelLink: 'ביטול הקישור', linked: 'יש קישור', willUnlink: 'הקישור יבוטל', willAdd: 'יתווסף', willAddLink: 'יתווסף, עם קישור', willNote: 'שם חדש: {x}', willLink: 'הקישור יגיע לצ׳אט', willRemove: 'יוסר ויאבד גישה', willFree: 'ישוחרר מחסימה',
    leave: 'לסגור בלי להחיל את השינויים?', send: 'החלת שינויים: {n}', none: 'אין עדיין שינויים', badNumber: 'זה לא נראה כמו מספר טלפון.', twice: 'המספר כבר ברשימה.', many: 'עד {n} שינויים בבת אחת. החילו קודם את אלה.',
    sent: 'נשלח לבוט.', failed: 'לא נשלח. סגרו את הדף ופתחו אותו שוב מהכפתור בבוט.',
    badLink: 'אין מה להציג. פתחו את הדף מהכפתור בבוט.', outside: 'פתחו את הדף מהכפתור בבוט: מכאן אי אפשר לשלוח.'},
};
(async () => {
  const MOST = 20;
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
      return Array.isArray(d.p) && Array.isArray(d.x) && Array.isArray(d.q) && typeof d.n === 'string' ? d : null;
    } catch { return null; }
  }

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  get('name').placeholder = t('name');

  const data = await read();
  const changes = {add: new Map(), note: new Map(), link: new Set(), unlink: new Set(), del: new Set(), free: new Set()};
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
    if (sent) return;
    note = more && total() >= MOST ? t('many', {n: MOST}) : '';
    if (!note) act();
    draw();
  }

  function person([number, name, joined, week, all, last, linked], most) {
    const gone = changes.del.has(number), marks = [];
    if (gone) marks.push(t('willRemove'));
    else {
      if (changes.note.has(number)) marks.push(t('willNote', {x: changes.note.get(number)}));
      if (changes.link.has(number)) marks.push(t('willLink'));
      if (changes.unlink.has(number)) marks.push(t('willUnlink'));
    }
    const card = make('div', 'person' + (gone ? ' gone' : '') + (marks.length ? ' changed' : ''));
    const head = button('', () => { open = open === number ? '' : number; draw(); }, 'head');
    head.setAttribute('aria-expanded', String(open === number));
    const line = make('span', 'line'), who = make('b');
    who.append(make('i', 'dot' + (joined ? ' on' : '')), name ? apart(name) : phone(number));
    line.append(who, make('span', 'count', joined ? '\u2066' + week + ' / ' + all + '\u2069' : ''));
    head.append(line, make('span', 'sub', (name ? phone(number) + ' · ' : '') + (!joined ? t('waiting') + (linked ? ' · ' + t('linked') : '') : last ? t('last', {d: day(last)}) : t('never'))));
    if (joined) {
      const rail = make('span', 'rail'), fill = make('i');
      fill.style.width = (most ? 100 * week / most : 0) + '%';
      rail.append(fill);
      head.append(rail);
    }
    for (const m of marks) head.append(make('span', 'mark', m));
    card.append(head);
    if (open === number) {
      const more = make('div', 'more');
      if (gone) more.append(button(t('undo'), () => change(() => changes.del.delete(number), false)));
      else {
        const field = make('input');
        field.maxLength = 64;
        field.placeholder = t('name');
        field.setAttribute('aria-label', t('name'));
        field.value = changes.note.get(number) || '';
        if (!joined) more.append(field, button(t('saveNote'), () => {
          const value = field.value.trim();
          change(() => value ? changes.note.set(number, value) : changes.note.delete(number), Boolean(value) && !changes.note.has(number));
        }));
        if (!joined) {
          const on = changes.link.has(number);
          const link = button(t(on ? 'undo' : 'link'), () => change(() => {
            if (on) changes.link.delete(number);
            else { changes.link.add(number); changes.unlink.delete(number); }
          }, !on && !changes.unlink.has(number)));
          more.append(link);
          if (linked) {
            const off = changes.unlink.has(number);
            more.append(button(t(off ? 'undo' : 'cancelLink'), () => change(() => {
              if (off) changes.unlink.delete(number);
              else { changes.unlink.add(number); changes.link.delete(number); }
            }, !off && !changes.link.has(number))));
          }
        }
        more.append(button(t('remove'), () => change(() => {
          changes.note.delete(number);
          changes.link.delete(number);
          changes.unlink.delete(number);
          changes.del.add(number);
        }, !changes.note.has(number) && !changes.link.has(number) && !changes.unlink.has(number)), 'red'));
      }
      card.append(more);
    }
    return card;
  }

  const when = s => new Date(s * 1000).toLocaleString(lang, {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  function draw() {
    const most = data.b;
    const fresh = [...changes.add].map(([number, {name, link}]) => {
      const card = make('div', 'box changed'), row = make('div', 'line'), left = make('div');
      left.append(make('b', '', name || '\u2066' + number + '\u2069'), make('div', 'sub', name ? '\u2066' + number + '\u2069' : ''), make('span', 'mark', t(link ? 'willAddLink' : 'willAdd')));
      const undo = button(t('undo'), () => change(() => changes.add.delete(number), false));
      undo.style.width = 'auto';
      row.append(left, undo);
      card.append(row);
      return card;
    });
    const list = [...data.p.map(p => person(p, most)), ...fresh];
    get('people').replaceChildren(...(list.length || data.k[0] ? list : [make('p', 'box sub', t('nobody'))]));
    const at = (id, name, nick, number) => [name && apart(name), nick && apart('@' + nick), number && phone(number), id && '\u2066ID ' + id + '\u2069'].filter(Boolean).join(' · ') || '?';
    get('black').replaceChildren(...data.x.map(([id, name, nick, number, last]) => {
      const row = make('div', 'row'), left = make('div', '', at(id, name, nick, number)), on = changes.free.has(id);
      left.append(make('div', 'sub', last ? when(last) : ''));
      if (on) left.append(make('span', 'mark', t('willFree')));
      row.append(left, button(t(on ? 'undo' : 'free'), () => change(() => on ? changes.free.delete(id) : changes.free.add(id), !on)));
      return row;
    }), ...(data.k[2] ? [] : [make('p', 'sub', t('empty'))]));
    get('tried').replaceChildren(...data.q.map(([id, name, nick, number, last, count, first]) => {
      const row = make('div', 'row'), left = make('div', '', at(id, name, nick, number));
      left.append(make('div', 'sub', t('times', {n: count}) + ' · ' + (first < last ? when(first) + ' – ' : '') + when(last)));
      row.append(left);
      return row;
    }), ...(data.k[3] ? [] : [make('p', 'sub', t('empty'))]));
    const n = total();
    guard();
    get('send').textContent = n ? t('send', {n}) : t('none');
    get('send').disabled = !n || !inside || sent;
    get('status').textContent = sent ? t('sent') : note || (inside ? '' : t('outside'));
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
  function leave(next) {
    if (sent || !inside) return;
    const go = () => {
      if (sent) return;
      sent = true;
      guard();
      try { app.sendData('p1:' + data.n + ':' + next); } catch { app.close(); }
    };
    if (total() && app.isVersionAtLeast('6.2')) app.showConfirm(t('leave'), yes => { if (yes) go(); });
    else go();
  }

  function start() {
    const gb = mb => (mb / 1024).toLocaleString(lang, {maximumFractionDigits: 1});
    const [used, limit] = data.c, [people, joined, black, tried] = data.k;
    get('used').textContent = gb(used) + ' ' + t('gb');
    get('limit').textContent = t('of') + ' ' + gb(limit);
    get('part').setAttribute('stroke-dasharray', Math.min(1000, 1000 * used / limit) + ' 2000');
    get('week').textContent = data.w[0];
    get('all').textContent = data.w[1];
    get('joined').textContent = '\u2066' + joined + ' / ' + people + '\u2069';
    get('since').textContent = data.s ? t('since', {d: day(data.s), w: data.a[0], a: data.a[1]}) : t('notYet');
    const part = (here, all) => here === all ? all : '\u2066' + here + ' / ' + all + '\u2069';
    get('blackCount').textContent = part(data.x.length, black);
    get('triedCount').textContent = part(data.q.length, tried);
    // A long list does not fit in one address: the bot answers with a new button for the next rows.
    if (data.o || data.e < data.z) {
      get('rows').textContent = t('rows', {a: data.o + 1, b: data.e, z: data.z});
      if (data.e < data.z) get('pages').append(button(t('more'), () => leave('from:' + data.e)));
      if (data.o) get('pages').append(button(t('first'), () => leave('from:0')));
      get('pages').hidden = false;
    }
    get('add').addEventListener('submit', e => {
      e.preventDefault();
      const number = get('number').value.trim(), digits = number.replace(/\D/g, '');
      const same = n => n.replace(/\D/g, '').slice(-9) === digits.slice(-9);
      if (digits.length < 8 || digits.length > 17) { note = t('badNumber'); return draw(); }
      if (data.p.some(p => same(p[0])) || [...changes.add.keys()].some(same)) { note = t('twice'); return draw(); }
      change(() => {
        changes.add.set(number, {name: get('name').value.trim(), link: get('link').checked});
        get('number').value = get('name').value = '';
        get('number').blur();
      });
    });
    get('send').addEventListener('click', () => {
      if (sent || !total() || !inside) return;
      const rows = [...[...changes.add].map(([number, {name, link}]) => ['add', number, name, link]),
        ...[...changes.note].map(([number, name]) => ['note', number, name]),
        ...['link', 'unlink', 'del', 'free'].flatMap(k => [...changes[k]].map(x => [k, x]))];
      sent = true;
      guard();
      try { app.sendData('p1:' + data.n + ':' + JSON.stringify(rows)); } catch { sent = false; note = t('failed'); }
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
  paint();
  if (data) start();
  else get('status').textContent = t('badLink');
})();
