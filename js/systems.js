/* =====================================================================
   systems.js - כרטיסי המערכות (תרשים זרימה רעיוני) ועמוד הכלים.
   הריפו ציבורי: בלי שמות לקוחות, בלי נתונים ובלי פרטים פנימיים של הארגון.
   סוגי שלב: code = קוד קבוע, ai = מודל, human = אדם מחליט.
   ===================================================================== */
(() => {

  const SYSTEMS = [
    {
      id: 'report', where: 'בעבודה', featured: true,
      title: 'דוח שמתעדכן מהמייל',
      desc: 'דוח שהוכן ידנית ארבע שעות בשבוע. עכשיו סקריפט מתוזמן קולט את הקובץ, מנקה אותו ומעדכן את הדשבורד.',
      flow: [['code', 'קובץ מגיע במייל'], ['code', 'ניקוי ובדיקה'], ['code', 'עדכון הדשבורד']],
      note: 'בלי מודל שפה. כשהחוקים ידועים, קוד רגיל אמין יותר.',
      stack: ['Python', 'Task Scheduler', 'Power BI'],
    },
    {
      id: 'chatbot', where: 'בעבודה · פיילוט', featured: true,
      title: 'צ\'אטבוט שעונה מתוך נהלים',
      desc: 'עובד שואל בשפה חופשית ומקבל תשובה עם קישור למקור. כשאין על מה להסתמך, הוא אומר שהוא לא יודע.',
      flow: [['human', 'שאלה של עובד'], ['code', 'חיפוש בנהלים'], ['ai', 'ניסוח תשובה עם מקור']],
      note: 'בניתי גם גרסת סוכן ובדקתי אותה על שאלות שנשמרו בצד. היא לא הייתה טובה יותר, אז נשארתי עם הפשוטה.',
      stack: ['RAG', 'FastAPI', 'Gemini', 'Supabase'],
    },
    {
      id: 'agent', where: 'בעבודה · בצוות של שלושה', featured: true,
      title: 'סוכן שמפנה עובדים לכלי הנכון',
      desc: 'עובד מתאר משימה, והסוכן מציע כלי פנימי קיים או תוסף AI חיצוני שעבר סריקת אבטחה.',
      flow: [['human', 'תיאור המשימה'], ['ai', 'הבנת הצורך ובחירת כלים'], ['code', 'סריקת אבטחה'], ['ai', 'המלצה']],
      note: 'מדדנו אותו על סט שאלות קבוע לפני ואחרי כל שינוי.',
      stack: ['סוכן עם כלים', 'Cloudflare Workers', 'GitHub Actions'],
    },
    {
      id: 'mail', where: 'אישי', featured: true,
      title: 'אוטומציה שמציעה תיקון לעצמה',
      desc: 'מיילים מסוכמים ונשלחים לפי לוח זמנים. כשמשהו נשבר, סוכן AI מכין תיקון ומחכה לאישור שלי.',
      flow: [['code', 'ריצה מתוזמנת'], ['ai', 'סיכום ומיון'], ['ai', 'תקלה? הצעת תיקון'], ['human', 'אני מאשר']],
      note: 'הסוכן לא יכול לשנות נמענים או סודות, ושום תיקון לא עולה בלי אישור.',
      stack: ['Apps Script', 'Claude', 'GitHub'],
    },
    {
      id: 'jobs', where: 'אישי',
      title: 'צינור סוכנים לחיפוש עבודה',
      desc: 'סורק משרות, מסנן את מה שלא מתאים, מתאים קורות חיים ומעביר אותם לסוכן מבקר.',
      flow: [['code', 'סריקה וסינון'], ['ai', 'התאמת קורות חיים'], ['ai', 'ביקורת'], ['human', 'אני מגיש']],
      note: 'המערכת אף פעם לא שולחת למעסיק בעצמה.',
      stack: ['Claude Code', 'Node.js', 'GitHub Actions'],
    },
    {
      id: 'grants', where: 'בעבודה',
      title: 'סינון קולות קוראים למחקר',
      desc: 'בודק קודם אם המוסד זכאי להגיש, ורק אז מחפש לאילו תחומי מחקר הקול הקורא מתאים.',
      flow: [['code', 'בדיקת זכאות'], ['ai', 'התאמה לפי משמעות'], ['human', 'בדיקה של הצוות']],
      note: 'מודל ההתאמה רץ על המחשב עצמו, בלי לשלוח מסמכים החוצה.',
      stack: ['Python', 'ONNX מקומי', 'Claude Code Skill'],
    },
    {
      id: 'privacy', where: 'בעבודה',
      title: 'התאמה בין תביעות לתקבולים',
      desc: 'הצלבה חודשית בין שני מקורות כספיים, עם עזרה של AI ובלי שהוא רואה מי האנשים.',
      flow: [['code', 'הסתרת פרטים מזהים'], ['code', 'הצלבה'], ['ai', 'עזרה בניתוח'], ['human', 'טיפול בחריגים']],
      note: 'הקבצים המזהים נמצאים בתיקייה שחסומה למודל.',
      stack: ['Python', 'Claude Code Skill'],
    },
    {
      id: 'referral', where: 'בעבודה · פיילוט',
      title: 'ממייל לטבלת מעקב',
      desc: 'קורא מיילים וקבצים מצורפים, ממלא את טבלת המעקב ומכין טיוטת תשובה.',
      flow: [['code', 'קריאת מייל וקבצים'], ['code', 'סימון שדות לא ודאיים'], ['human', 'השלמה ושליחה']],
      note: 'בלי מודל שפה בכוונה: מידע אישי, וחוקים ברורים.',
      stack: ['Python', 'Outlook', 'OCR'],
    },
    {
      id: 'gifts', where: 'בעבודה · בבנייה',
      title: 'סוכן שבודק מחירים של ספק',
      desc: 'עובר על קטלוג של ספק, משווה כל פריט למחירי השוק ומסמן מה מנופח או כפול.',
      flow: [['code', 'שליפת הקטלוג'], ['ai', 'סוכני משנה בודקים מחיר שוק'], ['code', 'דוח אקסל'], ['human', 'החלטה']],
      note: 'כשאין מספיק מידע, הסוכן כותב "דורש בדיקה ידנית" ולא מנחש.',
      stack: ['Claude Code Skill', 'Subagents', 'Python'],
    },
    {
      id: 'forge', where: 'אישי · אב־טיפוס',
      title: 'סוכן שבונה לעצמו כלים',
      desc: 'מזהה שחסר לו כלי כדי להשלים משימה, כותב אותו, בודק אותו ושומר לפעם הבאה.',
      flow: [['ai', 'מזהה כלי חסר'], ['ai', 'כותב אותו'], ['code', 'בדיקות בסביבה מבודדת'], ['human', 'אישור']],
      note: 'אין לו הרצת קוד חופשית. כלי נשמר רק אחרי שעבר בדיקות ואישרתי אותו.',
      stack: ['Python', 'Claude Code'],
    },
  ];

  /* לאיזה סינון שייכת כל מערכת */
  const KIND_OF = {
    report: ['auto'],
    chatbot: ['chat'],
    agent: ['agent'],
    mail: ['agent', 'auto'],
    jobs: ['agent'],
    grants: ['auto'],
    privacy: ['auto'],
    referral: ['auto'],
    gifts: ['agent'],
    forge: ['agent'],
  };

  const APPS = [
    { title: 'רגש: ניהול מרכז יום', text: 'מדריכים מזינים פעילות מהטלפון, והמנהלת רואה דוחות ודשבורד.', stack: ['FastAPI', 'SQLite', 'PWA'] },
    { title: 'מערכת לתכנון אירועים שנתי', text: 'החליפה גיליון אקסל משותף. לוח עברי והרשאות לפי תפקיד שנאכפות בשרת.', stack: ['React', 'Supabase'] },
    { title: 'אפליקציה לביקורות בטיחות', text: 'עובדת בלי רשת, מסנכרנת בין שני טלפונים ומפיקה דוח PDF. נבנתה עבור לקוח.', stack: ['PWA', 'TypeScript'] },
    { title: 'מפת מערכות פנימית', text: 'מקום אחד לראות אילו מערכות קיימות, מה מצבן ואיך הן מתחברות.', stack: ['Cloudflare Workers'] },
    { title: 'בקרות אקסל', text: 'בדיקות נוכחות ודוחות שכר שמסמנות חריגות ומכינות טיוטות מייל.', stack: ['VBA', 'PowerShell'] },
  ];

  const PUBLIC_TOOLS = [
    { title: 'Sheetropolis', text: 'גוררים גיליון לדף והוא הופך לעיר בתלת־ממד: כל שורה היא בניין. הקובץ לא עוזב את הדפדפן.', href: 'https://uriir0n.github.io/sheetropolis/', cta: 'לנסות', stack: ['three.js'] },
    { title: 'Teal Octopus', text: 'משחק שבודק כמה צפויות התשובות של מודל שפה, על בסיס 50 שיחות נפרדות בכל שפה.', href: 'https://uriir0n.github.io/teal-octopus/#he', cta: 'לשחק', stack: ['ניסוי ב-LLM'] },
    { title: 'expert-framing', text: 'תוסף ל-Claude Code שגורם לו לבחור זווית מקצועית לפני שהוא עונה. פורסם עם ניסוי עיוור, כולל מה שלא עבד.', href: 'https://github.com/UriIr0n/expert-framing', cta: 'לקוד ולתוצאות', stack: ['Claude Code', 'Evals'] },
  ];

  const OWN_TOOLS = [
    { title: 'שומר זהות ונתונים', text: 'עוצר קומיט מהחשבון הלא נכון, וקבצי נתונים שעומדים להיכנס לקוד.', stack: ['Mod ל-Claude Code'] },
    { title: 'זיכרון בין שיחות', text: 'סיכום שנשמר בסוף שיחה ונטען בהתחלה של הבאה, כך שלא מסבירים הכול מחדש.', stack: ['Hooks', 'Skill'] },
    { title: 'תחזוקה לסביבת העבודה', text: 'גיבוי יומי ודוח שבועי על כלים וזיכרונות ישנים או שבורים. מוחקים רק אחרי אישור.', stack: ['Python'] },
    { title: 'סקירת אבטחה לפרויקטים', text: 'סוכן שעובר על קוד, הרשאות וסודות לפני שמשהו עולה לאוויר.', stack: ['Subagent'] },
    { title: 'רדאר הכשרות', text: 'בודק אוטומטית קורסים והסמכות חדשים ושולח סיכום.', stack: ['GitHub Actions'] },
  ];

  const KIND = { code: 'קוד', ai: 'AI', human: 'אדם' };
  const chips = list => `<div class="tags">${list.map(t => `<span>${t}</span>`).join('')}</div>`;

  const systemHTML = s => `
    <article class="sys">
      <div class="sys-head"><h3>${s.title}</h3><span class="sys-where">${s.where}</span></div>
      <p class="sys-desc">${s.desc}</p>
      <ol class="flow" aria-label="שלבי העבודה">${s.flow.map(([k, t]) =>
        `<li class="${k}"><b>${KIND[k]}</b><span>${t}</span></li>`).join('')}</ol>
      <p class="sys-note">${s.note}</p>
      ${chips(s.stack)}
    </article>`;

  const toolHTML = t => `
    <article class="tool">
      <h3>${t.title}</h3>
      <p>${t.text}</p>
      ${chips(t.stack)}
      ${t.href ? `<a class="tool-link" href="${t.href}" target="_blank" rel="noopener">${t.cta} ←</a>` : ''}
    </article>`;

  const fill = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  fill('systems-teaser', SYSTEMS.filter(s => s.featured).map(systemHTML).join(''));
  fill('systems-grid', SYSTEMS.map(systemHTML).join(''));
  fill('apps-grid', APPS.map(toolHTML).join(''));
  fill('public-tools', PUBLIC_TOOLS.map(toolHTML).join(''));
  fill('own-tools', OWN_TOOLS.map(toolHTML).join(''));

  /* ---------- סינון לפי סוג ---------- */
  const FILTERS = [['all', 'הכל'], ['agent', 'סוכנים'], ['auto', 'אוטומציות'], ['chat', 'צ\'אטבוטים']];
  const bar = document.getElementById('systems-filter');
  if (bar) {
    bar.innerHTML = FILTERS.map(([k, t]) =>
      `<button type="button" data-kind="${k}" aria-pressed="${k === 'all'}">${t}</button>`).join('');
    bar.addEventListener('click', e => {
      const kind = e.target.dataset.kind;
      if (!kind) return;
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
      fill('systems-grid', SYSTEMS.filter(s => kind === 'all' || KIND_OF[s.id].includes(kind)).map(systemHTML).join(''));
    });
  }
})();
