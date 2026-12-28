/* שני דשבורדי המחקר, בשחזור עם נתונים בדיוניים. המבנה לפי הדוחות המקוריים. */
(() => {
  const C = Charts;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const YEARS = [2021, 2022, 2023, 2024, 2025];
  const Q = [['Q1', '#046f7d'], ['Q2', '#17a478'], ['Q3', '#b98a00'], ['Q4', '#bf5884'], [_t('ללא דירוג', 'Unranked'), '#b9b8b3']];
  const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);

  /* ---------- פילטרים משותפים ---------- */
  function slicers(view, id, defs, state, redraw) {
    view.insertAdjacentHTML('afterbegin', `<div class="slicer-bar">${defs.map(d =>
      `<div class="slicer"><label>${d.label}</label><div id="${id}-${d.key}"></div></div>`).join('')}
      <button class="clear-f" id="${id}-clear">${_t('✕ נקה את כל הסינונים', '✕ Clear all filters')}</button></div>`);
    defs.forEach(d => C[d.type || 'seg'](view.querySelector(`#${id}-${d.key}`), {
      options: d.options, value: state[d.key], allLabel: _t('הכל', 'All'),
      onChange: v => { state[d.key] = v; if (d.key === 'fac') state.dep = null; redraw(); }
    }));
    view.querySelector(`#${id}-clear`).onclick = () => { Object.keys(state).forEach(k => k !== 'open' && (state[k] = null)); redraw(); };
  }
  const tile = (id, title, sub, col) => `<div class="tile col-${col}"><div class="t-head"><h3>${title}</h3><span class="t-sub">${sub}</span></div><div id="${id}"></div></div>`;

  /* טבלה עם צלילה: לחיצה על שורה פותחת את הרמה שמתחת */
  function tree(box, levels, rows, cols, open, redraw) {
    const out = [];
    const walk = (list, depth, path) => {
      const keys = [...new Set(list.map(r => r[levels[depth]]))];
      keys.map(k => [k, list.filter(r => r[levels[depth]] === k)])
        .sort((a, b) => sum(b[1], cols[0][1]) - sum(a[1], cols[0][1]))
        .forEach(([k, sub]) => {
          const p = path + '/' + k, leaf = depth === levels.length - 1, on = open.has(p);
          out.push(`<tr><td style="${_t('padding-right', 'padding-left')}:${8 + depth * 22}px">${leaf ? '<span style="display:inline-block;width:26px"></span>'
            : `<button type="button" class="drill" data-p="${p}" aria-expanded="${on}">${on ? '−' : '+'}</button>`} ${k}</td>${cols.map(c => `<td>${c[2](sum(sub, c[1]))}</td>`).join('')}</tr>`);
          if (on && !leaf) walk(sub, depth + 1, p);
        });
    };
    walk(rows, 0, '');
    box.innerHTML = `<div class="tree"><table><thead><tr><th>${cols.head}</th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead>
      <tbody>${out.join('')}<tr class="total"><td>${_t('סך הכל', 'Total')}</td>${cols.map(c => `<td>${c[2](sum(rows, c[1]))}</td>`).join('')}</tr></tbody></table></div>`;
    box.querySelectorAll('.drill').forEach(b => b.onclick = () => { open.has(b.dataset.p) ? open.delete(b.dataset.p) : open.add(b.dataset.p); redraw(); });
  }

  /* =================== תפוקת פרסומים: אוניברסיטת אטלנטיס =================== */
  const ATL = { [_t('הפקולטה לאוקיינוגרפיה', 'Faculty of Oceanography')]: [_t('זרמים ימיים', 'Ocean currents'), _t('שוניות', 'Reefs'), _t('מעמקים', 'Deep sea')], [_t('הפקולטה להנדסת כיפות', 'Faculty of Dome Engineering')]: [_t('חומרים שקופים', 'Transparent materials'), _t('לחץ ואטימה', 'Pressure and sealing')],
    [_t('הפקולטה לארכיאולוגיה', 'Faculty of Archaeology')]: [_t('כתבים אבודים', 'Lost writings'), _t('ערים שקועות', 'Sunken cities')], [_t('הפקולטה לאנרגיה', 'Faculty of Energy')]: [_t('גאות ושפל', 'Tides'), _t('קריסטלים', 'Crystals')], [_t('הפקולטה לרוח', 'Faculty of Humanities')]: [_t('מיתולוגיה', 'Mythology'), _t('בלשנות ימית', 'Marine linguistics'), _t('פילוסופיה', 'Philosophy')] };
  const PUBS = [];
  Object.entries(ATL).forEach(([fac, deps], f) => deps.forEach(dep => YEARS.forEach((y, yi) => {
    const n = int(8, 22) + yi * int(1, 4) + (f < 2 ? 8 : 0);
    const q = [.34, .24, .16, .09].map(p => Math.round(n * p * (.75 + rnd() * .5)));
    q.push(Math.max(0, n - sum(q, x => x)));
    PUBS.push({ inst: _t('אוניברסיטת אטלנטיס', 'Atlantis University'), fac, dep, y, q, n: sum(q, x => x), top: Math.round(q[0] * (.3 + rnd() * .3)) });
  })));

  function pubsDash() {
    const root = document.getElementById('page-pubs'), state = { year: null, fac: null, dep: null, open: new Set(['/' + _t('אוניברסיטת אטלנטיס', 'Atlantis University')]) };
    let ui;
    const build = () => ui = Shell.build(root, {
      key: 'pubs', title: _t('אוניברסיטת אטלנטיס: תפוקת פרסומים', 'Atlantis University: publication output'), original: _t('תפוקת פרסומים ודירוג כתבי עת (Power BI)', 'Publication output and journal ranking (Power BI)'),
      about: { problem: _t('רשות המחקר צריכה לראות כמה פורסם, איפה, ובאיזו איכות, ברמת המוסד, הפקולטה והמחלקה.', 'The research authority needs to see how much was published, where, and at what quality, at institution, faculty and department level.'),
        built: [_t('איחוד קבצי פרסומים משנים שונות', 'Combining publication files from different years'), _t('פילוח לפי רבעון כתב העת וסימון העשירון העליון', 'Breakdown by journal quartile, with the top 10% marked'), _t('טבלה עם צלילה ממוסד לפקולטה ולמחלקה', 'A table that drills from institution to faculty and department')],
        tech: [_t('Power Query: נרמול שמות פקולטות ודירוגים', 'Power Query: standardising faculty names and rankings'), _t('מדדי DAX לפי היררכיה', 'DAX measures by hierarchy'), _t('Bookmark לניקוי הסינונים', 'Bookmark to clear the filters')] },
      tabs: [{ key: 'main', label: _t('פרסומים ודירוג', 'Publications and ranking') }]
    });
    function draw() {
      if (!ui) build();
      const view = ui.views.main;
      const f = (r, skip) => (skip === 'year' || !state.year || r.y === +state.year) && (!state.fac || r.fac === state.fac) && (!state.dep || r.dep === state.dep);
      const rows = PUBS.filter(r => f(r)), trend = PUBS.filter(r => f(r, 'year'));
      view.innerHTML = `<div class="tiles"><div class="tile col-4" id="pb-k1"></div><div class="tile col-4" id="pb-k2"></div><div class="tile col-4" id="pb-k3"></div>
        ${tile('pb-years', _t('פרסומים לפי שנה', 'Publications by year'), _t('לחיצה על שנה מסננת', 'Click a year to filter'), 6)}${tile('pb-q', _t('פילוח לפי דירוג כתב העת', 'Breakdown by journal ranking'), _t('אחוזים בכל שנה', 'Percent within each year'), 6)}
        ${tile('pb-tree', _t('פילוח לפי מוסד, פקולטה ומחלקה', 'By institution, faculty and department'), _t('לחצו + כדי לצלול', 'Click + to drill down'), 12)}</div>`;
      slicers(view, 'pb', [{ key: 'year', label: _t('שנה', 'Year'), options: YEARS },
        { key: 'fac', label: _t('פקולטה', 'Faculty'), type: 'select', options: Object.keys(ATL) },
        { key: 'dep', label: _t('מחלקה', 'Department'), type: 'select', options: state.fac ? ATL[state.fac] : Object.values(ATL).flat() }], state, draw);
      const $ = id => view.querySelector('#' + id);
      C.kpi($('pb-k1'), { label: _t('פרסומים', 'Publications'), value: C.fmt(sum(rows, r => r.n)), accent: true, sub: state.year ? _t('בשנת ', 'In ') + state.year : _t('בחמש שנים', 'Over five years') });
      C.kpi($('pb-k2'), { label: _t('בעשירון העליון (TOP 10%)', 'In the top 10%'), value: C.fmt(sum(rows, r => r.top)), sub: C.pctF(sum(rows, r => r.top) / sum(rows, r => r.n) * 100, 1) + _t(' מהפרסומים', ' of publications') });
      C.kpi($('pb-k3'), { label: _t('בכתבי עת Q1', 'In Q1 journals'), value: C.fmt(sum(rows, r => r.q[0])), sub: C.pctF(sum(rows, r => r.q[0]) / sum(rows, r => r.n) * 100, 1) + _t(' מהפרסומים', ' of publications') });
      C.columns($('pb-years'), { categories: YEARS.map(String), keys: YEARS.map(String), showValues: true, height: 260, selectedKey: state.year && String(state.year),
        series: [{ name: _t('סך הפרסומים', 'All publications'), color: '#046f7d', values: YEARS.map(y => sum(trend.filter(r => r.y === y), r => r.n)) },
          { name: 'TOP 10%', color: '#b98a00', values: YEARS.map(y => sum(trend.filter(r => r.y === y), r => r.top)) }],
        onClick: it => { state.year = String(state.year) === it.key ? null : +it.key; draw(); } });
      C.stack100($('pb-q'), { keys: Q.map(([k, color]) => ({ key: k, label: k, name: k, color })), labelWidth: 46,
        rows: YEARS.map(y => ({ label: String(y), parts: Object.fromEntries(Q.map(([k], i) => [k, sum(trend.filter(r => r.y === y), r => r.q[i])])) })) });
      
      const cols = [[_t('מספר פרסומים', 'Publications'), r => r.n, C.fmt], ['TOP 10%', r => r.top, C.fmt]]; cols.head = _t('מוסד · פקולטה · מחלקה', 'Institution · Faculty · Department');
      tree($('pb-tree'), ['inst', 'fac', 'dep'], rows, cols, state.open, draw);
      ui.setStory(state.fac ? _t(`מסוננת <b>${state.fac}</b>. כל הכרטיסים והגרפים מחושבים מחדש.`, `Filtered to <b>${state.fac}</b>. All cards and charts are recalculated.`) : _t('בחרו פקולטה, לחצו על שנה, או פתחו שורה בטבלה כדי לצלול.', 'Pick a faculty, click a year, or open a table row to drill down.'));
    }
    return { render: draw };
  }

  /* =================== תקציבי מחקר: מכון המחקר של מאדים =================== */
  const MARS = { [_t('אגף חקלאות בכיפה', 'Dome Agriculture Division')]: [_t('גידולים', 'Crops'), _t('קרקע', 'Soil')], [_t('אגף מים וקרח', 'Water and Ice Division')]: [_t('קידוחים', 'Drilling'), _t('טיהור', 'Purification')], [_t('אגף אנרגיה', 'Energy Division')]: [_t('שמש', 'Solar'), _t('היתוך', 'Fusion')],
    [_t('אגף רפואת חלל', 'Space Medicine Division')]: [_t('קרינה', 'Radiation'), _t('כבידה נמוכה', 'Low gravity')], [_t('אגף רובוטיקה', 'Robotics Division')]: [_t('רוברים', 'Rovers'), _t('ניווט', 'Navigation')] };
  const STAFF = { [_t('אגף חקלאות בכיפה', 'Dome Agriculture Division')]: 38, [_t('אגף מים וקרח', 'Water and Ice Division')]: 29, [_t('אגף אנרגיה', 'Energy Division')]: 45, [_t('אגף רפואת חלל', 'Space Medicine Division')]: 33, [_t('אגף רובוטיקה', 'Robotics Division')]: 24 };
  const FUND = [[_t('קרן הכוכב האדום', 'Red Planet Fund'), _t('כן', 'Yes')], [_t('סוכנות כדור הארץ', 'Earth Agency'), _t('כן', 'Yes')], [_t('איגוד המושבות', 'Colonies Union'), _t('לא', 'No')], [_t('תורם פרטי', 'Private donor'), _t('לא', 'No')]];
  const GRANTS = [];
  Object.entries(MARS).forEach(([fac, deps]) => deps.forEach(dep => YEARS.forEach((y, yi) => FUND.forEach(([fund, comp]) => {
    const n = int(0, 4) + (yi > 2 ? 1 : 0); if (n) GRANTS.push({ y, fac, dep, fund, comp, n, sum: n * int(90, 520) * 1000 });
  }))));
  const OUT = Object.keys(MARS).map(fac => ({ fac, staff: STAFF[fac], pubs: int(45, 190), grants: sum(GRANTS.filter(g => g.fac === fac && g.y === 2025), g => g.n), money: sum(GRANTS.filter(g => g.fac === fac && g.y === 2025), g => g.sum) }));
  const ils = v => v >= 1e6 ? C.fmt(v / 1e6, 1) + _t(' מ׳ ₪', 'M ₪') : C.fmt(v) + ' ₪';

  function budgetDash() {
    const root = document.getElementById('page-research'), state = { year: null, fac: null, comp: null, open: new Set() }, out = { fac: null };
    let ui;
    const build = () => {
      ui = Shell.build(root, {
        key: 'research', title: _t('מכון המחקר של מאדים: תקציבים ותפוקה', 'Mars Research Institute: budgets and output'), original: _t('תקציבי רשות המחקר (Power BI)', 'Research authority budgets (Power BI)'),
        about: { problem: _t('תמונה אחת של התקציבים, המחקרים והתפוקה, לפי שנה, פקולטה, מחלקה וגורם מממן.', 'One picture of budgets, research projects and output, by year, faculty, department and funder.'),
          built: [_t('עמוד תקציב ומחקרים עם צלילה עד לגורם המממן', 'Budget and research page with drill-down to the funder'), _t('עמוד תפוקה: פרסומים ותקציב לחבר סגל', 'Output page: publications and budget per faculty member'), _t('סינון לפי שנה, פקולטה וקרן תחרותית', 'Filtering by year, faculty and competitive fund')],
          tech: [_t('מידול של מחקרים, פקולטות ושנים', 'Data model for research projects, faculties and years'), _t('מדדים נפרדים לספירה מוסדית ופקולטית', 'Separate measures for institution and faculty counts'), _t('Bookmark לניקוי הסינונים', 'Bookmark to clear the filters')] },
        tabs: [{ key: 'budget', label: _t('תקציב ומחקרים', 'Budget and research') }, { key: 'output', label: _t('תפוקה 2025', 'Output 2025') }]
      });
      ui.onTab(() => draw());
    };
    function budget() {
      const view = ui.views.budget;
      const f = (g, skip) => (skip === 'year' || !state.year || g.y === +state.year) && (!state.fac || g.fac === state.fac) && (!state.comp || g.comp === state.comp);
      const rows = GRANTS.filter(g => f(g)), trend = GRANTS.filter(g => f(g, 'year'));
      view.innerHTML = `<div class="tiles"><div class="tile col-4" id="rb-k1"></div><div class="tile col-4" id="rb-k2"></div><div class="tile col-4" id="rb-k3"></div>
        ${tile('rb-sum', _t('תקציב לפי שנה', 'Budget by year'), _t('לחיצה על שנה מסננת', 'Click a year to filter'), 6)}${tile('rb-n', _t('מספר מחקרים לפי שנה', 'Research projects by year'), _t('לחיצה על שנה מסננת', 'Click a year to filter'), 6)}
        ${tile('rb-tree', _t('מחקרים לפי פקולטה, מחלקה וגורם מממן', 'Research projects by faculty, department and funder'), _t('לחצו + כדי לצלול', 'Click + to drill down'), 12)}</div>`;
      slicers(view, 'rb', [{ key: 'year', label: _t('שנה', 'Year'), options: YEARS }, { key: 'fac', label: _t('פקולטה', 'Faculty'), type: 'select', options: Object.keys(MARS) },
        { key: 'comp', label: _t('קרן תחרותית?', 'Competitive fund?'), options: [_t('כן', 'Yes'), _t('לא', 'No')] }], state, draw);
      const $ = id => view.querySelector('#' + id), total = sum(rows, g => g.sum), n = sum(rows, g => g.n);
      C.kpi($('rb-k1'), { label: _t('סך תקציב', 'Total budget'), value: ils(total), accent: true, sub: state.year ? _t('בשנת ', 'In ') + state.year : _t('בחמש שנים', 'Over five years') });
      C.kpi($('rb-k2'), { label: _t('מספר מחקרים', 'Research projects'), value: C.fmt(n), sub: _t('במוסד', 'Across the institute') });
      C.kpi($('rb-k3'), { label: _t('תקציב ממוצע למחקר', 'Average budget per project'), value: n ? ils(Math.round(total / n)) : '-', sub: _t('בחיתוך הנוכחי', 'Current selection') });
      const col = (box, name, color, f2, fmtv) => C.columns(box, { categories: YEARS.map(String), keys: YEARS.map(String), height: 250, showValues: true, valueFmt: fmtv,
        selectedKey: state.year && String(state.year), series: [{ name, color, values: YEARS.map(y => sum(trend.filter(g => g.y === y), f2)) }],
        onClick: it => { state.year = String(state.year) === it.key ? null : +it.key; draw(); } });
      col($('rb-sum'), _t('תקציב (מ׳ ₪)', 'Budget (M ₪)'), '#a83c2d', g => g.sum / 1e6, v => C.fmt(v, 1));
      col($('rb-n'), _t('מחקרים', 'Projects'), '#b98a00', g => g.n, C.fmt);
      const cols = [[_t('סך תקציב', 'Total budget'), g => g.sum, ils], [_t('מספר מחקרים', 'Research projects'), g => g.n, C.fmt]]; cols.head = _t('פקולטה · מחלקה · גורם מממן', 'Faculty · Department · Funder');
      tree($('rb-tree'), ['fac', 'dep', 'fund'], rows, cols, state.open, draw);
      ui.setStory(state.comp === _t('כן', 'Yes') ? _t('רק קרנות תחרותיות. שימו לב איך התמהיל בין הפקולטות משתנה.', 'Competitive funds only. Notice how the mix between faculties changes.') : _t('לחצו על שנה, סננו לפי קרן, או פתחו פקולטה עד לגורם המממן.', 'Click a year, filter by fund, or open a faculty down to the funder.'));
    }
    function output() {
      const view = ui.views.output, rows = OUT.filter(o => !out.fac || o.fac === out.fac);
      const staff = sum(rows, o => o.staff), pubs = sum(rows, o => o.pubs);
      view.innerHTML = `<div class="tiles"><div class="tile col-3" id="ro-k1"></div><div class="tile col-3" id="ro-k2"></div><div class="tile col-3" id="ro-k3"></div><div class="tile col-3" id="ro-k4"></div>
        ${tile('ro-a', _t('פרסומים לפי פקולטה', 'Publications by faculty'), _t('לחיצה מסננת', 'Click to filter'), 6)}${tile('ro-b', _t('פרסומים לחבר סגל', 'Publications per faculty member'), _t('תפוקה יחסית', 'Relative output'), 6)}${tile('ro-t', _t('טבלת תפוקה', 'Output table'), '2025', 12)}</div>`;
      slicers(view, 'ro', [{ key: 'fac', label: _t('פקולטה', 'Faculty'), type: 'select', options: Object.keys(MARS) }], out, draw);
      const $ = id => view.querySelector('#' + id);
      C.kpi($('ro-k1'), { label: _t('סך פרסומים', 'Total publications'), value: C.fmt(pubs), accent: true });
      C.kpi($('ro-k2'), { label: _t('חברי סגל', 'Faculty members'), value: C.fmt(staff) });
      C.kpi($('ro-k3'), { label: _t('פרסומים לחבר סגל', 'Publications per faculty member'), value: C.fmt(pubs / staff, 2) });
      C.kpi($('ro-k4'), { label: _t('תקציב לחבר סגל', 'Budget per faculty member'), value: ils(Math.round(sum(rows, o => o.money) / staff)) });
      const bars = (box, val, color, fmtv) => C.hbars(box, { valueFmt: fmtv, selectedKey: out.fac, labelWidth: 130,
        items: OUT.map(o => ({ key: o.fac, label: o.fac.replace(_t('אגף ', ' Division'), ''), value: val(o), color })).sort((a, b) => b.value - a.value),
        onClick: it => { out.fac = out.fac === it.key ? null : it.key; draw(); } });
      bars($('ro-a'), o => o.pubs, '#a83c2d', C.fmt);
      bars($('ro-b'), o => +(o.pubs / o.staff).toFixed(2), '#046f7d', v => C.fmt(v, 2));
      C.table($('ro-t'), { columns: [{ key: 'fac', label: _t('פקולטה', 'Faculty') }, { key: 'staff', label: _t('חברי סגל', 'Faculty members'), num: true }, { key: 'grants', label: _t('מחקרים', 'Projects'), num: true },
        { key: 'money', label: _t('תקציב', 'Budget'), num: true, fmt: ils }, { key: 'pubs', label: _t('פרסומים', 'Publications'), num: true }], rows });
      ui.setStory(_t('מבט יחסי: פקולטה קטנה יכולה להוביל בפרסומים לחבר סגל.', 'A relative view: a small faculty can lead in publications per member.'));
    }
    function draw() { if (!ui) build(); (ui.activeTab === 'output' ? output : budget)(); }
    return { render: draw };
  }
  window.DashPubs = pubsDash();
  window.DashResearch = budgetDash();
})();
