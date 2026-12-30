/* =====================================================================
   shell.js - שלד אחיד לעמוד דשבורד: כותרת, "על הפרויקט", טאבים, סיפור
   ===================================================================== */
const Shell = (() => {

  // טאב מבוקש מ-URL עמוק (main.js#route ממלא לפני קריאה ל-render() הראשונה
  // של הדשבורד). build() קורא וצורך אותו פעם אחת בבנייה הראשונית.
  let pendingTab = null;

  const ICONS = {
    back: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    spark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  };

  /* מה החלטתי בעבודה האמיתית: רק דברים שכתובים ב-about של אותו דשבורד */
  const REAL = {
    recruit: [['ישבתי עם המגייסות, ראש מדור הגיוס והסמנכ"ל כדי להבין מה כל אחד צריך לראות כדי להחליט', 'I sat with the recruiters, the head of recruiting and the VP to learn what each needs to see to decide'],
      ['עמוד "גיל משרה": אם משרה לא נסגרת, עוצרים ומבררים למה', 'A "position age" page: if a position is not closing, stop and find out why'],
      ['מגמות שנתיות: לפני עונת שיא נערכים, בשפל סוגרים את המשרות הוותיקות', 'Yearly trends: prepare before a peak, close the oldest positions in quiet periods']],
    hogwarts: [['ערכי הסף למה שנחשב חריג הוגדרו יחד עם הסמנכ"ל', 'The thresholds for "unusual" were defined together with the VP'],
      ['כל מנהל רואה רק את המחלקה שלו', 'Each manager sees only their own department'],
      ['כל תקופה מושווית למקבילה שלה אשתקד', 'Every period is compared with the same period last year']],
    claude: [['שיטחתי שנים של דוחות אקסל לבסיס נתונים אחד, כדי שהעבר לא יאבד', 'I turned years of Excel reports into one database, so the past was kept'],
      ['הדוח השוטף נטען לבד, בלי מגע יד', 'The regular report loads by itself, with no manual work'],
      ['ציר זמן אחד לכל המחזורים, כדי להשוות נקודה לאותה נקודה', 'One timeline for all cycles, to compare like with like']],
    nasa: [['עץ ארגוני אחד, מסלול ודרגה, עם שלוש תצוגות: מצבה, תקנים ושעות', 'One organisation tree, track and rank, with three views: headcount, positions, hours'],
      ['להראות לא רק איפה חסר, אלא איפה מרצים מן החוץ סוגרים את הפער', 'Show not only what is missing but where adjunct lecturers cover the gap'],
      ['שעות סגל מול שעות חוץ מול סטודנטים: לאן זורם התקציב', 'Staff hours vs. external hours vs. students: where the budget goes']],
    olympic: [['עמוד אחד עם שישה פילוחים מסונכרנים', 'One page with six synchronised breakdowns'],
      ['לחיצה על כל פלח או מוט מסננת את כל השאר', 'Clicking any slice or bar filters all the rest'],
      ['קבוצות גיל וותק במקום שדות גולמיים', 'Age and seniority groups instead of raw fields']],
    pubs: [['איחוד קבצי פרסומים משנים שונות', 'Combining publication files from different years'],
      ['סימון העשירון העליון לצד רבעון כתב העת', 'Marking the top 10% next to the journal quartile'],
      ['צלילה ממוסד לפקולטה ולמחלקה', 'Drilling from institution to faculty and department']],
    research: [['מהתקציב צוללים עד לגורם המממן', 'From the budget you drill down to the funder'],
      ['עמוד תפוקה: פרסומים ותקציב לחבר סגל', 'An output page: publications and budget per faculty member'],
      ['סינון לפי שנה, פקולטה וקרן תחרותית', 'Filtering by year, faculty and competitive fund']],
  };
  const realBox = key => REAL[key] ? `<section class="real"><div class="real-side"><button type="button" class="real-say">${_t('הסיפור המלא ↓', 'The full story ↓')}</button><i class="real-me" aria-hidden="true"></i></div><div>
    <h2>${_t('הנתונים כאן בדיוניים. ההחלטות מהעבודה האמיתית:', 'The data here is invented. The decisions come from the real job:')}</h2>
    <ol>${REAL[key].map(([he, en]) => `<li>${_t(he, en)}</li>`).join('')}</ol></div></section>` : '';

  function build(root, cfg) {
    const requested = pendingTab;
    pendingTab = null;
    const initialKey = (requested && cfg.tabs.some(t => t.key === requested)) ? requested : cfg.tabs[0].key;

    root.innerHTML = `
      <div class="dash-wrap">
        <div class="dash-head">
          <a class="back-btn" href="#/">${_t(ICONS.back, ICONS.back.replace('<svg ', '<svg style="transform:scaleX(-1)" '))} ${_t('חזרה', 'Back')}</a>
          <div class="title-box">
            <h1>${cfg.title}</h1>
            <div class="sub">${_t('שחזור של הפרויקט המקורי:', 'A rebuild of the original project:')} <b>${cfg.original}</b></div>
          </div>
          <span class="badge">${ICONS.lock} ${_t('נתונים בדיוניים להדגמה', 'Made-up demo data')}</span>
        </div>

        <h2 class="sr-only">${_t('תוכן הדשבורד:', 'Dashboard content:')} ${cfg.title}</h2>

        ${realBox(cfg.key)}

        <details class="about-proj">
          <summary>${ICONS.spark} <span class="label">${_t('הסיפור המלא: הבעיה, מה בניתי ואיך', 'The full story: the problem, what I built and how')}</span> <span class="tw">▾</span></summary>
          <div class="body">
            <div class="col"><h3>${_t('האתגר העסקי', 'The business problem')}</h3><p>${cfg.about.problem}</p></div>
            <div class="col"><h3>${_t('מה בניתי', 'What I built')}</h3><ul>${cfg.about.built.map(x => `<li>${x}</li>`).join('')}</ul></div>
            <div class="col"><h3>${_t('טכניקות Power BI', 'Power BI techniques')}</h3><ul>${cfg.about.tech.map(x => `<li>${x}</li>`).join('')}</ul></div>
            ${cfg.about.impact ? `<div class="impact">${cfg.about.impact}</div>` : ''}
          </div>
        </details>

        ${cfg.tabs.length > 1 ? `<div class="dash-tabs" role="tablist">
          ${cfg.tabs.map(t => `<button role="tab" data-tab="${t.key}" class="${t.key === initialKey ? 'active' : ''}">${t.label}</button>`).join('')}
        </div>` : ''}

        <div class="dash-hint" data-dash-hint hidden>
          
          <span class="tx">${_t('הדשבורד הזה חי: לחצו על עמודה, פלח או שורה בטבלה והכל מסתנן יחד.', 'This dashboard is live: click a column, slice or table row and everything filters together.')}</span>
          <button type="button" class="hint-close" data-hint-close aria-label="${_t('הבנתי, סגירת ההסבר', 'Got it, close the tip')}">✕</button>
        </div>

        <div class="story-card" id="story-${cfg.key}"></div>

        ${cfg.tabs.map(t => `<div class="dash-view ${t.key === initialKey ? 'active' : ''}" data-view="${t.key}"></div>`).join('')}
      </div>`;

    // רמז אינטראקטיביות: בלי זה רוב המבקרים לא מנחשים שאפשר ללחוץ על הגרפים,
    // וזה בדיוק ההבדל בין "יש לו גרפים" ל"הוא בנה כלי עבודה". מוצג פעם אחת
    // למכשיר, ונעלם ברגע שהמבקר באמת סינן משהו.
    const HINT_KEY = 'uriiron_dash_hint_seen';
    const hint = root.querySelector('[data-dash-hint]');
    if (hint) {
      let seen = false;
      try { seen = localStorage.getItem(HINT_KEY) === '1'; } catch (e) {}
      if (!seen) {
        hint.hidden = false;
        const dismiss = () => {
          if (hint.hidden) return;
          hint.hidden = true;
          try { localStorage.setItem(HINT_KEY, '1'); } catch (e) {}
        };
        root.querySelector('[data-hint-close]').addEventListener('click', dismiss);
        // כל סינון אמיתי סוגר את הרמז: לחיצה על מוט/פלח, על סלייסר או על טאב
        root.addEventListener('click', ev => {
          if (ev.target.closest('.bar-hit, .seg button, .slicer select, [data-tab]')) dismiss();
        }, true);
      }
    }

    const say = root.querySelector('.real-say'), story = root.querySelector('.about-proj');
    if (say) {
      say.addEventListener('click', () => { story.open = true; story.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
      story.addEventListener('toggle', () => say.style.visibility = story.open ? 'hidden' : '');
    }

    const views = {};
    cfg.tabs.forEach(t => views[t.key] = root.querySelector(`[data-view="${t.key}"]`));
    const storyEl = root.querySelector(`#story-${cfg.key}`);
    let activeTab = initialKey;
    let tabCb = null;

    root.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        root.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
        root.querySelectorAll('.dash-view').forEach(v => v.classList.toggle('active', v.dataset.view === activeTab));
        // מעדכנים את ה-URL בלי לעורר hashchange, כדי שאפשר יהיה לשתף/לסמן קישור לטאב הנוכחי
        history.replaceState(null, '', `#/${cfg.key}:${activeTab}`);
        if (tabCb) tabCb(activeTab);
      });
    });

    return {
      views,
      get activeTab() { return activeTab; },
      onTab(cb) { tabCb = cb; },
      setStory(html) {
        storyEl.innerHTML = html ? `<div>${html}</div>` : '';
        storyEl.style.display = html ? 'flex' : 'none';
      },
    };
  }

  return { build, ICONS, setPendingTab(key) { pendingTab = key; } };
})();
