/* =====================================================================
   דשבורד 4 - פילוח ארגוני | נאס"א
   שחזור של "פילוח ארגוני - סגל בכיר" (עץ דרגות, 3 שכבות תצוגה, רב-שנתי)
   ===================================================================== */
const DashNasa = (() => {
  const D = DATA.nasa;
  const C = Charts;
  const root = document.getElementById('page-nasa');

  const state = { center: null, division: null, view: 'count' };
  let ui = null, built = false;

  const VIEWS = [
    { key: 'count', label: _t('סגל (מצבה)', 'Staff (headcount)'), unit: '', field: 'count' },
    { key: 'fte', label: _t('תקנים (FTE)', 'Positions (FTE)'), unit: '', field: 'fte' },
    { key: 'hours', label: _t('שעות סימולטור', 'Simulator hours'), unit: _t(' ש\'', ' h'), field: 'hours' },
  ];

  function build() {
    ui = Shell.build(root, {
      key: 'nasa', title: _t('נאס"א: הרכב הסגל, דרגות ושעות סימולטור', 'NASA: staff mix, ranks and simulator hours'),
      original: _t('פילוח ארגוני: סגל בכיר (Power BI)', 'Organisation breakdown: senior staff (Power BI)'),
      about: {
        problem: _t('שאלות בסיסיות על הסגל הבכיר (כמה אנשים בכל מסלול ודרגה, איפה התקנים מאוישים ואיפה חסרים, וכמה מההוראה נשענת בפועל על מרצים מן החוץ) דרשו כל פעם שליפות ידניות ממקורות שונים. לא הייתה נקודת-על אחת שעושה סדר בארגון.', 'Basic questions about senior staff (how many people in each track and rank, which positions are filled and which are missing, and how much teaching actually relies on adjunct lecturers) needed manual data pulls from different sources every time. There was no single overview of the organisation.'),
        built: [
          _t('עץ ארגוני אינטראקטיבי: מסלול ← דרגה, עם שלוש שכבות תצוגה מתחלפות: מצבה, תקנים ושעות (במקור: Bookmarks)', 'Interactive organisation tree: track → rank, with three switchable views: headcount, positions and hours (originally: Bookmarks)'),
          _t('תמונת תקנים: איפה מאויש, איפה חסר, ואיפה הפער נסגר בפועל על ידי מרצים מן החוץ', 'Positions picture: what is filled, what is missing, and where the gap is actually covered by adjunct lecturers'),
          _t('פילוחי עומק: מגדר, קביעות ופנסיונרים לפי מסלול', 'Deeper breakdowns: gender, tenure and retirees by track'),
          _t('עמוד השוואה רב-שנתית: שעות סגל מול שעות חוץ מול כמות סטודנטים: לאן זורם התקציב', 'Multi-year comparison page: staff hours vs. external hours vs. number of students: where the budget goes'),
        ],
        tech: [
          _t('60+ מדדי DAX (כמות, אחוז, FTE ושעות לכל צומת בעץ)', '60+ DAX measures (count, percent, FTE and hours for every node in the tree)'),
          _t('Custom Visual: עץ היררכי', 'Custom visual: hierarchy tree'),
          _t('Bookmarks לשלוש שכבות תצוגה', 'Bookmarks for the three view layers'),
          _t('מיפוי מחלקות "מצוי ← רצוי" בטבלת גישור', 'Mapping departments from current to target with a bridge table'),
        ],
        impact: _t('נקודת-העל של ההנהלה האקדמית על הסגל הבכיר: מבט אחד שעונה איפה יש תקנים, איפה אין ומה זה אומר על תכנון השנה הבאה. אפיינתי את הצרכים מול ההנהלה, בניתי והצגתי.', "Academic management's overview of senior staff: one look answers where positions exist, where they are missing and what that means for next year's planning. I defined the needs with management, built it and presented it."),
      },
      tabs: [
        { key: 'org', label: _t('הרכב הסוכנות', 'Agency structure') },
        { key: 'multi', label: _t('השוואה רב-שנתית', 'Multi-year comparison') },
      ],
    });
    ui.onTab(() => render());
    built = true;
  }

  const filteredDivisions = () => D.divisions.filter(dv =>
    (!state.center || dv.center === state.center) &&
    (!state.division || dv.name === state.division));

  // סכימת תא (מסלול+דרגה) על פני המחלקות המסוננות
  function sumCell(track, rank, field) {
    return filteredDivisions().reduce((a, dv) => a + (dv.cells[track][rank]?.[field] || 0), 0);
  }
  const round1 = v => Math.round(v * 10) / 10;

  /* ================= טאב 1: עץ הסוכנות ================= */
  function renderOrg(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('מרכז (פקולטה)', 'Center (faculty)')}</label><div id="na-center"></div></div>
        <div class="slicer"><label>${_t('מחלקה', 'Department')}</label><div id="na-division"></div></div>
        <div class="slicer"><label>${_t('שכבת תצוגה', 'View layer')}</label><div id="na-view"></div></div>
        <button class="clear-f" id="na-clear">${_t('✕ נקה חיתוכים', '✕ Clear filters')}</button>
      </div>
      <div class="tiles">
        <div class="tile col-12"><div class="t-head"><h3 id="na-tree-title"></h3><span class="t-sub">${_t('מסלול ← דרגה · במקור שלוש שכבות Bookmarks', 'Track → rank · originally three Bookmark layers')}</span></div>
          <div class="org-tree" id="na-tree" role="tree" aria-label="${_t('עץ הרכב הסוכנות: מסלול ודרגה', 'Agency structure tree: track and rank')}"></div></div>
        <div class="tile col-4"><div class="t-head"><h3>${_t('מגדר לפי מסלול', 'Gender by track')}</h3></div><div id="na-gender"></div></div>
        <div class="tile col-4"><div class="t-head"><h3>${_t('קביעות בסוכנות', 'Tenure at the agency')}</h3></div><div id="na-tenure"></div></div>
        <div class="tile col-4"><div class="t-head"><h3>${_t('קבלני חוץ', 'External contractors')}</h3><span class="t-sub">${_t('במקור: מרצים מן החוץ · לפי דרגה', 'Originally: adjunct lecturers · by rank')}</span></div><div id="na-guests"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);
    C.seg($('na-center'), {
      options: D.centers.map(c => ({ key: c.name, label: c.name.replace(_t('מרכז ', ' Center'), '') })), value: state.center, allLabel: _t('הכל', 'All'),
      onChange: v => { state.center = v; state.division = null; render(); },
    });
    C.select($('na-division'), {
      options: (state.center ? D.centers.filter(c => c.name === state.center) : D.centers).flatMap(c => c.divisions),
      value: state.division, allLabel: _t('כל המחלקות', 'All departments'),
      onChange: v => { state.division = v; render(); },
    });
    C.seg($('na-view'), {
      options: VIEWS.map(v => ({ key: v.key, label: v.label })), value: state.view,
      onChange: v => { state.view = v || 'count'; render(); },
    });
    $('na-clear').addEventListener('click', () => { Object.assign(state, { center: null, division: null }); render(); });

    const vw = VIEWS.find(v => v.key === state.view);
    const field = vw.field;
    const fmtV = v => field === 'fte' ? C.fmt1(round1(v)) : C.fmt(Math.round(v));

    $('na-tree-title').textContent = _t(`עץ הסוכנות: ${vw.label}`, `Agency tree: ${vw.label}`) + (state.division ? ` · ${state.division}` : state.center ? ` · ${state.center}` : _t(' · כלל הסוכנות', ' · Whole agency'));

    // חישוב העץ
    let grand = 0;
    const trackData = D.tracks.map(tr => {
      const ranks = tr.ranks.map(rk => ({ rank: rk, val: sumCell(tr.key, rk, field) }));
      const total = ranks.reduce((a, r) => a + r.val, 0);
      grand += total;
      return { tr, ranks, total };
    });

    $('na-tree').innerHTML = `
      <div class="org-root" role="treeitem" aria-label="${vw.label} · ${_t('סה&quot;כ הסוכנות', 'Agency total')}: ${fmtV(grand)}"><b>${fmtV(grand)}</b><span>${vw.label} · ${_t('סה"כ הסוכנות', 'Agency total')}</span></div>
      <div class="org-connector" aria-hidden="true"></div>
      <div class="org-branches">
        ${trackData.map(({ tr, ranks, total }) => `
          <div class="org-branch" role="group" aria-label="${_t('מסלול', 'Track')} ${tr.name}: ${fmtV(total)}">
            <div class="org-track" style="border-top:3px solid ${tr.color}">
              <span class="tn">${tr.name}</span>
              <b>${fmtV(total)}</b>
              <span class="tp">${C.pctF(grand ? total / grand * 100 : 0, 1)} ${_t('מהסוכנות · במקור', 'of the agency · originally')}: ${tr.orig}</span>
            </div>
            <div class="org-ranks" role="group">
              ${ranks.map(r => `<div class="org-rank" role="treeitem" aria-label="${r.rank}: ${fmtV(r.val)}, ${C.pctF(total ? r.val / total * 100 : 0, 0)} ${_t('ממסלול', 'of track')} ${tr.name}" style="border:1.5px solid ${tr.color}">
                <span class="rn">${r.rank}</span><b>${fmtV(r.val)}</b>
                <span class="rp">${C.pctF(total ? r.val / total * 100 : 0, 0)}</span>
              </div>`).join('')}
            </div>
          </div>`).join('')}
      </div>`;

    // מגדר לפי מסלול - מפוצל פרופורציונלית לפי גודל מסלול
    const dvs = filteredDivisions();
    const totCount = dvs.reduce((a, x) => a + x.total, 0) || 1;
    const fShare = dvs.reduce((a, x) => a + x.gender.f, 0) / totCount;
    C.columns($('na-gender'), {
      categories: D.tracks.map(t => t.name),
      series: [
        { name: _t('נשים', 'Women'), color: '#bf5884', values: D.tracks.map((t, i) => Math.round(trackCount(t) * (fShare + [0.02, 0.09, 0.05, -0.06][i]))) },
        { name: _t('גברים', 'Men'), color: '#b98a00', values: D.tracks.map((t, i) => trackCount(t) - Math.round(trackCount(t) * (fShare + [0.02, 0.09, 0.05, -0.06][i]))) },
      ],
      height: 240,
    });
    function trackCount(t) { return t.ranks.reduce((a, rk) => a + sumCell(t.key, rk, 'count'), 0); }

    const tenured = dvs.reduce((a, x) => a + x.tenure, 0);
    C.donut($('na-tenure'), {
      items: [
        { label: _t('בעלי קביעות', 'Tenured'), key: 'y', color: '#17a478', value: tenured },
        { label: _t('בהליך / ללא', 'In progress / none'), key: 'n', color: '#008e89', value: Math.max(0, totCount - tenured) },
      ], centerTitle: _t('אנשי סגל', 'Staff'), size: 165, valueLabel: _t('אנשי סגל', 'Staff'),
    });

    const guests = D.guestRanks.map((gr, i) => ({
      label: gr, key: gr, color: ['#059eb1', '#b98a00', '#17a478', '#008e89'][i],
      value: dvs.reduce((a, x) => a + x.guests[gr], 0),
    }));
    C.hbars($('na-guests'), { items: guests, valueLabel: _t('קבלנים', 'Contractors'), rowH: 34 });

    const groundShare = trackData[3].total / (grand || 1) * 100;
    ui.setStory(_t(`שימו לב ל<b>צוות הקרקע</b> (במקור: המסלול המקביל), ${C.pctF(groundShare, 1)} מהסוכנות בלבד, אבל בלעדיו אין שיגור. החליפו שכבת תצוגה בין <b>מצבה ← תקנים ← שעות</b> ותראו איך אותו עץ מספר שלושה סיפורים שונים לגמרי. זה בדיוק מה שה-Bookmarks עשו בדשבורד המקורי.`, `Look at the <b>ground crew</b> (originally: the parallel track): only ${C.pctF(groundShare, 1)} of the agency, but without them there is no launch. Switch the view between <b>headcount → positions → hours</b> and see the same tree tell three completely different stories. That is exactly what Bookmarks did in the original dashboard.`));
  }

  /* ================= טאב 2: רב-שנתי ================= */
  function renderMulti(view) {
    view.innerHTML = `
      <div class="tiles">
        <div class="tile col-4" id="nm-k1"></div>
        <div class="tile col-4" id="nm-k2"></div>
        <div class="tile col-4" id="nm-k3"></div>
        <div class="tile col-12"><div class="t-head"><h3>${_t('חמש שנים במבט אחד: שעות סימולטור מול מועמדויות', 'Five years at a glance: simulator hours vs. applications')}</h3></div><div id="nm-lines"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);
    const y = D.yearly;
    const last = y.at(-1), first = y[0];
    const contrShareNow = last.contractorHours / last.totalHours * 100;
    const contrShareThen = first.contractorHours / first.totalHours * 100;

    C.kpi($('nm-k1'), { label: _t('סך שעות סימולטור 2026', 'Total simulator hours 2026'), value: C.fmt(last.totalHours), accent: true, sub: _t(`לעומת ${C.fmt(first.totalHours)} ב-2022`, `vs. ${C.fmt(first.totalHours)} in 2022`) });
    C.kpi($('nm-k2'), { label: _t('מועמדויות לתוכנית 2026', 'Program applications 2026'), value: C.fmt(last.applications), sub: _t(`צמיחה של ${C.pctF((last.applications / first.applications - 1) * 100, 0)} בחמש שנים`, `Up ${C.pctF((last.applications / first.applications - 1) * 100, 0)} in five years`) });
    C.kpi($('nm-k3'), { label: _t('תלות בקבלני חוץ', 'Reliance on contractors'), value: C.pctF(contrShareNow, 1), sub: _t(`מסך השעות · היה ${C.pctF(contrShareThen, 1)} ב-2022`, `Of all hours · was ${C.pctF(contrShareThen, 1)} in 2022`) });

    C.lines($('nm-lines'), {
      x: y.map(r => String(r.year)),
      series: [
        { name: _t('סך שעות סימולטור', 'Total simulator hours'), color: '#b98a00', values: y.map(r => r.totalHours) },
        { name: _t('שעות סגל נאס"א', 'NASA staff hours'), color: '#17a478', values: y.map(r => r.staffHours) },
        { name: _t('שעות קבלני חוץ', 'Contractor hours'), color: '#008e89', values: y.map(r => r.contractorHours) },
        { name: _t('מועמדויות לתוכנית האסטרונאוטים', 'Astronaut program applications'), color: '#059eb1', values: y.map(r => r.applications), dash: '6 4' },
      ],
      height: 330,
    });

    ui.setStory(_t(`הסוכנות גדלה, אבל <b>שעות הקבלנים צומחות מהר יותר משעות הסגל</b>. התלות במיקור חוץ עלתה מ-${C.pctF(contrShareThen, 1)} ל-${C.pctF(contrShareNow, 1)}. בפרויקט המקורי הגרף המקביל, שעות סגל מול מרצים מן החוץ, עלה לדיון התקציב השנתי. שקף אחד, החלטה אחת.`, `The agency is growing, but <b>contractor hours are growing faster than staff hours</b>. Reliance on outsourcing rose from ${C.pctF(contrShareThen, 1)} to ${C.pctF(contrShareNow, 1)}. In the original project, the matching chart, staff hours vs. adjunct lecturers, was brought to the annual budget discussion. One slide, one decision.`));
  }

  function render() {
    if (!built) build();
    const tab = ui.activeTab;
    if (tab === 'org') renderOrg(ui.views.org);
    if (tab === 'multi') renderMulti(ui.views.multi);
  }

  return { render };
})();
