/* =====================================================================
   דשבורד 5 - פילוח עובדים | המשלחת האולימפית
   שחזור של "פילוח עובדים" - דמוגרפיה עם חיתוך צולב מלא
   ===================================================================== */
const DashOlympic = (() => {
  const D = DATA.olympic;
  const C = Charts;
  const root = document.getElementById('page-olympic');

  // כל לחיצה על כל תרשים מסננת את כל השאר (חיתוך צולב כמו ב-Power BI)
  const state = { gender: null, sport: null, ageB: null, tenB: null, center: null };
  let ui = null, built = false;

  function build() {
    ui = Shell.build(root, {
      key: 'olympic', title: _t('המשלחת האולימפית: פילוח הספורטאים', 'The Olympic delegation: athlete breakdown'),
      original: _t('פילוח עובדים: דמוגרפיה ארגונית (Power BI)', 'Employee breakdown: organisation demographics (Power BI)'),
      about: {
        problem: _t('ההנהלה ביקשה "תמונת מצבה" אחת: מי העובדים שלנו? מה הרכב הגילאים והוותק, איך נראית החלוקה המגדרית והגיאוגרפית, ואיך כל זה משתנה כשמסתכלים על אוכלוסייה מסוימת?', 'Management asked for a single snapshot: who are our employees? What is the mix of ages and seniority, how does the gender and geographic split look, and how does all of this change when you focus on a particular group?'),
        built: [
          _t('עמוד דמוגרפיה אחד עם שישה פילוחים מסונכרנים', 'One demographics page with six synchronised breakdowns'),
          _t('חיתוך צולב מלא: לחיצה על כל פלח/מוט מסננת את כל שאר התרשימים', 'Full cross-filtering: clicking any slice or bar filters all the other charts'),
          _t('קבוצות גיל וותק מחושבות (Binning) במקום שדות גולמיים', 'Calculated age and seniority groups instead of raw fields'),
        ],
        tech: [
          _t('עמודות מחושבות ל-Binning של גיל וותק', 'Calculated columns for age and seniority groups'),
          _t('Cross-filtering דו-כיווני מבוקר', 'Controlled two-way cross-filtering'),
          _t('ניקוי נתוני עובדים רגישים ב-Power Query', 'Cleaning sensitive employee data in Power Query'),
        ],
        impact: _t('כלי המצבה השוטף של הארגון: התשובה המהירה לכל שאלה שמתחילה ב"כמה עובדים יש לנו ש...". גם אותו אפיינתי, בניתי והצגתי.', 'The organisation\'s everyday headcount tool: the quick answer to any question starting with "how many employees do we have who...". I scoped, built and presented this one too.'),
      },
      tabs: [{ key: 'main', label: _t('פילוח', 'Breakdown') }],
    });
    built = true;
  }

  const filtered = (skip) => D.list.filter(a =>
    (skip === 'gender' || !state.gender || a.gender === state.gender) &&
    (skip === 'sport' || !state.sport || a.sport === state.sport) &&
    (skip === 'ageB' || !state.ageB || a.ageB === state.ageB) &&
    (skip === 'tenB' || !state.tenB || a.tenB === state.tenB) &&
    (skip === 'center' || !state.center || a.center === state.center));

  const toggle = (k, v) => { state[k] = state[k] === v ? null : v; render(); };
  const anyFilter = () => Object.values(state).some(v => v);

  function renderMain(view) {
    view.innerHTML = `
      <div class="slicer-bar">
        <div class="slicer"><label>${_t('מגדר', 'Gender')}</label><div id="ol-gender"></div></div>
        <div class="slicer"><label>${_t('ענף ספורט (הרכב)', 'Sport (team)')}</label><div id="ol-sport"></div></div>
        <button class="clear-f" id="ol-clear">${_t('✕ נקה את כל החיתוכים', '✕ Clear all filters')}</button>
      </div>
      <div class="tiles">
        <div class="tile col-4" id="ol-kpi"></div>
        <div class="tile col-8"><div class="t-head"><h3>${_t('מגדר', 'Gender')}</h3><span class="t-sub">${_t('לחיצה מסננת הכול', 'Click to filter everything')}</span></div><div id="ol-gdonut"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('קבוצות גיל', 'Age groups')}</h3><span class="t-sub">${_t('לחיצה מסננת', 'Click to filter')}</span></div><div id="ol-age"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('ותק בנבחרת (שנים)', 'Years on the national team')}</h3><span class="t-sub">${_t('לחיצה מסננת', 'Click to filter')}</span></div><div id="ol-ten"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('ענף ספורט', 'Sport')}</h3><span class="t-sub">${_t('במקור: "הרכב" · לחיצה מסננת', 'Originally: "staff group" · click to filter')}</span></div><div id="ol-sportc"></div></div>
        <div class="tile col-6"><div class="t-head"><h3>${_t('מרכז אימון', 'Training center')}</h3><span class="t-sub">${_t('במקור: "איזור" · לחיצה מסננת', 'Originally: "region" · click to filter')}</span></div><div id="ol-center"></div></div>
      </div>`;

    const $ = id => view.querySelector('#' + id);

    C.seg($('ol-gender'), {
      options: D.genders.map(g => ({ key: g.key, label: g.label })), value: state.gender, allLabel: _t('הכל', 'All'),
      onChange: v => { state.gender = v; render(); },
    });
    C.seg($('ol-sport'), {
      options: D.sports.map(s => ({ key: s.key, label: s.label })), value: state.sport, allLabel: _t('הכל', 'All'),
      onChange: v => { state.sport = v; render(); },
    });
    $('ol-clear').addEventListener('click', () => { Object.keys(state).forEach(k => state[k] = null); render(); });

    const all = filtered();
    C.kpi($('ol-kpi'), {
      label: _t('ספורטאים במשלחת', 'Athletes in the delegation'), value: C.fmt(all.length), accent: true,
      sub: anyFilter() ? _t(`מתוך ${D.list.length} · לפי החיתוך הנוכחי`, `Out of ${D.list.length} · current selection`) : _t('סך המשלחת', 'Whole delegation'),
    });

    // מגדר (דונאט קטן)
    const gset = filtered('gender');
    C.donut($('ol-gdonut'), {
      items: D.genders.map(g => ({
        label: g.label, key: g.key, color: g.key === 'f' ? '#bf5884' : '#b98a00',
        value: gset.filter(a => a.gender === g.key).length,
      })).filter(x => x.value), size: 150, centerTitle: _t('ספורטאים', 'Athletes'), valueLabel: _t('ספורטאים', 'Athletes'),
      selectedKey: state.gender,
      emptyHint: _t('אין נתונים בחיתוך הנוכחי · נסו לנקות חיתוך אחד', 'No data for this selection · try clearing a filter'),
      onClick: it => toggle('gender', it.key),
    });

    // גיל
    const aset = filtered('ageB');
    C.columns($('ol-age'), {
      categories: D.ageBuckets.map(b => b.label),
      keys: D.ageBuckets.map(b => b.key),
      series: [{ name: _t('ספורטאים', 'Athletes'), color: '#b98a00', values: D.ageBuckets.map(b => aset.filter(a => a.ageB === b.key).length) }],
      height: 235, showValues: true, selectedKey: state.ageB,
      onClick: it => toggle('ageB', it.key),
    });

    // ותק
    const tset = filtered('tenB');
    C.columns($('ol-ten'), {
      categories: D.tenureBuckets.map(b => b.label),
      keys: D.tenureBuckets.map(b => b.key),
      series: [{ name: _t('ספורטאים', 'Athletes'), color: '#17a478', values: D.tenureBuckets.map(b => tset.filter(a => a.tenB === b.key).length) }],
      height: 235, showValues: true, selectedKey: state.tenB,
      onClick: it => toggle('tenB', it.key),
    });

    // ענף ספורט
    const sset = filtered('sport');
    C.donut($('ol-sportc'), {
      items: D.sports.map(s => ({
        label: s.label, key: s.key, color: s.color,
        value: sset.filter(a => a.sport === s.key).length,
      })).filter(x => x.value), centerTitle: _t('ספורטאים', 'Athletes'), valueLabel: _t('ספורטאים', 'Athletes'),
      selectedKey: state.sport,
      emptyHint: _t('אין נתונים בחיתוך הנוכחי · נסו לנקות חיתוך אחד', 'No data for this selection · try clearing a filter'),
      onClick: it => toggle('sport', it.key),
    });

    // מרכז אימון
    const cset = filtered('center');
    C.columns($('ol-center'), {
      categories: D.centers, keys: D.centers,
      series: [{ name: _t('ספורטאים', 'Athletes'), color: '#059eb1', values: D.centers.map(c => cset.filter(a => a.center === c).length) }],
      height: 235, showValues: true, selectedKey: state.center,
      onClick: it => toggle('center', it.key),
    });

    // סיפור דינמי לפי הסינון
    const wingateShare = C.pctF(D.list.filter(a => a.center === _t('מכון וינגייט', 'Wingate Institute')).length / D.list.length * 100, 0);
    let story;
    if (state.center === _t('אילת', 'Eilat')) {
      story = _t('סיננתם לאילת: כמעט כולם משיט וגלישה. חתך גיאוגרפי אחד, וכל ההיגיון של המשלחת מסתדר לבד.', 'You filtered to Eilat: almost all of them are from sailing and surfing. One geographic cut, and the logic of the delegation falls into place.');
    } else if (state.sport === 'gym') {
      story = _t('סיננתם להתעמלות, שימו לב לקבוצות הגיל: כמעט כולן מתחת ל-23. בפרויקט המקורי, בדיוק ככה קפצו הבדלי פרופיל הגיל בין מחלקות.', 'You filtered to gymnastics, look at the age groups: almost all are under 23. In the original project, this is exactly how differences in age profile between departments jumped out.');
    } else if (anyFilter()) {
      story = _t(`נשארו <b>${all.length} ספורטאים</b> בחיתוך הנוכחי. כל תרשים ממשיך להציג את ההתפלגות שלו בתוך האוכלוסייה המסוננת, בדיוק ההתנהגות של Cross-filtering ב-Power BI.`, `<b>${all.length} athletes</b> remain in the current selection. Each chart keeps showing its own breakdown within the filtered group, exactly how cross-filtering works in Power BI.`);
    } else {
      story = _t(`<b>${wingateShare} מהמשלחת מתאמנת במכון וינגייט</b>, הלב הפועם של הספורט הישראלי. לחצו על כל פלח או מוט וצפו בכל שאר התרשימים מסתננים יחד. זה הקסם של חיתוך צולב.`, `<b>${wingateShare} of the delegation trains at the Wingate Institute</b>, the beating heart of Israeli sport. Click any slice or bar and watch all the other charts filter together. That is the magic of cross-filtering.`);
    }
    ui.setStory(story);
  }

  function render() {
    if (!built) build();
    renderMain(ui.views.main);
  }

  return { render };
})();
