'use strict';
// The bot's main mini app: what opens from the bot's profile. It says what the bot does and opens the chat with it.
// It sends nothing and keeps nothing. Of what Telegram gives it only the language and the theme are used, here on the phone.
// The bot's public name comes in the address of the page (b), which its owner sets in BotFather. Only the fingerprint stands here,
// so nobody can use this page to lead people to another bot.
const BOT = '6f183347b3e9ba8d259a283b81d7ccda209bc72e0c7753df13db3402ae5558f4';      // SHA-256 of the bot's name, as in share/share.js
const TEXTS = {
  en: {title: 'YouTube to MP3', where: 'Right in your Telegram chat', paste: 'Paste a link or type a song', part: 'Full track or your favorite part',
    get: 'Get your MP3', open: 'Open the chat'},
  ru: {title: 'YouTube в MP3', where: 'Прямо в чате Telegram', paste: 'Вставьте ссылку или название песни', part: 'Весь трек или любимая часть',
    get: 'Получите MP3', open: 'Открыть чат'},
  he: {title: 'YouTube ל-MP3', where: 'ישר בצ׳אט בטלגרם', paste: 'הדביקו קישור או כתבו שם של שיר', part: 'השיר המלא או הקטע האהוב עליכם',
    get: 'קבלו את ה-MP3', open: 'פתיחת הצ׳אט'},
};
(async () => {
  const get = id => document.getElementById(id);
  const app = window.Telegram && window.Telegram.WebApp;
  const inside = Boolean(app && app.platform && app.platform !== 'unknown');
  const user = inside && app.initDataUnsafe && app.initDataUnsafe.user;
  const code = String(user && user.language_code || '').slice(0, 2).toLowerCase().replace('iw', 'he');      // iw: the old code of Hebrew
  const lang = Object.hasOwn(TEXTS, code) ? code : 'en', text = TEXTS[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = text.title;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = text[el.dataset.t];

  // The marks of the disc, as on the page where a part is chosen.
  for (let i = 0; i <= 60; i++) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    if (i % 5 === 0) el.setAttribute('class', 'five');
    el.setAttribute('d', i % 5 ? 'M-154 0H-159' : 'M-152 0H-162');
    el.setAttribute('transform', 'rotate(' + (270 * i / 60 - 45) + ')');
    get('marks').appendChild(el);
  }

  // The sky: stars at night, clouds by day, the same as on the other pages.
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
    if (dark) {
      const haze = ['58,47,107,.6', '58,47,107,.3', '58,47,107,0'];
      blob(w * .9, h * .2, w * .6, haze, .8);
      blob(w * .1, h * .8, w * .7, haze, .7);
      const line = get('words').getBoundingClientRect();
      for (let i = Math.round(w * h / 1900); i > 0; i--) {
        const x = random() * w, y = random() * h, r = .4 + random() * .8, light = .35 + random() * .65, big = random() < .07;
        if (y > line.top + scrollY - 4 && y < line.bottom + scrollY + 4) continue;      // the words stay clean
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

  // The admin can look at the other theme on this phone, see people/app.js.
  const chosen = () => { try { const x = localStorage.getItem('yt2mp3-theme'); return x === 'dark' || x === 'light' ? x : ''; } catch { return ''; } };
  const theme = () => {
    const dark = inside ? (chosen() || app.colorScheme) === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
    if (inside && app.isVersionAtLeast('6.1')) app.setBackgroundColor(dark ? '#151b33' : '#eaf5fd');
    if (inside && app.isVersionAtLeast('6.9')) app.setHeaderColor(dark ? '#070a16' : '#a9d3f5');
    paint();
  };
  theme();
  if (inside) {
    app.ready();
    app.expand();
    app.onEvent('themeChanged', theme);
  }

  async function botName() {
    const name = new URLSearchParams(location.search).get('b') || '';
    if (!/^[A-Za-z][A-Za-z0-9_]{1,28}bot$/i.test(name)) return '';
    try {
      const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name));
      return Array.from(new Uint8Array(sum), b => b.toString(16).padStart(2, '0')).join('') === BOT ? name : '';
    } catch { return ''; }
  }
  const bot = await botName();
  // Telegram for Android minimizes the page as soon as it opens the chat, and a minimized page cannot close itself. A new mix of capital
  // and small letters makes Telegram ask its server first, and the page closes in the meantime: see people/app.js.
  const mixed = name => name.replace(/[a-z]/gi, x => Math.random() < .5 ? x.toLowerCase() : x.toUpperCase());
  get('open').hidden = !inside && !bot;
  paint();      // the button moved the words, and the stars keep away from them
  get('open').addEventListener('click', () => {
    if (!inside) { location.href = 'https://t.me/' + bot; return; }
    try { if (bot) app.openTelegramLink('https://t.me/' + mixed(bot)); } catch { /* an old app: at least the page closes */ }
    app.close();      // without a name this is all: the page closes to where it was opened from
  });
})();
