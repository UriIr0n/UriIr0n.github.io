/* =====================================================================
   דשבורד 2 - היעדרויות | הוגוורטס
   שחזור של "דשבורד היעדרויות - פרופיל מחלקתי"
   ===================================================================== */
const DashHogwarts = (() => {
  const D = DATA.hogwarts;
  const C = Charts;
  const root = document.getElementById('page-hogwarts');

  const state = {
    house: _t('גריפינדור', 'Gryffindor'), year: _t('תשנ"ד', '1993-94'),
    mode: { vac: 'chart', sick: 'chart', tot: 'chart' }, // דונאט ⇄ טבלה (Bookmarks)
    cmpHouse: _t('גריפינדור', 'Gryffindor'),
  };
  let ui = null, built = false;

  const STORIES = {
    [_t('גריפינדור', 'Gryffindor')]: _t('בגריפינדור נעדרים בעיקר סביב משחקי קווידיץ\'. מקגונגל דורשת אישור מחלה חתום, גם מהארי.', 'Gryffindor absences cluster around Quidditch matches. McGonagall insists on a signed sick note, even from Harry.'),
    [_t(_t('סלית\'רין', 'Slytherin leads in sick days by a wide margin. Snape blames "the damp air in the dungeons". The dashboard says otherwise.'), 'Slytherin')]: _t('סלית\'רין מוביל בימי מחלה בפער ניכר. סנייפ טוען שזה "אוויר צלוב במרתפים". הדשבורד טוען אחרת.', 'Slytherin leads in sick days by a wide margin. Snape blames "the damp air in the dungeons". The dashboard says otherwise.'),
    [_t('רייבנקלו', 'Ravenclaw')]: _t('ברייבנקלו כמעט לא מנצלים חופשות, פליטוויק נאלץ לשלוח סגל הביתה בכוח. גם זו חריגה שצריך לראות.', 'Ravenclaw barely uses its vacation, and Flitwick has to send staff home by force. That is also an exception worth seeing.'),
    [_t('הפלפאף', 'Hufflepuff')]: _t('הפלפאף מאוזנים להפליא: ניצול חופשה בריא, מעט מחלות. ספראוט מייחסת את זה לתה הצמחים שלה.', 'Hufflepuff is remarkably balanced: healthy vacation use, few sick days. Sprout credits her herbal tea.'),
  };

  function build() {
    ui = Shell.build(root, {
      key: 'hogwarts', title: _t('היעדרויות סגל הוגוורטס: פרופיל בית', 'Hogwarts staff absences: house profile'),
      original: _t('דשבורד היעדרויות: פרופיל מחלקתי (Power BI)', 'Absence dashboard: department profile (Power BI)'),
      about: {
        problem: _t('מנהלי מחלקות לא ידעו לענות על שאלה פשוטה: "האם ההיעדרויות אצלי חריגות ביחס לארגון?" הנתונים ישבו בדוחות רבעוניים של מערכת הנוכחות, בפורמט שאף מנהל לא פותח, ולא היו ערכי סף מוסכמים שקובעים מה בכלל נחשב חריג.', 'Department managers could not answer a simple question: "are absences in my team unusual compared with the organisation?" The data sat in quarterly reports from the attendance system, in a format no manager opens, and there were no agreed thresholds for what counts as unusual.'),
        built: [
          _t('פרופיל מחלקתי עם שלושה מדדי ניצול (מחלה, חופשה וסך היעדרות) מול הממוצע של כלל המחלקות, כך שכל מחלקה רואה בדיוק איפה היא עומדת ומה יש לשפר', 'A department profile with three usage measures (sick leave, vacation and total absence) against the average of all departments, so each one sees exactly where it stands and what to improve'),
          _t('ערכי סף שהוגדרו יחד עם הסמנכ"ל, עם Drill-down לרשימת העובדים שחורגים מהם', 'Thresholds defined together with the VP, with drill-down to the list of employees who exceed them'),
          _t('הרשאות ברמת שורה (RLS): כל מנהל רואה רק את המחלקה שלו; אני והסמנכ"ל רואים את כולן', 'Row-level permissions: each manager sees only their own department; the VP and I see all of them'),
          _t('השוואה תקופתית גמישה (רבעון, מחצית, שלושה רבעונים או שנה), כל תקופה מול המקבילה לה אשתקד, לזיהוי מגמות', 'Flexible period comparison (quarter, half, three quarters or year), each against the same period last year, to spot trends'),
        ],
        tech: [
          _t('Row-Level Security (RLS) ברמת מחלקה', 'Row-Level Security (RLS) per department'),
          _t('Field Parameters להחלפת ציר השוואה', 'Field Parameters to switch the comparison axis'),
          _t('כותרות דינמיות עם SELECTEDVALUE', 'Dynamic titles with SELECTEDVALUE'),
          _t('Bookmarks + Selection Pane לגרף⇄טבלה', 'Bookmarks + Selection Pane for chart⇄table'),
          _t('נרמול נתוני נוכחות רבעוניים ב-Power Query', 'Cleaning up quarterly attendance data in Power Query'),
        ],
        impact: _t('כלי עבודה תפעולי שמנהלי המחלקות פותחים על הנתונים של עצמם. את הצרכים וערכי הסף אפיינתי יחד עם הסמנכ"ל, ואת הדשבורד הצגתי למנהלים שמשתמשים בו.', 'A day-to-day tool that department managers open on their own data. I defined the needs and thresholds with the VP and presented the dashboard to the managers who use it.'),
      },
      tabs: [
        { key: 'profile', label: _t('פרופיל בית', 'House profile') },
        { key: 'compare', label: _t('השוואה לאשתקד', 'Compared with last year') },
      ],
    });
    ui.onTab(() => render());
    built = true;
  }

  const houseStaff = () => D.staff.filter(s => s.house === state.house);
  const avg = (arr, f) => arr.length ? arr.reduce((a, x) => a + f(x), 0) / arr.length : 0;

  function kpiCompare(el, label, houseVal, orgVal, goodIsLow = true) {
    const diff = houseVal - orgVal;
    const isGood = goodIsLow ? diff <= 0 : diff >= 0;
    el.innerHTML = `<div class="kpi">
      <div class="k-label">${label}</div>
      <div class="k-value">${C.pctF(houseVal, 1)}</div>
      <div class="k-sub">${_t('ממוצע בית-ספרי', 'School average')}: ${C.pctF(orgVal, 1)} ·
        <span class="${isGood ? 'up' : 'down'}">${diff >= 0 ? '▲' : '▼'} ${C.pctF(Math.abs(diff), 1)}</span></div>
    </div>`;
  }

  // אריח עם החלפת גרף⇄טבלה (שחזור Bookmarks)
  function toggleTile(el, id, title, sub, renderChart, renderTable) {
    el.innerHTML = `<div class="t-head"><h3>${title}</h3><span class="t-sub">${sub}</span>
      <div class="t-actions">
        <button data-m="chart" class="${state.mode[id] === 'chart' ? 'on' : ''}">◔ ${_t('גרף', 'Chart')}</button>
        <button data-m="table" class="${state.mode[id] === 'table' ? 'on' : ''}">☰ ${_t('טבלה', 'Table')}</button>
      </div></div><div class="tile-body"></div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
      state.mode[id] = b.dataset.m; render();
    }));
    const body = el.querySelector('.tile-body');
    state.mode[id] === 'chart' ? renderChart(body) : renderTable(body);
  }

  /* ================= טאב 1: פרופיל בית ================= */
  function renderProfile(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('בית', 'House')}</label><div id="hg-house"></div></div>
        <div class="slicer"><label>${_t('שנת לימודים', 'School year')}</label><div id="hg-year"></div></div>
      </div>
      <div class="tiles">
        <div class="tile col-12" id="hg-title" style="text-align:center"></div>
        <div class="tile col-4" id="hg-k1"></div>
        <div class="tile col-4" id="hg-k2"></div>
        <div class="tile col-4" id="hg-k3"></div>
        <div class="tile col-4" id="hg-t1"></div>
        <div class="tile col-4" id="hg-t2"></div>
        <div class="tile col-4" id="hg-t3"></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);
    C.seg($('hg-house'), {
      options: D.houses.map(h => ({ key: h.name, label: h.name })), value: state.house,
      onChange: v => { state.house = v || state.house; render(); },
    });
    C.seg($('hg-year'), {
      options: D.years.map(y => ({ key: y, label: y })), value: state.year,
      onChange: v => { state.year = v || state.year; render(); },
    });

    const h = D.houses.find(x => x.name === state.house);
    const staff = houseStaff();
    // כותרת דינמית (שחזור "כותרת מנהל דינמי")
    $('hg-title').innerHTML = `<div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap">
      <span style="width:14px;height:14px;border-radius:4px;background:${h.color};display:inline-block"></span>
      <b style="font-size:19px">${_t(`בית ${h.name}`, `${h.name} House`)}</b>
      <span style="color:var(--ink-2)">${_t('ראש הבית', 'Head of house')}: ${h.head}</span>
      <span style="color:var(--ink-3)">· ${staff.length} ${_t('אנשי סגל', 'staff')} · ${_t('שנת', 'Year')} ${state.year}</span></div>`;

    const yf = state.year === _t('תשנ"ג', '1992-93') ? 0.93 : 1; // אשתקד מעט נמוך יותר
    const hVac = avg(staff, s => s.vacPct) * yf, oVac = avg(D.staff, s => s.vacPct) * yf;
    const hSick = avg(staff, s => s.sickPct) * yf, oSick = avg(D.staff, s => s.sickPct) * yf;
    const hTot = avg(staff, s => s.totPct) * yf, oTot = avg(D.staff, s => s.totPct) * yf;

    kpiCompare($('hg-k1'), _t('ניצול חופשה (סופי שבוע בהוגסמיד)', 'Vacation use (Hogsmeade weekends)'), hVac, oVac, false);
    kpiCompare($('hg-k2'), _t('ניצול מחלה (אגף חולים)', 'Sick leave use (hospital wing)'), hSick, oSick, true);
    kpiCompare($('hg-k3'), _t('סך היעדרות', 'Total absence'), hTot, oTot, true);

    const statusColors = { ok: '#17a478', low: '#059eb1', high: '#b98a00', crit: '#d15d4d' };

    toggleTile($('hg-t1'), 'vac', _t('חופשה: סטטוס סגל', 'Vacation: staff status'), _t('גרף ⇄ טבלה (Bookmarks)', 'Chart ⇄ table (Bookmarks)'),
      body => C.donut(body, {
        items: [
          { label: _t('ניצול תקין (40-80%)', 'Normal use (40-80%)'), key: 'ok', color: statusColors.ok, value: staff.filter(s => s.vacPct >= 40 && s.vacPct <= 80).length },
          { label: _t('ניצול נמוך (<40%)', 'Low use (<40%)'), key: 'low', color: statusColors.low, value: staff.filter(s => s.vacPct < 40).length },
          { label: _t('ניצול גבוה (>80%)', 'High use (>80%)'), key: 'high', color: statusColors.high, value: staff.filter(s => s.vacPct > 80).length },
        ].filter(x => x.value), centerTitle: _t('אנשי סגל', 'Staff'), size: 160, valueLabel: _t('סגל', 'Staff'),
      }),
      body => C.table(body, {
        columns: [
          { key: 'name', label: _t('שם', 'Name') },
          { key: 'vacDays', label: _t('ימי חופשה', 'Vacation days'), num: true },
          { key: 'vacPct', label: _t('אחוז ניצול', 'Usage'), num: true, fmt: v => C.pctF(v) },
        ],
        rows: staff, sortKey: 'vacDays', maxHeight: 230,
      }));

    toggleTile($('hg-t2'), 'sick', _t('מחלה: מעל 15% ניצול', 'Sick leave: over 15% used'), _t('גרף ⇄ טבלה (Bookmarks)', 'Chart ⇄ table (Bookmarks)'),
      body => C.donut(body, {
        items: [
          { label: _t('עד 15% ניצול', 'Up to 15% used'), key: 'ok', color: statusColors.ok, value: staff.filter(s => s.sickPct <= 15).length },
          { label: _t('מעל 15% ניצול', 'Over 15% used'), key: 'high', color: statusColors.crit, value: staff.filter(s => s.sickPct > 15).length },
        ].filter(x => x.value), centerTitle: _t('אנשי סגל', 'Staff'), size: 160, valueLabel: _t('סגל', 'Staff'),
      }),
      body => C.table(body, {
        columns: [
          { key: 'name', label: _t('שם', 'Name') },
          { key: 'sickDays', label: _t('ימי מחלה', 'Sick days'), num: true },
          { key: 'sickPct', label: _t('אחוז ניצול', 'Usage'), num: true, html: v => `${C.pctF(v)} ${v > 15 ? '<span class="pill bad">' + _t('חריג', 'Over limit') + '</span>' : ''}` },
        ],
        rows: staff, sortKey: 'sickDays', maxHeight: 230,
      }));

    toggleTile($('hg-t3'), 'tot', _t('סך היעדרויות: סטטוס', 'Total absence: status'), _t('גרף ⇄ טבלה (Bookmarks)', 'Chart ⇄ table (Bookmarks)'),
      body => C.donut(body, {
        items: [
          { label: _t('תקין', 'Normal'), key: 'ok', color: statusColors.ok, value: staff.filter(s => s.totPct <= 55).length },
          { label: _t('גבוה', 'High'), key: 'high', color: statusColors.high, value: staff.filter(s => s.totPct > 55 && s.totPct <= 75).length },
          { label: _t('חריג', 'Over limit'), key: 'crit', color: statusColors.crit, value: staff.filter(s => s.totPct > 75).length },
        ].filter(x => x.value), centerTitle: _t('אנשי סגל', 'Staff'), size: 160, valueLabel: _t('סגל', 'Staff'),
      }),
      body => C.table(body, {
        columns: [
          { key: 'name', label: _t('שם', 'Name') },
          { key: 'totDays', label: _t('סה"כ ימים', 'Total days'), num: true },
          { key: 'totPct', label: _t('אחוז', 'Percent'), num: true, fmt: v => C.pctF(v) },
        ],
        rows: staff, sortKey: 'totDays', maxHeight: 230,
      }));

    ui.setStory(_t(`${STORIES[state.house]} <span style="color:var(--ink-3)">· בפרויקט המקורי אין בכלל בורר מחלקה: בזכות RLS כל מנהל רואה אוטומטית רק את המחלקה שלו, ואני והסמנכ"ל את כולן. כאן הבורר פתוח כדי שתוכלו לשחק.</span>`, `${STORIES[state.house]} <span style="color:var(--ink-3)">· The original project has no department picker at all: thanks to row-level security each manager automatically sees only their own department, and the VP and I see all of them. Here the picker is open so you can play with it.</span>`));
  }

  /* ================= טאב 2: השוואה לאשתקד ================= */
  function renderCompare(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('בית', 'House')}</label><div id="hc-house"></div></div>
      </div>
      <div class="tiles">
        <div class="tile col-12" id="hc-title" style="text-align:center"></div>
        <div class="tile col-4"><div class="t-head"><h3>${_t('ניצול חופשה מצטבר', 'Cumulative vacation use')}</h3><span class="t-sub">${_t('לפי חודש אקדמי', 'By school month')}</span></div><div id="hc-c1"></div></div>
        <div class="tile col-4"><div class="t-head"><h3>${_t('ניצול מחלה מצטבר', 'Cumulative sick leave use')}</h3><span class="t-sub">${_t('לפי חודש אקדמי', 'By school month')}</span></div><div id="hc-c2"></div></div>
        <div class="tile col-4"><div class="t-head"><h3>${_t('סך היעדרות מצטבר', 'Cumulative total absence')}</h3><span class="t-sub">${_t('לפי חודש אקדמי', 'By school month')}</span></div><div id="hc-c3"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);
    C.seg($('hc-house'), {
      options: D.houses.map(h => ({ key: h.name, label: h.name })), value: state.cmpHouse,
      onChange: v => { state.cmpHouse = v || state.cmpHouse; render(); },
    });

    const h = D.houses.find(x => x.name === state.cmpHouse);
    $('hc-title').innerHTML = `<b style="font-size:17px">${_t(`בית ${h.name}`, `${h.name} House`)}</b>
      <span style="color:var(--ink-2)"> ${_t('· שנת תשנ"ד מול תשנ"ג', '· 1993-94 vs. 1992-93')}</span>
      <span style="color:var(--ink-3)">${_t('(שחזור "כותרת השוואה דינמית")', '(rebuild of a "dynamic comparison title")')}</span>`;

    const ms = D.monthlySeries[state.cmpHouse];
    const mkChart = (id, metric) => C.columns($(id), {
      categories: D.acadMonths.map(m => _t(m.slice(0, 4) + '\'', m.slice(0, 3))),
      series: [
        { name: _t('תשנ"ד', '1993-94'), color: '#059eb1', values: ms[_t('תשנ"ד', '1993-94')][metric] },
        { name: _t('תשנ"ג', '1992-93'), color: '#8ea69b', values: ms[_t('תשנ"ג', '1992-93')][metric] },
      ],
      height: 300, valueFmt: v => C.pctF(v),
    });
    mkChart('hc-c1', 'vac');
    mkChart('hc-c2', 'sick');
    mkChart('hc-c3', 'tot');

    const dSick = ms[_t('תשנ"ד', '1993-94')].sick.at(-1) - ms[_t('תשנ"ג', '1992-93')].sick.at(-1);
    ui.setStory(_t(`ב${h.name}, ניצול המחלה ${dSick >= 0 ? 'עלה' : 'ירד'} ב-<b>${C.pctF(Math.abs(dSick))}</b> לעומת אשתקד. העמוד הזה שחזר שאלה שמנהלים שאלו שוב ושוב, "רגע, ואיך זה היה שנה שעברה?", והפך אותה ללחיצה אחת.`, `In ${h.name}, sick leave use went ${dSick >= 0 ? 'up' : 'down'} by <b>${C.pctF(Math.abs(dSick))}</b> compared with last year. This page took a question managers kept asking, "wait, what was it like last year?", and turned it into one click.`));
  }

  function render() {
    if (!built) build();
    const tab = ui.activeTab;
    if (tab === 'profile') renderProfile(ui.views.profile);
    if (tab === 'compare') renderCompare(ui.views.compare);
  }

  return { render };
})();
