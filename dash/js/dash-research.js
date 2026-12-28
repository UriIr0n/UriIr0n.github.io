/* שני דשבורדי המחקר, בשחזור עם נתונים בדיוניים. המבנה לפי הדוחות המקוריים. */
(() => {
  const C = Charts;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const YEARS = [2021, 2022, 2023, 2024, 2025];
  const Q = [['Q1', '#046f7d'], ['Q2', '#17a478'], ['Q3', '#b98a00'], ['Q4', '#bf5884'], ['ללא דירוג', '#b9b8b3']];
  const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);

  /* ---------- פילטרים משותפים ---------- */
  function slicers(view, id, defs, state, redraw) {
    view.insertAdjacentHTML('afterbegin', `<div class="slicer-bar">${defs.map(d =>
      `<div class="slicer"><label>${d.label}</label><div id="${id}-${d.key}"></div></div>`).join('')}
      <button class="clear-f" id="${id}-clear">✕ נקה את כל הסינונים</button></div>`);
    defs.forEach(d => C[d.type || 'seg'](view.querySelector(`#${id}-${d.key}`), {
      options: d.options, value: state[d.key], allLabel: 'הכל',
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
          out.push(`<tr><td style="padding-right:${8 + depth * 22}px">${leaf ? '<span style="display:inline-block;width:26px"></span>'
            : `<button type="button" class="drill" data-p="${p}" aria-expanded="${on}">${on ? '−' : '+'}</button>`} ${k}</td>${cols.map(c => `<td>${c[2](sum(sub, c[1]))}</td>`).join('')}</tr>`);
          if (on && !leaf) walk(sub, depth + 1, p);
        });
    };
    walk(rows, 0, '');
    box.innerHTML = `<div class="tree"><table><thead><tr><th>${cols.head}</th>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead>
      <tbody>${out.join('')}<tr class="total"><td>סך הכל</td>${cols.map(c => `<td>${c[2](sum(rows, c[1]))}</td>`).join('')}</tr></tbody></table></div>`;
    box.querySelectorAll('.drill').forEach(b => b.onclick = () => { open.has(b.dataset.p) ? open.delete(b.dataset.p) : open.add(b.dataset.p); redraw(); });
  }

  /* =================== תפוקת פרסומים: אוניברסיטת אטלנטיס =================== */
  const ATL = { 'הפקולטה לאוקיינוגרפיה': ['זרמים ימיים', 'שוניות', 'מעמקים'], 'הפקולטה להנדסת כיפות': ['חומרים שקופים', 'לחץ ואטימה'],
    'הפקולטה לארכיאולוגיה': ['כתבים אבודים', 'ערים שקועות'], 'הפקולטה לאנרגיה': ['גאות ושפל', 'קריסטלים'], 'הפקולטה לרוח': ['מיתולוגיה', 'בלשנות ימית', 'פילוסופיה'] };
  const PUBS = [];
  Object.entries(ATL).forEach(([fac, deps], f) => deps.forEach(dep => YEARS.forEach((y, yi) => {
    const n = int(8, 22) + yi * int(1, 4) + (f < 2 ? 8 : 0);
    const q = [.34, .24, .16, .09].map(p => Math.round(n * p * (.75 + rnd() * .5)));
    q.push(Math.max(0, n - sum(q, x => x)));
    PUBS.push({ inst: 'אוניברסיטת אטלנטיס', fac, dep, y, q, n: sum(q, x => x), top: Math.round(q[0] * (.3 + rnd() * .3)) });
  })));

  function pubsDash() {
    const root = document.getElementById('page-pubs'), state = { year: null, fac: null, dep: null, open: new Set(['/אוניברסיטת אטלנטיס']) };
    let ui;
    const build = () => ui = Shell.build(root, {
      key: 'pubs', title: 'אוניברסיטת אטלנטיס: תפוקת פרסומים', original: 'תפוקת פרסומים ודירוג כתבי עת (Power BI)',
      about: { problem: 'רשות המחקר צריכה לראות כמה פורסם, איפה, ובאיזו איכות, ברמת המוסד, הפקולטה והמחלקה.',
        built: ['איחוד קבצי פרסומים משנים שונות', 'פילוח לפי רבעון כתב העת וסימון העשירון העליון', 'טבלה עם צלילה ממוסד לפקולטה ולמחלקה'],
        tech: ['Power Query: נרמול שמות פקולטות ודירוגים', 'מדדי DAX לפי היררכיה', 'Bookmark לניקוי הסינונים'] },
      tabs: [{ key: 'main', label: 'פרסומים ודירוג' }]
    });
    function draw() {
      if (!ui) build();
      const view = ui.views.main;
      const f = (r, skip) => (skip === 'year' || !state.year || r.y === +state.year) && (!state.fac || r.fac === state.fac) && (!state.dep || r.dep === state.dep);
      const rows = PUBS.filter(r => f(r)), trend = PUBS.filter(r => f(r, 'year'));
      view.innerHTML = `<div class="tiles"><div class="tile col-4" id="pb-k1"></div><div class="tile col-4" id="pb-k2"></div><div class="tile col-4" id="pb-k3"></div>
        ${tile('pb-years', 'פרסומים לפי שנה', 'לחיצה על שנה מסננת', 6)}${tile('pb-q', 'פילוח לפי דירוג כתב העת', 'אחוזים בכל שנה', 6)}
        ${tile('pb-tree', 'פילוח לפי מוסד, פקולטה ומחלקה', 'לחצו + כדי לצלול', 12)}</div>`;
      slicers(view, 'pb', [{ key: 'year', label: 'שנה', options: YEARS },
        { key: 'fac', label: 'פקולטה', type: 'select', options: Object.keys(ATL) },
        { key: 'dep', label: 'מחלקה', type: 'select', options: state.fac ? ATL[state.fac] : Object.values(ATL).flat() }], state, draw);
      const $ = id => view.querySelector('#' + id);
      C.kpi($('pb-k1'), { label: 'פרסומים', value: C.fmt(sum(rows, r => r.n)), accent: true, sub: state.year ? 'בשנת ' + state.year : 'בחמש שנים' });
      C.kpi($('pb-k2'), { label: 'בעשירון העליון (TOP 10%)', value: C.fmt(sum(rows, r => r.top)), sub: C.pctF(sum(rows, r => r.top) / sum(rows, r => r.n) * 100, 1) + ' מהפרסומים' });
      C.kpi($('pb-k3'), { label: 'בכתבי עת Q1', value: C.fmt(sum(rows, r => r.q[0])), sub: C.pctF(sum(rows, r => r.q[0]) / sum(rows, r => r.n) * 100, 1) + ' מהפרסומים' });
      C.columns($('pb-years'), { categories: YEARS.map(String), keys: YEARS.map(String), showValues: true, height: 260, selectedKey: state.year && String(state.year),
        series: [{ name: 'סך הפרסומים', color: '#046f7d', values: YEARS.map(y => sum(trend.filter(r => r.y === y), r => r.n)) },
          { name: 'TOP 10%', color: '#b98a00', values: YEARS.map(y => sum(trend.filter(r => r.y === y), r => r.top)) }],
        onClick: it => { state.year = String(state.year) === it.key ? null : +it.key; draw(); } });
      C.stack100($('pb-q'), { keys: Q.map(([k, color]) => ({ key: k, label: k, name: k, color })), labelWidth: 46,
        rows: YEARS.map(y => ({ label: String(y), parts: Object.fromEntries(Q.map(([k], i) => [k, sum(trend.filter(r => r.y === y), r => r.q[i])])) })) });
      
      const cols = [['מספר פרסומים', r => r.n, C.fmt], ['TOP 10%', r => r.top, C.fmt]]; cols.head = 'מוסד · פקולטה · מחלקה';
      tree($('pb-tree'), ['inst', 'fac', 'dep'], rows, cols, state.open, draw);
      ui.setStory(state.fac ? `מסוננת <b>${state.fac}</b>. כל הכרטיסים והגרפים מחושבים מחדש.` : 'בחרו פקולטה, לחצו על שנה, או פתחו שורה בטבלה כדי לצלול.');
    }
    return { render: draw };
  }

  /* =================== תקציבי מחקר: מכון המחקר של מאדים =================== */
  const MARS = { 'אגף חקלאות בכיפה': ['גידולים', 'קרקע'], 'אגף מים וקרח': ['קידוחים', 'טיהור'], 'אגף אנרגיה': ['שמש', 'היתוך'],
    'אגף רפואת חלל': ['קרינה', 'כבידה נמוכה'], 'אגף רובוטיקה': ['רוברים', 'ניווט'] };
  const STAFF = { 'אגף חקלאות בכיפה': 38, 'אגף מים וקרח': 29, 'אגף אנרגיה': 45, 'אגף רפואת חלל': 33, 'אגף רובוטיקה': 24 };
  const FUND = [['קרן הכוכב האדום', 'כן'], ['סוכנות כדור הארץ', 'כן'], ['איגוד המושבות', 'לא'], ['תורם פרטי', 'לא']];
  const GRANTS = [];
  Object.entries(MARS).forEach(([fac, deps]) => deps.forEach(dep => YEARS.forEach((y, yi) => FUND.forEach(([fund, comp]) => {
    const n = int(0, 4) + (yi > 2 ? 1 : 0); if (n) GRANTS.push({ y, fac, dep, fund, comp, n, sum: n * int(90, 520) * 1000 });
  }))));
  const OUT = Object.keys(MARS).map(fac => ({ fac, staff: STAFF[fac], pubs: int(45, 190), grants: sum(GRANTS.filter(g => g.fac === fac && g.y === 2025), g => g.n), money: sum(GRANTS.filter(g => g.fac === fac && g.y === 2025), g => g.sum) }));
  const ils = v => v >= 1e6 ? C.fmt(v / 1e6, 1) + ' מ׳ ₪' : C.fmt(v) + ' ₪';

  function budgetDash() {
    const root = document.getElementById('page-research'), state = { year: null, fac: null, comp: null, open: new Set() }, out = { fac: null };
    let ui;
    const build = () => {
      ui = Shell.build(root, {
        key: 'research', title: 'מכון המחקר של מאדים: תקציבים ותפוקה', original: 'תקציבי רשות המחקר (Power BI)',
        about: { problem: 'תמונה אחת של התקציבים, המחקרים והתפוקה, לפי שנה, פקולטה, מחלקה וגורם מממן.',
          built: ['עמוד תקציב ומחקרים עם צלילה עד לגורם המממן', 'עמוד תפוקה: פרסומים ותקציב לחבר סגל', 'סינון לפי שנה, פקולטה וקרן תחרותית'],
          tech: ['מידול של מחקרים, פקולטות ושנים', 'מדדים נפרדים לספירה מוסדית ופקולטית', 'Bookmark לניקוי הסינונים'] },
        tabs: [{ key: 'budget', label: 'תקציב ומחקרים' }, { key: 'output', label: 'תפוקה 2025' }]
      });
      ui.onTab(() => draw());
    };
    function budget() {
      const view = ui.views.budget;
      const f = (g, skip) => (skip === 'year' || !state.year || g.y === +state.year) && (!state.fac || g.fac === state.fac) && (!state.comp || g.comp === state.comp);
      const rows = GRANTS.filter(g => f(g)), trend = GRANTS.filter(g => f(g, 'year'));
      view.innerHTML = `<div class="tiles"><div class="tile col-4" id="rb-k1"></div><div class="tile col-4" id="rb-k2"></div><div class="tile col-4" id="rb-k3"></div>
        ${tile('rb-sum', 'תקציב לפי שנה', 'לחיצה על שנה מסננת', 6)}${tile('rb-n', 'מספר מחקרים לפי שנה', 'לחיצה על שנה מסננת', 6)}
        ${tile('rb-tree', 'מחקרים לפי פקולטה, מחלקה וגורם מממן', 'לחצו + כדי לצלול', 12)}</div>`;
      slicers(view, 'rb', [{ key: 'year', label: 'שנה', options: YEARS }, { key: 'fac', label: 'פקולטה', type: 'select', options: Object.keys(MARS) },
        { key: 'comp', label: 'קרן תחרותית?', options: ['כן', 'לא'] }], state, draw);
      const $ = id => view.querySelector('#' + id), total = sum(rows, g => g.sum), n = sum(rows, g => g.n);
      C.kpi($('rb-k1'), { label: 'סך תקציב', value: ils(total), accent: true, sub: state.year ? 'בשנת ' + state.year : 'בחמש שנים' });
      C.kpi($('rb-k2'), { label: 'מספר מחקרים', value: C.fmt(n), sub: 'במוסד' });
      C.kpi($('rb-k3'), { label: 'תקציב ממוצע למחקר', value: n ? ils(Math.round(total / n)) : '-', sub: 'בחיתוך הנוכחי' });
      const col = (box, name, color, f2, fmtv) => C.columns(box, { categories: YEARS.map(String), keys: YEARS.map(String), height: 250, showValues: true, valueFmt: fmtv,
        selectedKey: state.year && String(state.year), series: [{ name, color, values: YEARS.map(y => sum(trend.filter(g => g.y === y), f2)) }],
        onClick: it => { state.year = String(state.year) === it.key ? null : +it.key; draw(); } });
      col($('rb-sum'), 'תקציב (מ׳ ₪)', '#a83c2d', g => g.sum / 1e6, v => C.fmt(v, 1));
      col($('rb-n'), 'מחקרים', '#b98a00', g => g.n, C.fmt);
      const cols = [['סך תקציב', g => g.sum, ils], ['מספר מחקרים', g => g.n, C.fmt]]; cols.head = 'פקולטה · מחלקה · גורם מממן';
      tree($('rb-tree'), ['fac', 'dep', 'fund'], rows, cols, state.open, draw);
      ui.setStory(state.comp === 'כן' ? 'רק קרנות תחרותיות. שימו לב איך התמהיל בין הפקולטות משתנה.' : 'לחצו על שנה, סננו לפי קרן, או פתחו פקולטה עד לגורם המממן.');
    }
    function output() {
      const view = ui.views.output, rows = OUT.filter(o => !out.fac || o.fac === out.fac);
      const staff = sum(rows, o => o.staff), pubs = sum(rows, o => o.pubs);
      view.innerHTML = `<div class="tiles"><div class="tile col-3" id="ro-k1"></div><div class="tile col-3" id="ro-k2"></div><div class="tile col-3" id="ro-k3"></div><div class="tile col-3" id="ro-k4"></div>
        ${tile('ro-a', 'פרסומים לפי פקולטה', 'לחיצה מסננת', 6)}${tile('ro-b', 'פרסומים לחבר סגל', 'תפוקה יחסית', 6)}${tile('ro-t', 'טבלת תפוקה', '2025', 12)}</div>`;
      slicers(view, 'ro', [{ key: 'fac', label: 'פקולטה', type: 'select', options: Object.keys(MARS) }], out, draw);
      const $ = id => view.querySelector('#' + id);
      C.kpi($('ro-k1'), { label: 'סך פרסומים', value: C.fmt(pubs), accent: true });
      C.kpi($('ro-k2'), { label: 'חברי סגל', value: C.fmt(staff) });
      C.kpi($('ro-k3'), { label: 'פרסומים לחבר סגל', value: C.fmt(pubs / staff, 2) });
      C.kpi($('ro-k4'), { label: 'תקציב לחבר סגל', value: ils(Math.round(sum(rows, o => o.money) / staff)) });
      const bars = (box, val, color, fmtv) => C.hbars(box, { valueFmt: fmtv, selectedKey: out.fac, labelWidth: 130,
        items: OUT.map(o => ({ key: o.fac, label: o.fac.replace('אגף ', ''), value: val(o), color })).sort((a, b) => b.value - a.value),
        onClick: it => { out.fac = out.fac === it.key ? null : it.key; draw(); } });
      bars($('ro-a'), o => o.pubs, '#a83c2d', C.fmt);
      bars($('ro-b'), o => +(o.pubs / o.staff).toFixed(2), '#046f7d', v => C.fmt(v, 2));
      C.table($('ro-t'), { columns: [{ key: 'fac', label: 'פקולטה' }, { key: 'staff', label: 'חברי סגל', num: true }, { key: 'grants', label: 'מחקרים', num: true },
        { key: 'money', label: 'תקציב', num: true, fmt: ils }, { key: 'pubs', label: 'פרסומים', num: true }], rows });
      ui.setStory('מבט יחסי: פקולטה קטנה יכולה להוביל בפרסומים לחבר סגל.');
    }
    function draw() { if (!ui) build(); (ui.activeTab === 'output' ? output : budget)(); }
    return { render: draw };
  }
  window.DashPubs = pubsDash();
  window.DashResearch = budgetDash();
})();
