'use strict';
// Opens the phone's own list of apps for an invitation link of one bot. The link comes after # in the address,
// so it never reaches the web server. Anything that is not a link of that bot is refused.
const BOT = '6f183347b3e9ba8d259a283b81d7ccda209bc72e0c7753df13db3402ae5558f4';      // SHA-256 of the bot's name
const TEXTS = {
  en: {share: 'Share', hint: 'Tap to choose an app', copied: 'Copied. Paste it in any app.',
    bad: 'The link is incomplete. Open this page with the button in the bot.', failed: 'Could not share. Use the copy button in the bot.'},
  ru: {share: 'Поделиться', hint: 'Нажмите, чтобы выбрать приложение', copied: 'Скопировано. Вставьте в любое приложение.',
    bad: 'Ссылка неполная. Откройте страницу кнопкой в боте.', failed: 'Не получилось. Скопируйте ссылку кнопкой в боте.'},
  he: {share: 'שיתוף', hint: 'לחצו כדי לבחור אפליקציה', copied: 'הועתק. הדביקו בכל אפליקציה.',
    bad: 'הקישור לא שלם. פתחו את הדף מהכפתור בבוט.', failed: 'השיתוף נכשל. העתיקו את הקישור בכפתור שבבוט.'},
};
(async () => {
  const asked = new URLSearchParams(location.search).get('l') || '', lang = Object.hasOwn(TEXTS, asked) ? asked : 'en', text = TEXTS[lang];
  const button = document.getElementById('share'), status = document.getElementById('status');
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  document.title = button.textContent = text.share;

  const parts = /^#([A-Za-z0-9_]{5,32})\.([A-Za-z0-9_-]{32})$/.exec(location.hash);
  let ours = false;
  try {
    const sum = parts && await crypto.subtle.digest('SHA-256', new TextEncoder().encode(parts[1]));
    ours = Boolean(sum) && Array.from(new Uint8Array(sum), b => b.toString(16).padStart(2, '0')).join('') === BOT;
  } catch { /* stays refused */ }
  if (!ours) {
    status.textContent = text.bad;
    return;
  }
  const url = 'https://t.me/' + parts[1] + '?start=' + parts[2];
  status.textContent = text.hint;
  button.disabled = false;
  button.addEventListener('click', async () => {
    // Looked up on the tap: Telegram's own browser adds navigator.share after the page has loaded.
    const can = typeof navigator.share === 'function';
    try {
      if (can) {
        await navigator.share({url});
      } else {
        await navigator.clipboard.writeText(url);
        status.textContent = text.copied;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;      // the person closed the list
      status.textContent = text.failed;
    }
  });
})();
