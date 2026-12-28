/* =====================================================================
   דשבורד 3 - סטטוס הרשמה | מנויי Claude
   שחזור של "סטטוס הרשמה - השוואה תקופתית במצבי ההרשמה"
   ===================================================================== */
const DashClaude = (() => {
  const D = DATA.claude;
  const C = Charts;
  const root = document.getElementById('page-claude');
  const REGION_COLORS = { [_t('אמריקה', 'Americas')]: '#b98a00', [_t('אירופה והמזרח התיכון', 'Europe & Middle East')]: '#008e89', [_t('אסיה-פסיפיק', 'Asia-Pacific')]: '#17a478' };

  const state = { country: null, region: null, track: null };
  let ui = null, built = false;

  function build() {
    ui = Shell.build(root, {
      key: 'claude', title: _t('המרוץ למיליון: הרשמות ומנויים בהשקות Claude', 'The race to a million: sign-ups and subscribers at Claude launches'),
      original: _t('סטטוס הרשמה: השוואה תקופתית (Power BI)', 'Enrolment status: period comparison (Power BI)'),
      about: {
        problem: _t('במשך שנים, עובדת ישבה פעם בשבוע ארבע שעות והכינה ידנית דוח אקסל מבולגן על מצב ההרשמה. נתוני העבר היו פזורים בעשרות קבצים כאלה, בלי מבנה אחיד, וכל השוואה בין שנים הייתה ניחוש.', 'For years, an employee spent four hours every week manually preparing a messy Excel report on enrolment. Past data was scattered across dozens of such files with no consistent structure, and every comparison between years was guesswork.'),
        built: [
          _t('שיטחתי שנים של דוחות אקסל ישנים לבסיס נתונים אחד אחיד, כך שנתוני העבר נשמרו והפכו שמישים', 'I turned years of old Excel reports into one consistent database, so past data was kept and became usable'),
          _t('אוטומציה מקצה לקצה: הדוח השוטף ממערכת ניהול הלימודים עובר טרנספורמציה ונטען לבסיס הנתונים אוטומטית, בלי מגע יד', 'End-to-end automation: the regular report from the student management system is transformed and loaded into the database automatically, with no manual work'),
          _t('ציר זמן מנורמל שמיישר את כל המחזורים, אפשר להשוות כל נקודה לאותה נקודה בשנים קודמות', 'A shared timeline that lines up all cycles, so any point can be compared with the same point in earlier years'),
          _t('ארבעה גרפי מגמה במקביל, אחד לכל שלב במשפך ההרשמה, על פני ארבע שנות נתונים', 'Four trend charts side by side, one for each enrolment stage, across four years of data'),
        ],
        tech: [
          _t('טבלת Snapshot עם ציר תאריך-תצוגה מנורמל', 'Snapshot table with an aligned timeline'),
          _t('Python + Power Query לטרנספורמציה וטעינה אוטומטית', 'Python + Power Query for automatic transformation and loading'),
          _t('DAX להשוואת מחזורים (Cycle-over-Cycle)', 'DAX for cycle-over-cycle comparison'),
          _t('עיצוב Small Multiples: אותו ציר בכל הגרפים', 'Small multiples design: the same axis on every chart'),
        ],
        impact: _t('הפרויקט המשמעותי ביותר שבניתי: ארבע שעות עבודה ידנית בשבוע ירדו לאפס, ארבע שנות היסטוריה נשמרו במקום אחד, והמערכת תמשיך לרוץ קדימה לבד. את זרימת ההרשמה לאוניברסיטה רואים היום במבט אחד. אפיינתי את התהליך מקצה לקצה והצגתי אותו להנהלה.', 'The most significant project I have built: four hours of manual work a week went down to zero, four years of history were kept in one place, and the system keeps running on its own. The university enrolment flow can now be seen at a glance. I scoped the process end to end and presented it to management.'),
      },
      tabs: [
        { key: 'trend', label: _t('משפך ההרשמה לאורך זמן', 'Sign-up funnel over time') },
        { key: 'geo', label: _t('מפת המדינות', 'Countries') },
      ],
    });
    ui.onTab(() => render());
    built = true;
  }

  // סכימת סדרות לפי הסינון הנוכחי
  function seriesFor(cycleKey, statusKey) {
    const countries = D.parties.filter(p =>
      (!state.country || p.name === state.country) &&
      (!state.region || p.bloc === state.region));
    const tracks = state.track ? [state.track] : D.tracks;
    const n = D.weeks.length;
    const out = new Array(n).fill(0);
    countries.forEach(p => tracks.forEach(t => {
      const arr = D.data[cycleKey][p.name][t][statusKey];
      for (let i = 0; i < n; i++) out[i] += arr[i];
    }));
    return out;
  }

  /* ================= טאב 1: מגמות ================= */
  function renderTrend(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('אזור', 'Region')}</label><div id="cl-region"></div></div>
        <div class="slicer"><label>${_t('מדינה', 'Country')}</label><div id="cl-country"></div></div>
        <div class="slicer"><label>${_t('פלטפורמה', 'Platform')}</label><div id="cl-track"></div></div>
        <button class="clear-f" id="cl-clear">${_t('✕ נקה חיתוכים', '✕ Clear filters')}</button>
      </div>
      <div class="tiles">
        <div class="tile col-4" id="cl-k1"></div>
        <div class="tile col-4" id="cl-k2"></div>
        <div class="tile col-4" id="cl-k3"></div>
        ${D.statuses.map(s => `<div class="tile col-6">
          <div class="t-head"><h3>${s.label}</h3><span class="t-sub">${s.desc} · ${_t('שבועות עד סוף מבצע ההשקה', 'weeks until the launch offer ends')}</span></div>
          <div id="cl-${s.key}"></div></div>`).join('')}
      </div>`;

    const $ = id => view.querySelector('#' + id);
    C.seg($('cl-region'), {
      options: D.blocs.map(b => ({ key: b, label: b })), value: state.region, allLabel: _t('הכל', 'All'),
      onChange: v => { state.region = v; if (v && state.country && !D.parties.find(p => p.name === state.country && p.bloc === v)) state.country = null; render(); },
    });
    C.select($('cl-country'), {
      options: D.parties.filter(p => !state.region || p.bloc === state.region).map(p => p.name),
      value: state.country, allLabel: _t('כל המדינות', 'All countries'),
      onChange: v => { state.country = v; render(); },
    });
    C.seg($('cl-track'), {
      options: D.tracks.map(t => ({ key: t, label: t })), value: state.track, allLabel: _t('הכל', 'All'),
      onChange: v => { state.track = v; render(); },
    });
    $('cl-clear').addEventListener('click', () => { Object.assign(state, { country: null, region: null, track: null }); render(); });

    // KPI - סוף מחזור נוכחי מול קודם
    const regNow = seriesFor(2026, 'reg').at(-1);
    const regPrev = seriesFor(2025, 'reg').at(-1);
    const apprNow = seriesFor(2026, 'appr').at(-1);
    const growth = regPrev ? (regNow / regPrev - 1) * 100 : 0;
    C.kpi($('cl-k1'), { label: _t('נרשמו: השקת Claude 5', 'Signed up: Claude 5 launch'), value: C.fmt(regNow), accent: true, sub: _t('נכון לסוף מבצע ההשקה', 'As of the end of the launch offer') });
    C.kpi($('cl-k2'), { label: _t('צמיחה מול השקת Claude 4', 'Growth vs. the Claude 4 launch'), value: (growth >= 0 ? '+' : '') + C.pctF(growth, 1), sub: _t(`${C.fmt(regPrev)} נרשמו ב-2025`, `${C.fmt(regPrev)} signed up in 2025`) });
    C.kpi($('cl-k3'), { label: _t('הפכו למנויים בתשלום', 'Became paying subscribers'), value: C.fmt(apprNow), sub: _t('המרה מחשבון חינמי למנוי', 'Converted from a free account') });

    D.statuses.forEach(s => {
      C.lines($('cl-' + s.key), {
        x: D.weeks,
        series: D.cycles.map(c => ({ name: c.label, color: c.color, values: seriesFor(c.key, s.key) })),
        height: 240, xTickEvery: 3,
      });
    });

    // הסיפור: הספרינט של הרגע האחרון
    const reg26 = seriesFor(2026, 'reg');
    const lastTwo = reg26.at(-1) - reg26[reg26.length - 4];
    const lastPct = C.pctF(lastTwo / reg26.at(-1) * 100, 0);
    ui.setStory(_t(`הדפוס חוזר בכל השקה: <b>${lastPct} מהנרשמים מגיעים בשלושת השבועות האחרונים</b>, רגע לפני שמחיר ההשקה נגמר. בפרויקט המקורי (הרשמת סטודנטים) הדפוס היה זהה, רק שהדדליין היה פתיחת הסמסטר. נסו לסנן אזור או מדינה: כל ארבעת הגרפים מגיבים יחד.`, `The pattern repeats at every launch: <b>${lastPct} of sign-ups arrive in the last three weeks</b>, just before the launch price ends. In the original project (student enrolment) the pattern was the same, except the deadline was the start of the semester. Try filtering by region or country: all four charts respond together.`));
  }

  /* ================= טאב 2: מפת המדינות ================= */
  function renderGeo(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('פלטפורמה', 'Platform')}</label><div id="cg-track"></div></div>
      </div>
      <div class="tiles">
        <div class="tile col-7"><div class="t-head"><h3>${_t('נרשמים לפי מדינה: סוף מבצע Claude 5', 'Sign-ups by country: end of the Claude 5 launch')}</h3><span class="t-sub">${_t('צבע לפי אזור', 'Coloured by region')}</span></div><div id="cg-bars"></div></div>
        <div class="tile col-5"><div class="t-head"><h3>${_t('חלוקת ההרשמות בין האזורים', 'Sign-ups by region')}</h3></div><div id="cg-donut"></div></div>
        <div class="tile col-12"><div class="t-head"><h3>${_t('מי צמחה הכי מהר? Claude 5 מול Claude 4', 'Who grew fastest? Claude 5 vs. Claude 4')}</h3><span class="t-sub">${_t('אחוז שינוי בנרשמים', 'Percent change in sign-ups')}</span></div><div id="cg-growth"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);
    C.seg($('cg-track'), {
      options: D.tracks.map(t => ({ key: t, label: t })), value: state.track, allLabel: _t('הכל', 'All'),
      onChange: v => { state.track = v; render(); },
    });

    const tracks = state.track ? [state.track] : D.tracks;
    const countryTotal = (cycle, cname) => tracks.reduce((a, t) => a + D.data[cycle][cname][t].reg.at(-1), 0);

    const rows = D.parties.map(p => ({
      label: p.name, key: p.name, color: REGION_COLORS[p.bloc],
      value: countryTotal(2026, p.name),
      extraTip: `<div class="row">${_t('אזור', 'Region')}: <b>${p.bloc}</b></div>`,
    })).sort((a, b) => b.value - a.value);
    C.hbars($('cg-bars'), {
      items: rows, valueLabel: _t('נרשמים', 'Sign-ups'),
      legend: D.blocs.map(b => ({ label: b, color: REGION_COLORS[b] })),
    });

    C.donut($('cg-donut'), {
      items: D.blocs.map(b => ({
        label: b, key: b, color: REGION_COLORS[b],
        value: D.parties.filter(p => p.bloc === b).reduce((a, p) => a + countryTotal(2026, p.name), 0),
      })), centerTitle: _t('נרשמים', 'Sign-ups'), valueLabel: _t('נרשמים', 'Sign-ups'),
    });

    const growth = D.parties.map(p => {
      const now = countryTotal(2026, p.name), prev = countryTotal(2025, p.name);
      return { label: p.name, key: p.name, color: REGION_COLORS[p.bloc], value: +((now / prev - 1) * 100).toFixed(1) };
    }).sort((a, b) => b.value - a.value);
    C.hbars($('cg-growth'), { items: growth, valueFmt: v => (v >= 0 ? '+' : '') + C.pctF(v, 1), valueLabel: _t('צמיחה', 'Growth') });

    const top = rows[0], fastest = growth[0];
    ui.setStory(_t(`<b>${top.label}</b> מובילה בגודל (${C.fmt(top.value)} נרשמים), אבל הסיפור האמיתי הוא <b>${fastest.label}</b>, צמיחה של ${C.pctF(fastest.value, 0)} בין השקה להשקה. גודל זה נתון; מומנטום זו תובנה. <span style="color:var(--ink-3)">(והאתר הזה נבנה עם Claude Code, אז הדשבורד הזה הוא סגירת מעגל.)</span>`, `<b>${top.label}</b> leads in size (${C.fmt(top.value)} sign-ups), but the real story is <b>${fastest.label}</b>, which grew ${C.pctF(fastest.value, 0)} from one launch to the next. Size is a number; momentum is an insight. <span style="color:var(--ink-3)">(And this site was built with Claude Code, so this dashboard closes the loop.)</span>`));
  }

  function render() {
    if (!built) build();
    const tab = ui.activeTab;
    if (tab === 'trend') renderTrend(ui.views.trend);
    if (tab === 'geo') renderGeo(ui.views.geo);
  }

  return { render };
})();
