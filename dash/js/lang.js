/* שפה: ?lang=en מעביר את הדשבורדים לאנגלית. כל טקסט נכתב כ-_t('עברית','English'). */
window.LANG = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'he';
window._t = (he, en) => LANG === 'en' ? en : he;
document.documentElement.lang = LANG;
document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
document.title = _t('דשבורד', 'Dashboard');
/* בתוך העולם יש כבר כפתור חזרה בראש החלון */
if (parent !== window) document.documentElement.classList.add('embedded');
