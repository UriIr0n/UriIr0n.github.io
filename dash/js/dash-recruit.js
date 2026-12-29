/* =====================================================================
   דשבורד 1 - גיוס | NovaTech Inc. (הייטק)
   שחזור של "דשבורד גיוס" - סטטוס משרות, גיל משרה, מגמות שנתי
   ===================================================================== */
const DashRecruit = (() => {
  const D = DATA.recruit;
  const C = Charts;
  const root = document.getElementById('page-recruit');
  const GROUP_COLORS = { [_t('טכנולוגי', 'Technology')]: '#b98a00', [_t('עסקי', 'Business')]: '#17a478' };
  const REASON_COLORS = ['#b98a00', '#059eb1', '#17a478', '#008e89', '#bf5884'];

  const state = {
    year: 2026, month: 5, fillType: null,
    deptSel: null, reasonSel: null,
    ageDept: null, only100: false,
    trendYear: 2026,
  };
  let ui = null, built = false;

  function build() {
    ui = Shell.build(root, {
      key: 'recruit', title: _t('גיוס ב-NovaTech: חדר המצב של צוות הגיוס', "Hiring at NovaTech: the recruiting team's control room"),
      original: _t('דשבורד גיוס ארגוני (Power BI)', 'Company recruiting dashboard (Power BI)'),
      about: {
        problem: _t('לא היה שום דוח שעונה על השאלה "כמה משרות פתוחות לנו עכשיו, וכמה זמן הן פתוחות". אפיינתי מאפס שלושה דוחות מקור מול מערכת משאבי האנוש (משרות חדשות, פתוחות וסגורות), וישבתי עם המגייסות, ראש מדור הגיוס והסמנכ"ל כדי להבין מה כל אחד מהם צריך לראות כדי לקבל החלטה.', 'There was no report answering "how many positions do we have open right now, and for how long". I defined three source reports from scratch against the HR system (new, open and closed positions), and sat with the recruiters, the head of recruiting and the VP to understand what each of them needs to see to make a decision.'),
        built: [
          _t('עמוד סטטוס: משרות פתוחות במצטבר, כמה נפתחו ונסגרו החודש, סיבות פתיחה ופילוחים לצלילה', 'Status page: total open positions, how many were opened and closed this month, reasons for opening and breakdowns to drill into'),
          _t('עמוד "גיל משרה" עבור המגייסות: כמה זמן כל משרה פתוחה, איזו לתעדף, ואם משרה לא נסגרת, לעצור ולברר למה', 'A "position age" page for the recruiters: how long each position has been open, which to prioritise, and if one is not closing, stop and find out why'),
          _t('דוח מגמות שנתי שמזהה עונות שיא ושפל: לפני שיא נערכים מראש, ובשפל מתפנים לסגור את המשרות הוותיקות', 'A yearly trend report that spots busy and quiet seasons: prepare before a peak, and use quiet periods to close the oldest positions'),
          _t('פייפליין Power Query שמאחד אוטומטית את קובצי המקור מתוך מבנה תיקיות (שנה ← חודש ← קובץ)', 'A Power Query pipeline that automatically combines the source files from a folder structure (year → month → file)'),
        ],
        tech: [
          _t('Power Query: Folder.Files ואיחוד דינמי', 'Power Query: Folder.Files and dynamic combining'),
          _t('מדדי DAX: משרות פתוחות נכון-לחודש, אחוז חסרים לתקן', 'DAX measures: open positions as of each month, share of unfilled headcount'),
          _t('Bookmarks + עמודי הרחבה (חלונות קופצים)', 'Bookmarks + detail pages (pop-ups)'),
          _t('מיון חכם עם מדד עזר (Smart Sort)', 'Smart sorting with a helper measure'),
        ],
        impact: _t('כלי עבודה תפעולי בשימוש שוטף של המגייסות, ראש מדור הגיוס והסמנכ"ל. מתעדכן פעמיים בחודש: באמצע החודש עם הנתונים שהצטברו עד אז, ובסוף החודש עם התמונה הסגורה. אפיינתי, בניתי והצגתי אותו בעצמי.', 'A day-to-day working tool used by the recruiters, the head of recruiting and the VP. Updated twice a month: mid-month with the data so far, and at month end with the closed picture. I scoped it, built it and presented it myself.'),
      },
      tabs: [
        { key: 'status', label: _t('סטטוס משרות', 'Position status') },
        { key: 'age', label: _t('גיל משרות פתוחות', 'Age of open positions') },
        { key: 'trend', label: _t('מגמות שנתי', 'Yearly trends') },
      ],
    });
    ui.onTab(() => render());
    built = true;
  }

  /* ---------- עזרי סינון ---------- */
  function filteredPositions() {
    return D.positions.filter(p =>
      (!state.fillType || p.fillType === state.fillType) &&
      (!state.deptSel || p.dept === state.deptSel) &&
      (!state.reasonSel || p.reason === state.reasonSel));
  }
  const monthRec = () => D.monthly.find(m => m.year === state.year && m.month === state.month);

  /* ================= טאב 1: סטטוס משרות ================= */
  function renderStatus(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('שנה', 'Year')}</label><div id="rc-year"></div></div>
        <div class="slicer"><label>${_t('חודש', 'Month')}</label><div id="rc-month"></div></div>
        <div class="slicer"><label>${_t('סוג איוש', 'Hiring type')}</label><div id="rc-fill"></div></div>
        <button class="clear-f" id="rc-clear">${_t('✕ נקה חיתוכים', '✕ Clear filters')}</button>
      </div>
      <div class="tiles">
        <div class="tile col-3" id="rc-kpi1"></div>
        <div class="tile col-3" id="rc-kpi2"></div>
        <div class="tile col-3" id="rc-kpi3"></div>
        <div class="tile col-3" id="rc-kpi4"></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('משרות פתוחות לפי סיבת גיוס', 'Open positions by hiring reason')}</h3><span class="t-sub">${_t('לחיצה מסננת', 'Click to filter')}</span></div><div id="rc-donut"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('משרות פתוחות לפי מחלקה', 'Open positions by department')}</h3><span class="t-sub">${_t('לחיצה מסננת', 'Click to filter')}</span></div><div id="rc-bars"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('אחוז תקנים חסרים לפי מחלקה', 'Share of unfilled headcount by department')}</h3><span class="t-sub">${_t('חסרים מתוך תקן מאושר', 'Unfilled out of approved headcount')}</span></div><div id="rc-gap"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('המשרות הפתוחות: פירוט', 'Open positions: details')}</h3><span class="t-sub">${_t('לפי החיתוך הנוכחי · מיון בלחיצה', 'Current selection · click to sort')}</span></div><div id="rc-table"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);

    // סלייסרים
    C.seg($('rc-year'), {
      options: [{ key: 2025, label: '2025' }, { key: 2026, label: '2026' }],
      value: state.year,
      onChange: v => { state.year = v; state.month = Math.min(state.month, state.year === 2026 ? 5 : 11); render(); },
    });
    C.select($('rc-month'), {
      options: D.monthly.filter(m => m.year === state.year).map(m => ({ key: m.month, label: m.monthName })),
      value: state.month, allLabel: _t('בחר חודש…', 'Pick a month…'),
      onChange: v => { state.month = v == null ? (state.year === 2026 ? 5 : 11) : +v; render(); },
    });
    C.seg($('rc-fill'), {
      options: D.fillTypes.map(f => ({ key: f, label: f })), value: state.fillType, allLabel: _t('הכל', 'All'),
      onChange: v => { state.fillType = v; render(); },
    });
    $('rc-clear').addEventListener('click', () => {
      Object.assign(state, { fillType: null, deptSel: null, reasonSel: null }); render();
    });

    // נתונים מסוננים
    const pos = filteredPositions();
    const mr = monthRec();
    const share = pos.length / D.positions.length || 0;
    const openNow = pos.length;

    C.kpi($('rc-kpi1'), { label: _t(`נסגרו ב${mr.monthName}`, `Closed in ${mr.monthName}`), value: C.fmt(Math.round(mr.closed * share)), sub: _t('משרות שאוישו', 'Positions filled') });
    C.kpi($('rc-kpi2'), { label: _t(`נפתחו ב${mr.monthName}`, `Opened in ${mr.monthName}`), value: C.fmt(Math.round(mr.opened * share)), sub: _t('דרישות גיוס חדשות', 'New hiring requests') });
    C.kpi($('rc-kpi3'), { label: _t('משרות פתוחות', 'Open positions'), value: C.fmt(openNow), accent: true, sub: state.deptSel || state.reasonSel || state.fillType ? _t('לפי החיתוך הנוכחי', 'Current selection') : _t('בכל החברה', 'Whole company') });
    C.kpi($('rc-kpi4'), { label: _t('אחוז פתוחות מהמצבה', 'Open as share of headcount'), value: C.pctF(openNow / D.headcount * 100, 1), sub: _t(`מתוך ${C.fmt(D.headcount)} עובדים`, `Out of ${C.fmt(D.headcount)} employees`) });

    // דונאט סיבות
    const byReason = D.reasons.map((rs, i) => ({
      label: rs, key: rs, color: REASON_COLORS[i],
      value: pos.filter(p => p.reason === rs).length,
    })).filter(x => x.value > 0);
    C.donut($('rc-donut'), {
      items: byReason, centerTitle: _t('משרות', 'Positions'), valueLabel: _t('משרות', 'Positions'),
      selectedKey: state.reasonSel,
      emptyHint: _t('אין נתונים בחיתוך הנוכחי · נסו לנקות חיתוך אחד', 'No data for this selection · try clearing a filter'),
      onClick: it => { state.reasonSel = state.reasonSel === it.key ? null : it.key; render(); },
    });

    // מחלקות
    const deptCounts = D.depts.map(d => ({
      label: d.name, key: d.name, color: GROUP_COLORS[d.group],
      value: pos.filter(p => p.dept === d.name).length,
      extraTip: `<div class="row">${_t('אגף', 'Division')}: <b>${d.group}</b></div>`,
    })).filter(x => x.value > 0).sort((a, b) => b.value - a.value);
    C.hbars($('rc-bars'), {
      items: deptCounts, valueLabel: _t('משרות פתוחות', 'Open positions'),
      legend: [{ label: _t('אגף טכנולוגי', 'Technology division'), color: GROUP_COLORS[_t('טכנולוגי', 'Technology')] }, { label: _t('אגף עסקי', 'Business division'), color: GROUP_COLORS[_t('עסקי', 'Business')] }],
      selectedKey: state.deptSel,
      onClick: it => { state.deptSel = state.deptSel === it.key ? null : it.key; render(); },
    });

    // אחוז חסרים
    const gaps = D.depts.map(d => {
      const q = D.quota[d.name];
      return {
        label: d.name, key: d.name, color: GROUP_COLORS[d.group],
        value: +(q.missing / q.quota * 100).toFixed(1),
        extraTip: `<div class="row">${_t('חסרים', 'Unfilled')}: <b>${q.missing}</b> ${_t('מתוך תקן', 'of headcount')} <b>${q.quota}</b></div>`,
      };
    }).sort((a, b) => b.value - a.value).slice(0, 8);
    C.hbars($('rc-gap'), { items: gaps, valueFmt: v => C.pctF(v, 1), valueLabel: _t('אחוז חסרים', 'Unfilled share') });

    // טבלה
    C.table($('rc-table'), {
      columns: [
        { key: 'id', label: _t('מס\' משרה', 'Position no.'), num: true },
        { key: 'dept', label: _t('מחלקה', 'Department') },
        { key: 'title', label: _t('תפקיד', 'Role') },
        { key: 'reason', label: _t('סיבת גיוס', 'Hiring reason') },
        { key: 'ageDays', label: _t('ימים פתוחה', 'Days open'), num: true },
      ],
      rows: pos, sortKey: 'ageDays', maxHeight: 300,
    });

    const worst = gaps[0];
    ui.setStory(_t(`ב-NovaTech פתוחות כרגע <b>${openNow} משרות</b>, ${C.pctF(openNow / D.headcount * 100, 1)} מהמצבה. נסו ללחוץ על פלח בדונאט או על מוט בגרף המחלקות, שני התרשימים והמדדים למעלה מסתננים יחד, בדיוק כמו ב-Power BI. הפער התקני החמור בארגון (נתון תקן קבוע, לא תלוי בסינון למעלה): <b>${worst.label}</b> עם ${C.pctF(worst.value, 1)} תקנים חסרים.`, `NovaTech currently has <b>${openNow} open positions</b>, ${C.pctF(openNow / D.headcount * 100, 1)} of its headcount. Try clicking a donut slice or a department bar: both charts and the KPIs above filter together, just like in Power BI. The biggest staffing gap in the company (a fixed figure, not affected by the filters above): <b>${worst.label}</b>, with ${C.pctF(worst.value, 1)} of positions unfilled.`));
  }

  /* ================= טאב 2: גיל משרות ================= */
  function renderAge(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('מחלקה', 'Department')}</label><div id="ra-dept"></div></div>
        <div class="slicer"><label>${_t('תצוגה', 'View')}</label><div id="ra-100"></div></div>
        <button class="clear-f" id="ra-clear">${_t('✕ נקה חיתוכים', '✕ Clear filters')}</button>
      </div>
      <div class="tiles">
        <div class="tile col-6" id="ra-kpi1"></div>
        <div class="tile col-6" id="ra-kpi2"></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('הרכב גילאי משרה לפי מחלקה', 'Position age mix by department')}</h3><span class="t-sub">${_t('100% נערם · ימים מאז פתיחת המשרה', '100% stacked · days since the position opened')}</span></div><div id="ra-stack"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('התפלגות קטגוריות גיל', 'Age groups')}</h3></div><div id="ra-donut"></div></div>
        <div class="tile col-12"><div class="t-head"><h3>${_t('פירוט משרות', 'Position details')}</h3><span class="t-sub">${_t('מיון בלחיצה על כותרת', 'Click a header to sort')}</span></div><div id="ra-table"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);

    C.select($('ra-dept'), {
      options: D.depts.map(d => d.name), value: state.ageDept,
      onChange: v => { state.ageDept = v; render(); },
    });
    C.seg($('ra-100'), {
      options: [{ key: false, label: _t('כל המשרות', 'All positions') }, { key: true, label: _t('חריגות 100+ בלבד', '100+ only') }],
      value: state.only100,
      onChange: v => { state.only100 = v; render(); },
    });
    $('ra-clear').addEventListener('click', () => { state.ageDept = null; state.only100 = false; render(); });

    let pos = D.positions.filter(p => !state.ageDept || p.dept === state.ageDept);
    if (state.only100) pos = pos.filter(p => p.ageDays >= 100);

    const sorted = [...pos].sort((a, b) => a.ageDays - b.ageDays);
    const median = sorted.length ? sorted[Math.floor(sorted.length / 2)].ageDays : 0;
    C.kpi($('ra-kpi1'), { label: _t('חציון גיל משרה', 'Median position age'), value: _t(`${C.fmt(median)} ימים`, `${C.fmt(median)} days`), accent: true, sub: _t('מחצית מהמשרות פתוחות יותר מזה', 'Half the positions have been open longer') });
    C.kpi($('ra-kpi2'), { label: _t('משרות בתצוגה', 'Positions shown'), value: C.fmt(pos.length), sub: state.only100 ? _t('משרות שפתוחות 100+ ימים', 'Positions open 100+ days') : _t('כלל המשרות הפתוחות', 'All open positions') });

    const bucketOf = p => D.ageBuckets.find(b => b.test(p.ageDays));

    // נערם לפי מחלקות (עד 8 הגדולות)
    const deptTop = [...new Set(pos.map(p => p.dept))]
      .map(d => ({ d, n: pos.filter(p => p.dept === d).length }))
      .sort((a, b) => b.n - a.n).slice(0, 8);
    C.stack100($('ra-stack'), {
      rows: deptTop.map(({ d }) => ({
        label: d,
        parts: Object.fromEntries(D.ageBuckets.map(b => [b.key, pos.filter(p => p.dept === d && b.test(p.ageDays)).length])),
      })),
      keys: D.ageBuckets.map(b => ({ key: b.key, label: b.label, color: b.color })),
    });

    C.donut($('ra-donut'), {
      items: D.ageBuckets.map(b => ({ label: b.label, key: b.key, color: b.color, value: pos.filter(p => b.test(p.ageDays)).length })).filter(x => x.value),
      centerTitle: _t('משרות', 'Positions'), valueLabel: _t('משרות', 'Positions'),
    });

    C.table($('ra-table'), {
      columns: [
        { key: 'id', label: _t('מס\' משרה', 'Position no.'), num: true },
        { key: 'dept', label: _t('מחלקה', 'Department') },
        { key: 'title', label: _t('תפקיד', 'Role') },
        { key: 'reason', label: _t('סיבת גיוס', 'Hiring reason') },
        { key: 'ageDays', label: _t('גיל משרה (ימים)', 'Position age (days)'), num: true, html: (v) => {
            const cls = v >= 100 ? 'bad' : v > 60 ? 'warn' : 'ok';
            return `<b>${v}</b> <span class="pill ${cls}">${v >= 100 ? _t('חריגה', 'Overdue') : v > 60 ? _t('מתבגרת', 'Aging') : _t('תקינה', 'On track')}</span>`;
          } },
      ],
      rows: pos, sortKey: 'ageDays', maxHeight: 320,
    });

    const n100 = D.positions.filter(p => p.ageDays >= 100).length;
    ui.setStory(state.only100
      ? _t(`<b>${pos.length} משרות</b> פתוחות כבר מעל 100 ימים. בפרויקט המקורי, העמוד הזה הפך לשגרה שבועית של סמנכ"לית ה-HR. כל משרה כזו עולה כסף ושוחקת את הצוות שמחכה לתגבור.`, `<b>${pos.length} positions</b> have been open for more than 100 days. In the original project, this page became part of the HR VP's weekly routine. Every such position costs money and wears down the team waiting for help.`)
      : _t(`חציון גיל משרה: <b>${median} ימים</b>. שימו לב לזנב: <b>${n100} משרות</b> כבר חצו את קו ה-100. עברו למצב "חריגות 100+" כדי לראות אותן בלבד (בפרויקט המקורי זה היה עמוד Drill-through נפרד).`, `Median position age: <b>${median} days</b>. Look at the tail: <b>${n100} positions</b> have already passed 100 days. Switch to "100+ only" to see just those (in the original project this was a separate drill-through page).`));
  }

  /* ================= טאב 3: מגמות שנתי ================= */
  function renderTrend(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('שנה', 'Year')}</label><div id="rt-year"></div></div>
      </div>
      <div class="tiles">
        <div class="tile col-4" id="rt-kpi1"></div>
        <div class="tile col-4" id="rt-kpi2"></div>
        <div class="tile col-4" id="rt-kpi3"></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('נפתחו מול נסגרו, לפי חודש', 'Opened vs. closed, by month')}</h3></div><div id="rt-cols"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('מגמת עומס: משרות פתוחות בסוף כל חודש', 'Workload trend: open positions at the end of each month')}</h3></div><div id="rt-area"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);
    C.seg($('rt-year'), {
      options: [{ key: 2025, label: '2025' }, { key: 2026, label: _t('2026 (חלקית)', '2026 (partial)') }],
      value: state.trendYear,
      onChange: v => { state.trendYear = v; render(); },
    });

    const rows = D.monthly.filter(m => m.year === state.trendYear);
    const opened = rows.reduce((a, m) => a + m.opened, 0);
    const closed = rows.reduce((a, m) => a + m.closed, 0);
    const avgStock = Math.round(rows.reduce((a, m) => a + m.stock, 0) / rows.length);

    C.kpi($('rt-kpi1'), { label: _t('סה"כ אוישו השנה', 'Total filled this year'), value: C.fmt(closed), sub: _t('משרות שנסגרו בהצלחה', 'Positions closed successfully') });
    C.kpi($('rt-kpi2'), { label: _t('סה"כ נפתחו השנה', 'Total opened this year'), value: C.fmt(opened), sub: _t('דרישות גיוס חדשות', 'New hiring requests') });
    C.kpi($('rt-kpi3'), { label: _t('ממוצע משרות פתוחות', 'Average open positions'), value: C.fmt(avgStock), accent: true, sub: _t('עומס חודשי ממוצע על הצוות', 'Average monthly team workload') });

    C.columns($('rt-cols'), {
      categories: rows.map(m => m.monthName),
      series: [
        { name: _t('נפתחו', 'Opened'), color: '#b98a00', values: rows.map(m => m.opened) },
        { name: _t('נסגרו', 'Closed'), color: '#17a478', values: rows.map(m => m.closed) },
      ],
      height: 280,
    });

    C.lines($('rt-area'), {
      x: _t(rows.map(m => m.monthName).reverse(), rows.map(m => m.monthName)),
      series: [{ name: _t('משרות פתוחות', 'Open positions'), color: '#b98a00', values: _t(rows.map(m => m.stock).reverse(), rows.map(m => m.stock)) }],
      area: true, height: 280,
    });

    const gap = opened - closed;
    ui.setStory(gap > 0
      ? _t(`ב-${state.trendYear} נפתחו <b>${gap === 1 ? 'משרה אחת' : gap + ' משרות'} יותר משנסגרו</b>. צוות הגיוס רץ אחרי היעד. בגרסה המקורית, הגרף הזה שכנע את ההנהלה לתקצב רכזת גיוס נוספת.`, `In ${state.trendYear}, <b>${gap} more positions were opened than closed</b>. The recruiting team is chasing the target. In the original version, this chart convinced management to fund another recruiter.`)
      : _t(`ב-${state.trendYear} קצב הסגירה עקף את קצב הפתיחה, <b>${-gap} משרות</b> "נוקו" מהמלאי. זה בדיוק הסיפור שדוח מגמות אמור לספר בשקף אחד.`, `In ${state.trendYear}, positions were closed faster than they were opened: <b>${-gap} positions</b> were cleared from the backlog. That is exactly the story a trend report should tell on one slide.`));
  }

  function render() {
    if (!built) build();
    const tab = ui.activeTab;
    if (tab === 'status') renderStatus(ui.views.status);
    if (tab === 'age') renderAge(ui.views.age);
    if (tab === 'trend') renderTrend(ui.views.trend);
  }

  return { render };
})();
