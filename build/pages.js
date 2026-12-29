/* בונה את מה שמנועי חיפוש וכלי שיתוף קוראים, מתוך content.js ו-content.en.js:
   הטקסט המלא והכותרות ב-index.html, העמוד האנגלי en/index.html, ו-sitemap.xml.
   להריץ אחרי כל שינוי בתוכן או ב-index.html:  node build/pages.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), at = p => path.join(root, p), read = p => fs.readFileSync(at(p), 'utf8').replace(/\r\n/g, '\n');
const SITE = 'https://uriir0n.github.io/';
const box = {};
vm.runInNewContext(read('content.js') + read('content.en.js') + ';out={he:DATA,en:{...DATA,...DATA_EN}}', box);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const TEXT = {
  he: {
    url: SITE, og: 'img/og.jpg?v=2', locale: 'he_IL', title: 'אורי עירון | Data & AI Automation Analyst',
    desc: 'אורי עירון, מהנדס תעשייה וניהול. בונה דשבורדים ב-Power BI, אוטומציות ב-Python וסוכני AI. אפשר להיכנס לדשבורדים ולשחק איתם.',
    intro: 'מהנדס תעשייה וניהול. כיום עובד באוניברסיטת אריאל ובונה דשבורדים, אוטומציות וסוכני AI. פתוח לתפקיד הבא באזור המרכז.',
    h: { dash: 'דשבורדים', proj: 'סוכנים וצ\'אטבוטים', brain: 'איך אני עובד עם AI', tools: 'כלים ואוטומציות', ctrl: 'בדיקות ובקרות', apps: 'פרויקטים אישיים', cert: 'הסמכות', skills: 'כלים וטכנולוגיות', contact: 'יצירת קשר' },
    other: ['en/', 'English']
  },
  en: {
    url: SITE + 'en/', og: 'img/og-en.jpg', locale: 'en_US', title: 'Uri Iron | Data & AI Automation Analyst',
    desc: 'Uri Iron, industrial engineer. Builds Power BI dashboards, Python automations and AI agents. Open the dashboards and play with them.',
    intro: 'Industrial engineer. Currently working at Ariel University, building dashboards, automations and AI agents. Open to my next role in central Israel.',
    h: { dash: 'Dashboards', proj: 'Agents and chatbots', brain: 'How I work with AI', tools: 'Tools and automations', ctrl: 'Checks and controls', apps: 'Personal projects', cert: 'Certificates', skills: 'Tools and technologies', contact: 'Contact' },
    other: ['./', 'עברית']
  }
};

const person = lang => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'ProfilePage', inLanguage: lang, url: TEXT[lang].url,
  mainEntity: {
    '@type': 'Person', '@id': SITE + '#uri', name: 'Uri Iron', alternateName: 'אורי עירון', jobTitle: box.out.en.title,
    description: TEXT[lang].intro, image: SITE + 'assets/uri.jpg', url: SITE,
    worksFor: { '@type': 'CollegeOrUniversity', name: 'Ariel University' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Ariel University' },
    knowsAbout: ['Power BI', 'DAX', 'Python', 'SQL', 'Process automation', 'AI agents', 'RAG', 'LLM evaluation'],
    sameAs: box.out.en.contact.map(c => c[1]).filter(h => /linkedin|github/.test(h))
  }
});

function head(lang) {
  const t = TEXT[lang], image = SITE + t.og;
  return `<!--head-->
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${t.url}">${lang === 'he' ? '\n<meta name="google-site-verification" content="q5uzx4tB1QHLvZosuQ-l5AkOVsVhvy0rX0VZpCA41Xs">' : ''}
<link rel="alternate" hreflang="he" href="${SITE}"><link rel="alternate" hreflang="en" href="${SITE}en/"><link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website"><meta property="og:url" content="${t.url}"><meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}">
<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(t.title)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${person(lang)}</script>
<script>document.documentElement.classList.add('js')${lang === 'he' ? ";if(new URLSearchParams(location.search).get('lang')==='en')location.replace('en/'+location.hash)" : ''}</script>
<!--/head-->`;
}

function body(lang) {
  const d = box.out[lang], t = TEXT[lang];
  const item = x => `<li><b>${esc(x.t)}</b>${x.when ? ` (${esc(x.when)})` : ''}${x.d ? `<br>${esc(x.d)}` : ''}${x.k ? ` <br>${esc(x.k + ' ' + x.kl)}` : ''}${x.href ? ` <a href="${x.href}">${lang === 'he' ? 'קישור' : 'Link'}</a>` : ''}${x.id ? ` <a href="dash/dash.html${lang === 'en' ? '?lang=en' : ''}#/${x.id}">${lang === 'he' ? 'לדשבורד' : 'Open dashboard'}</a>` : ''}</li>`;
  const part = k => `<h2>${esc(t.h[k])}</h2>\n<ul>${d[k].map(item).join('\n')}</ul>`;
  return `<!--static--><div class="pre"><h1>${esc(d.name)}</h1>
<p><bdi>${esc(d.title)}</bdi></p>
<p>${esc(t.intro)}</p>
${['dash', 'proj', 'brain', 'tools', 'ctrl', 'apps', 'cert'].map(part).join('\n')}
<h2>${esc(t.h.skills)}</h2>
<ul>${d.skills.map(([a, b]) => `<li><b>${esc(a)}</b>: ${esc(b)}</li>`).join('\n')}</ul>
<h2>${esc(t.h.contact)}</h2>
<p>${d.contact.map(([a, h]) => `<a href="${h}">${esc(a)}</a>`).join(' · ')} · <a href="${t.other[0]}">${t.other[1]}</a></p></div><!--/static-->`;
}

const put = (html, name, value) => html.replace(new RegExp(`<!--${name}-->[\\s\\S]*?<!--/${name}-->`), () => value);
const swap = (html, a, b) => { if (!html.includes(a)) throw new Error('index.html changed, not found: ' + a); return html.replace(a, () => b); };

const src = read('index.html');
fs.writeFileSync(at('index.html'), put(put(src, 'head', head('he')), 'static', body('he')));

let en = put(put(src, 'head', head('en')), 'static', body('en'));
en = swap(en, '<html lang="he" dir="rtl">', '<html lang="en" dir="ltr">');
en = swap(en, '<meta charset="UTF-8">', '<meta charset="UTF-8"><base href="../"><!-- נבנה מ-index.html על ידי build/pages.js. לא עורכים כאן -->');
en = swap(en, '<b id="brand">אורי עירון</b>', '<b id="brand">Uri Iron</b>');
en = swap(en, 'rel="noopener">קורות חיים</a>', 'rel="noopener">CV</a>');
en = swap(en, '<button id="lng" type="button">English<', '<button id="lng" type="button">עברית<');
en = swap(en, 'aria-pressed="false">צליל</button>', 'aria-pressed="false">Sound</button>');
fs.mkdirSync(at('en'), { recursive: true });
fs.writeFileSync(at('en/index.html'), en);

const day = new Date().toISOString().slice(0, 10), alt = `<xhtml:link rel="alternate" hreflang="he" href="${SITE}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}en/"/>`;
fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${SITE}</loc><lastmod>${day}</lastmod>${alt}</url>
<url><loc>${SITE}en/</loc><lastmod>${day}</lastmod>${alt}</url>
<url><loc>${SITE}cv/</loc><lastmod>${day}</lastmod></url>
</urlset>
`);
console.log('index.html, en/index.html, sitemap.xml');
