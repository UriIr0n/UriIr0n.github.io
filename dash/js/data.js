/* =====================================================================
   data.js - כל הנתונים באתר בדיוניים לחלוטין (נוצרים דטרמיניסטית)
   ===================================================================== */
const DATA = (() => {

  // מחולל אקראי דטרמיניסטי - אותם "נתונים" בכל טעינה
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ri = (r, min, max) => Math.floor(r() * (max - min + 1)) + min;
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

  const PAL = { s1: '#b98a00', s2: '#bf5884', s3: '#73a434', s4: '#059eb1', s5: '#d15d4d', s6: '#17a478', s7: '#b66100', s8: '#008e89' };
  const MONTHS = [_t('ינואר', 'January'), _t('פברואר', 'February'), _t('מרץ', 'March'), _t('אפריל', 'April'), _t('מאי', 'May'), _t('יוני', 'June'), _t('יולי', 'July'), _t('אוגוסט', 'August'), _t('ספטמבר', 'September'), _t('אוקטובר', 'October'), _t('נובמבר', 'November'), _t('דצמבר', 'December')];

  /* ================= 1) גיוס - NovaTech ================= */
  const recruit = (() => {
    const r = rng(42);
    const depts = [
      { name: _t('פיתוח Backend', 'Backend Development'), group: _t('טכנולוגי', 'Technology') }, { name: _t('פיתוח Frontend', 'Frontend Development'), group: _t('טכנולוגי', 'Technology') },
      { name: _t('דאטה ו-AI', 'Data & AI'), group: _t('טכנולוגי', 'Technology') }, { name: _t('DevOps וענן', 'DevOps & Cloud'), group: _t('טכנולוגי', 'Technology') },
      { name: _t('אבטחת מידע', 'Information Security'), group: _t('טכנולוגי', 'Technology') }, { name: _t('QA ואוטומציה', 'QA & Automation'), group: _t('טכנולוגי', 'Technology') },
      { name: _t('מוצר ועיצוב', 'Product & Design'), group: _t('עסקי', 'Business') }, { name: _t('שיווק', 'Marketing'), group: _t('עסקי', 'Business') },
      { name: _t('מכירות Enterprise', 'Enterprise Sales'), group: _t('עסקי', 'Business') }, { name: _t('הצלחת לקוח', 'Customer Success'), group: _t('עסקי', 'Business') },
      { name: _t('כספים', 'Finance'), group: _t('עסקי', 'Business') }, { name: _t('משאבי אנוש', 'Human Resources'), group: _t('עסקי', 'Business') },
    ];
    const reasons = [_t('החלפה עקב עזיבה', 'Replacing a leaver'), _t('תקן חדש', 'New position'), _t('הרחבת פעילות', 'Business growth'), _t('החלפת חל"ד', 'Parental leave cover'), _t('ניוד פנימי', 'Internal move')];
    const fillTypes = [_t('גיוס חיצוני', 'External hire'), _t('ניוד פנימי', 'Internal move'), _t('מיקור חוץ', 'Outsourcing')];
    const titles = {
      [_t('פיתוח Backend', 'Backend Development')]: [_t('מהנדס/ת Backend Senior', 'Senior Backend Engineer'), _t('מפתח/ת Java', 'Java Developer'), _t('ראש צוות Backend', 'Backend Team Lead'), _t('מפתח/ת Python', 'Python Developer')],
      [_t('פיתוח Frontend', 'Frontend Development')]: [_t('מפתח/ת React Senior', 'Senior React Developer'), _t('מפתח/ת Frontend', 'Frontend Developer'), _t('מוביל/ה טכני/ת Web', 'Web Tech Lead')],
      [_t('דאטה ו-AI', 'Data & AI')]: ['Data Scientist', _t('מהנדס/ת דאטה', 'Data Engineer'), _t('אנליסט/ית BI', 'BI Analyst'), _t('חוקר/ת ML', 'ML Researcher')],
      [_t('DevOps וענן', 'DevOps & Cloud')]: [_t('מהנדס/ת DevOps', 'DevOps Engineer'), _t('ארכיטקט/ית ענן', 'Cloud Architect'), 'SRE'],
      [_t('אבטחת מידע', 'Information Security')]: [_t('אנליסט/ית SOC', 'SOC Analyst'), _t('מומחה/ית אבטחת ענן', 'Cloud Security Specialist'), _t('CISO סגן/ית', 'Deputy CISO')],
      [_t('QA ואוטומציה', 'QA & Automation')]: [_t('מהנדס/ת אוטומציה', 'Automation Engineer'), _t('בודק/ת QA', 'QA Tester'), _t('ראש צוות QA', 'QA Team Lead')],
      [_t('מוצר ועיצוב', 'Product & Design')]: [_t('מנהל/ת מוצר', 'Product Manager'), _t('מעצב/ת UX/UI', 'UX/UI Designer'), _t('מנהל/ת מוצר בכיר/ה', 'Senior Product Manager')],
      [_t('שיווק', 'Marketing')]: [_t('מנהל/ת שיווק דיגיטלי', 'Digital Marketing Manager'), _t('מנהל/ת קמפיינים', 'Campaign Manager'), _t('כותב/ת תוכן', 'Content Writer')],
      [_t('מכירות Enterprise', 'Enterprise Sales')]: [_t('מנהל/ת מכירות שטח', 'Field Sales Manager'), 'Account Executive', 'SDR'],
      [_t('הצלחת לקוח', 'Customer Success')]: [_t('מנהל/ת הצלחת לקוח', 'Customer Success Manager'), _t('מוביל/ת Onboarding', 'Onboarding Lead')],
      [_t('כספים', 'Finance')]: [_t('חשב/ת שכר', 'Payroll Accountant'), _t('אנליסט/ית FP&A', 'FP&A Analyst'), _t('רו"ח', 'CPA')],
      [_t('משאבי אנוש', 'Human Resources')]: [_t('רכז/ת גיוס טכנולוגי', 'Tech Recruiter'), 'HRBP', _t('רכז/ת רווחה', 'Employee Welfare Coordinator')],
    };

    // משרות פתוחות כרגע
    const positions = [];
    let pid = 3100;
    depts.forEach(d => {
      const n = d.group === _t('טכנולוגי', 'Technology') ? ri(r, 3, 8) : ri(r, 1, 5);
      for (let i = 0; i < n; i++) {
        const age = Math.round(Math.pow(r(), 1.6) * 170) + 3; // רוב המשרות צעירות, זנב ארוך
        positions.push({
          id: pid++, dept: d.name, group: d.group,
          title: pick(r, titles[d.name]), reason: pick(r, reasons),
          fillType: r() < 0.72 ? _t('גיוס חיצוני', 'External hire') : pick(r, fillTypes), ageDays: age,
        });
      }
    });

    // סדרה חודשית: 2025 מלאה, 2026 עד יוני
    const monthly = [];
    let stock = 38;
    [2025, 2026].forEach(year => {
      const nMonths = year === 2025 ? 12 : 6;
      for (let m = 0; m < nMonths; m++) {
        const seasonal = 1 + 0.35 * Math.sin((m - 1) / 12 * Math.PI * 2);
        const opened = Math.round(ri(r, 8, 14) * seasonal) + (year === 2026 ? 2 : 0);
        const closed = Math.round(ri(r, 7, 13) * seasonal);
        const frozen = ri(r, 0, 3);
        stock = Math.max(20, stock + opened - closed - frozen);
        monthly.push({ year, month: m, monthName: MONTHS[m], opened, closed, frozen, stock });
      }
    });

    const headcount = 1240; // מצבת החברה
    const quota = {}; // תקן מול חסרים לפי מחלקה
    depts.forEach(d => {
      const staff = d.group === _t('טכנולוגי', 'Technology') ? ri(r, 60, 190) : ri(r, 25, 110);
      const missing = positions.filter(p => p.dept === d.name).length;
      quota[d.name] = { quota: staff + missing, missing };
    });

    const ageBuckets = [
      { key: 'a1', label: _t('0-30 יום', '0-30 days'), test: d => d <= 30, color: PAL.s2 },
      { key: 'a2', label: _t('31-60 יום', '31-60 days'), test: d => d > 30 && d <= 60, color: PAL.s1 },
      { key: 'a3', label: _t('61-99 יום', '61-99 days'), test: d => d > 60 && d < 100, color: PAL.s3 },
      { key: 'a4', label: _t('100+ יום', '100+ days'), test: d => d >= 100, color: PAL.s6 },
    ];

    return { depts, reasons, fillTypes, positions, monthly, headcount, quota, ageBuckets };
  })();

  /* ================= 2) היעדרויות - הוגוורטס ================= */
  const hogwarts = (() => {
    const r = rng(1991);
    const houses = [
      { name: _t('גריפינדור', 'Gryffindor'), color: PAL.s5, head: _t('מינרווה מקגונגל', 'Minerva McGonagall') },
      { name: _t('סלית\'רין', 'Slytherin'), color: PAL.s6, head: _t('סוורוס סנייפ', 'Severus Snape') },
      { name: _t('רייבנקלו', 'Ravenclaw'), color: PAL.s4, head: _t('פיליוס פליטוויק', 'Filius Flitwick') },
      { name: _t('הפלפאף', 'Hufflepuff'), color: PAL.s1, head: _t('פומונה ספראוט', 'Pomona Sprout') },
    ];
    const firstNames = ['אלביה', 'קסנופיליוס', 'ארמינטה', 'ברטי', 'גלינדה', 'דורקאס', 'הוראס', 'ויולטה', 'זכריאס', 'טיבריוס', 'ליבי', 'מירבל', 'נימפדורה', 'סילvanus', 'עמנואלה', 'פיניאס', 'קווינטוס', 'רומילדה', 'שיימוס', 'תיאודורה', 'אורלה', 'בארנבס', 'גווندולין', 'דמיטריוס', 'הסטיה', 'וילהלמינה'];
    const cleanFirst = [_t('אלביה', 'Elvia'), _t('קסנופיליוס', 'Xenophilius'), _t('ארמינטה', 'Araminta'), _t('ברטי', 'Bertie'), _t('גלינדה', 'Glinda'), _t('דורקאס', 'Dorcas'), _t('הוראס', 'Horace'), _t('ויולטה', 'Violetta'), _t('זכריאס', 'Zacharias'), _t('טיבריוס', 'Tiberius'), _t('ליבי', 'Libby'), _t('מירבל', 'Mirabel'), _t('נימפדורה', 'Nymphadora'), _t('סילבנוס', 'Silvanus'), _t('עמנואלה', 'Emanuela'), _t('פיניאס', 'Phineas'), _t('קווינטוס', 'Quintus'), _t('רומילדה', 'Romilda'), _t('שיימוס', 'Seamus'), _t('תיאודורה', 'Theodora'), _t('אורלה', 'Orla'), _t('ברנבס', 'Barnabas'), _t('גוונדולין', 'Gwendolyn'), _t('דמיטריוס', 'Demetrius'), _t('הסטיה', 'Hestia'), _t('וילהלמינה', 'Wilhelmina')];
    const lastNames = [_t('פלמדריק', 'Flamdric'), _t('בלישוויק', 'Blishwick'), _t('קרואקפורד', 'Croakford'), _t('הופקירק', 'Hopkirk'), _t('טרימבל', 'Trimble'), _t('ווספורט', 'Wosport'), _t('מקלגן', 'McLaggen'), _t('סלוגהורן-לי', 'Slughorn-Lee'), _t('פיברלי', 'Fiberly'), _t('אברקרומבי', 'Abercrombie'), _t('דירבורן', 'Dearborn'), _t('פנוויק', 'Fenwick'), _t('גמפ', 'Gamp'), _t('הורנבי', 'Hornby'), _t('ג\'יגר', 'Jigger'), _t('קטלמור', 'Kettlemore'), _t('לאוקלין', 'Laughlin'), _t('מרצ\'בנקס', 'Marchbanks'), _t('אוגדן', 'Ogden'), _t('פרקינסון-רו', 'Parkinson-Roe'), _t('קווירק', 'Quirke'), _t('רוזייר-עם', 'Rosier-Am'), _t('סמת\'ווייק', 'Smethwyck'), _t('טוויקרוס', 'Twycross'), _t('אורקהארט', 'Urquhart'), _t('ואבלינג', 'Waffling')];
    const years = [_t('תשנ"ג', '1992-93'), _t('תשנ"ד', '1993-94')];

    // עובדים (סגל הבית) עם נתוני ניצול לשנה הנוכחית
    const staff = [];
    houses.forEach((h, hi) => {
      const n = 26 + hi * 2;
      const houseBias = [1.0, 1.18, 0.9, 0.96][hi]; // סלית'רין "חולים" יותר...
      for (let i = 0; i < n; i++) {
        const vac = Math.min(118, Math.round((25 + r() * 75) * (0.9 + r() * 0.3)));
        const sick = Math.min(95, Math.round(Math.pow(r(), 1.7) * 55 * houseBias));
        const vacDays = Math.round(vac / 100 * 22);
        const sickDays = Math.round(sick / 100 * 18);
        staff.push({
          name: pick(r, cleanFirst) + ' ' + pick(r, lastNames),
          house: h.name,
          vacPct: vac, sickPct: sick,
          vacDays, sickDays,
          totDays: vacDays + sickDays,
          totPct: Math.round((vacDays + sickDays) / 40 * 100),
        });
      }
    });

    // סדרות חודשיות לשתי שנים (להשוואה אשתקד) - ממוצע אחוז ניצול מצטבר
    const monthlySeries = {}; // house -> year -> {vac:[], sick:[], tot:[]}
    const acadMonths = [_t('ספטמבר', 'September'), _t('אוקטובר', 'October'), _t('נובמבר', 'November'), _t('דצמבר', 'December'), _t('ינואר', 'January'), _t('פברואר', 'February'), _t('מרץ', 'March'), _t('אפריל', 'April'), _t('מאי', 'May'), _t('יוני', 'June')];
    houses.forEach((h, hi) => {
      monthlySeries[h.name] = {};
      years.forEach((y, yi) => {
        const vac = [], sick = [], tot = [];
        let v = 0, s = 0;
        for (let m = 0; m < acadMonths.length; m++) {
          const winter = (m >= 2 && m <= 5) ? 1.5 : 1; // חורף = יותר מחלה
          const holiday = (m === 3 || m === 7) ? 1.8 : 1; // דצמבר ואפריל = חופשות
          v += (4.5 + r() * 3.5) * holiday * (yi ? 1.06 : 1);
          s += (2.2 + r() * 2.6) * winter * [1, 1.25, 0.85, 0.95][hi] * (yi ? 0.94 : 1);
          vac.push(Math.round(Math.min(v, 104)));
          sick.push(Math.round(Math.min(s, 88)));
          tot.push(Math.round(Math.min((v * 0.55 + s * 0.45), 96)));
        }
        monthlySeries[h.name][y] = { vac, sick, tot };
      });
    });

    return { houses, staff, years, acadMonths, monthlySeries };
  })();

  /* ================= 3) סטטוס הרשמה - מנויי Claude ================= */
  const claude = (() => {
    const r = rng(777);
    const cycles = [
      { key: 2026, label: _t('השקת Claude 5 (2026)', 'Claude 5 launch (2026)'), color: PAL.s1 },
      { key: 2025, label: _t('השקת Claude 4 (2025)', 'Claude 4 launch (2025)'), color: PAL.s2 },
      { key: 2024, label: _t('השקת Claude 3 (2024)', 'Claude 3 launch (2024)'), color: PAL.s3 },
    ];
    const blocs = [_t('אמריקה', 'Americas'), _t('אירופה והמזרח התיכון', 'Europe & Middle East'), _t('אסיה-פסיפיק', 'Asia-Pacific')];
    const parties = [
      { name: _t('ארה"ב', 'USA'), bloc: _t('אמריקה', 'Americas'), size: 1.6 },
      { name: _t('בריטניה', 'UK'), bloc: _t('אירופה והמזרח התיכון', 'Europe & Middle East'), size: 1.1 },
      { name: _t('הודו', 'India'), bloc: _t('אסיה-פסיפיק', 'Asia-Pacific'), size: 1.05 },
      { name: _t('גרמניה', 'Germany'), bloc: _t('אירופה והמזרח התיכון', 'Europe & Middle East'), size: 0.95 },
      { name: _t('יפן', 'Japan'), bloc: _t('אסיה-פסיפיק', 'Asia-Pacific'), size: 0.9 },
      { name: _t('ישראל', 'Israel'), bloc: _t('אירופה והמזרח התיכון', 'Europe & Middle East'), size: 0.85 },
      { name: _t('קנדה', 'Canada'), bloc: _t('אמריקה', 'Americas'), size: 0.75 },
      { name: _t('ברזיל', 'Brazil'), bloc: _t('אמריקה', 'Americas'), size: 0.6 },
    ];
    const tracks = ['Web / Desktop', 'Mobile'];
    const weeks = []; // 16 שבועות של מבצע ההשקה
    for (let w = 16; w >= 0; w--) weeks.push(w === 0 ? _t('סוף המבצע', 'End') : _t(`${w}- שב\'`, `-${w} wk`));
    const nW = weeks.length;

    // משפך: נרשמו (חינם) ← פעילים שבועיים ← התחילו ניסיון ← הפכו למנויים
    const statuses = [
      { key: 'reg', label: _t('נרשמו (חינם)', 'Signed up (free)'), desc: _t('חשבונות חדשים', 'New accounts') },
      { key: 'act', label: _t('פעילים שבועיים', 'Weekly active'), desc: _t('משתמשים פעילים', 'Active users') },
      { key: 'cand', label: _t('התחילו ניסיון Pro', 'Started a Pro trial'), desc: _t('תקופת ניסיון', 'Trial period') },
      { key: 'appr', label: _t('הפכו למנויים בתשלום', 'Became paying subscribers'), desc: _t('המרה לתשלום', 'Converted to paid') },
    ];

    // data[cycle][country][track] = {reg:[..17], act:[], cand:[], appr:[]}
    const data = {};
    cycles.forEach((c, ci) => {
      data[c.key] = {};
      const cycleMult = [1.35, 1.0, 0.78][ci]; // כל דור גדול מקודמו
      parties.forEach(p => {
        data[c.key][p.name] = {};
        tracks.forEach((t, ti) => {
          const base = p.size * cycleMult * (ti === 0 ? 76000 : 36000) * (0.85 + r() * 0.3);
          const reg = [], act = [], cand = [], appr = [];
          let cum = base * 0.12;
          for (let w = 0; w < nW; w++) {
            // צמיחה לוגיסטית - ספרינט של הרגע האחרון לפני סוף המבצע
            const tt = w / (nW - 1);
            const target = base * (0.12 + 0.88 / (1 + Math.exp(-8 * (tt - 0.78))));
            cum = Math.max(cum, target * (0.95 + r() * 0.1));
            reg.push(Math.round(cum));
            act.push(Math.round(cum * (0.32 + r() * 0.05)));
            cand.push(Math.round(cum * 0.05 * (tt > 0.4 ? 1 : tt / 0.4)));
            appr.push(Math.round(cum * 0.032 * (tt > 0.6 ? 1 : tt / 0.6 * 0.7)));
          }
          data[c.key][p.name][t] = { reg, act, cand, appr };
        });
      });
    });

    return { cycles, blocs, parties, tracks, weeks, statuses, data };
  })();

  /* ================= 4) פילוח ארגוני - נאס"א ================= */
  const nasa = (() => {
    const r = rng(66);
    const centers = [
      { name: _t('מרכז ג\'ונסון', 'Johnson Center'), divisions: [_t('חיל האסטרונאוטים', 'Astronaut Corps'), _t('בקרת משימה', 'Mission Control'), _t('רפואת חלל', 'Space Medicine')] },
      { name: _t('מרכז קנדי', 'Kennedy Center'), divisions: [_t('מערכות שיגור', 'Launch Systems'), _t('מתחם ההמראה', 'Launch Complex')] },
      { name: _t('JPL פסדינה', 'JPL Pasadena'), divisions: [_t('רובוטיקה פלנטרית', 'Planetary Robotics'), _t('ניווט בחלל עמוק', 'Deep Space Navigation')] },
    ];
    const tracks = [
      { key: 'eng', name: _t('מהנדסי טיסה', 'Flight engineers'), orig: _t('מסלול רגיל', 'Regular track'), color: PAL.s1, ranks: [_t('מהנדס', 'Engineer'), _t('מהנדס בכיר', 'Senior engineer'), _t('מהנדס ראשי', 'Chief engineer'), _t('ראש תחום', 'Field lead')] },
      { key: 'sci', name: _t('מדעני מחקר', 'Research scientists'), orig: _t('מסלול מומחה', 'Expert track'), color: PAL.s2, ranks: [_t('חוקר', 'Researcher'), _t('חוקר בכיר', 'Senior researcher'), _t('מדען ראשי', 'Chief scientist'), _t('ראש תחום', 'Field lead')] },
      { key: 'astro', name: _t('אסטרונאוטים', 'Astronauts'), orig: _t('מסלול קליני', 'Clinical track'), color: PAL.s5, ranks: [_t('מועמד', 'Candidate'), _t('אסטרונאוט', 'Astronaut'), _t('אסטרונאוט בכיר', 'Senior astronaut'), _t('מפקד משימה', 'Mission commander')] },
      { key: 'ground', name: _t('צוות קרקע', 'Ground crew'), orig: _t('מסלול מקביל', 'Parallel track'), color: PAL.s3, ranks: [_t('טכנאי', 'Technician'), _t('טכנאי בכיר', 'Senior technician')] },
    ];
    const guestRanks = [_t('יועץ ראשי', 'Chief consultant'), _t('מהנדס קבלן בכיר', 'Senior contract engineer'), _t('מהנדס קבלן', 'Contract engineer'), _t('טכנאי קבלן', 'Contract technician')];
    const years = [2022, 2023, 2024, 2025, 2026];

    // לכל מחלקה: התפלגות סגל לפי מסלול+דרגה + נתוני עזר
    const divisions = [];
    centers.forEach(c => c.divisions.forEach(dv => {
      const size = ri(r, 28, 85);
      const mix = { eng: 0.42 + r() * 0.1, sci: 0.22 + r() * 0.08, astro: 0.14 + r() * 0.08 };
      mix.ground = Math.max(0.06, 1 - mix.eng - mix.sci - mix.astro);
      const cells = {}; // track -> rank -> {count, fte, hours}
      tracks.forEach(tr => {
        cells[tr.key] = {};
        const trackN = Math.max(1, Math.round(size * mix[tr.key]));
        const rankSplit = tr.ranks.length === 4 ? [0.34, 0.27, 0.26, 0.13] : [0.62, 0.38];
        tr.ranks.forEach((rk, rki) => {
          const count = Math.max(0, Math.round(trackN * rankSplit[rki] * (0.85 + r() * 0.3)));
          const fte = +(count * (0.62 + r() * 0.34)).toFixed(1);
          const hours = Math.round(count * (5.4 + r() * 3.2)); // שעות סימולטור שבועיות
          cells[tr.key][rk] = { count, fte, hours };
        });
      });
      const total = tracks.reduce((a2, tr) => a2 + tr.ranks.reduce((b, rk) => b + cells[tr.key][rk].count, 0), 0);
      const guests = {};
      guestRanks.forEach((gr, gi) => {
        guests[gr] = Math.round(total * [0.06, 0.14, 0.2, 0.1][gi] * (0.7 + r() * 0.6));
      });
      divisions.push({
        center: c.name, name: dv, cells, total, guests,
        gender: { m: Math.round(total * (0.52 + r() * 0.14)), }, // f = total-m
        tenure: Math.round(total * (0.55 + r() * 0.2)),         // בעלי קביעות
      });
    }));
    divisions.forEach(dv => dv.gender.f = dv.total - dv.gender.m);

    // סדרה רב-שנתית (סה"כ הסוכנות)
    const yearly = years.map((y, yi) => {
      const grow = 1 + yi * 0.055;
      const staffH = Math.round(2350 * grow * (0.97 + r() * 0.06));
      const contractorH = Math.round(820 * (1 + yi * 0.09) * (0.95 + r() * 0.1));
      return {
        year: y,
        staffHours: staffH,
        contractorHours: contractorH,
        totalHours: staffH + contractorH,
        applications: Math.round(5100 * grow * (0.97 + r() * 0.06)), // מועמדויות לתוכנית האסטרונאוטים
      };
    });

    return { centers, tracks, guestRanks, divisions, years, yearly };
  })();

  /* ================= 5) פילוח עובדים - משלחת אולימפית ================= */
  const olympic = (() => {
    const r = rng(2028); // לוס אנג'לס
    const sports = [
      { key: 'athletics', label: _t('אתלטיקה', 'Athletics'), color: PAL.s1 },
      { key: 'swim', label: _t('שחייה', 'Swimming'), color: PAL.s5 },
      { key: 'judo', label: _t('ג\'ודו', 'Judo'), color: PAL.s2 },
      { key: 'gym', label: _t('התעמלות', 'Gymnastics'), color: PAL.s3 },
      { key: 'sail', label: _t('שיט וגלישה', 'Sailing & surfing'), color: PAL.s7 },
      { key: 'cycle', label: _t('אופניים', 'Cycling'), color: PAL.s8 },
    ];
    const centers = [_t('מכון וינגייט', 'Wingate Institute'), _t('תל אביב', 'Tel Aviv'), _t('ירושלים', 'Jerusalem'), _t('חיפה', 'Haifa'), _t('אילת', 'Eilat')];
    const genders = [{ key: 'f', label: _t('ספורטאיות', 'Women') }, { key: 'm', label: _t('ספורטאים', 'Men') }];
    const ageBuckets = [
      { key: 'b1', label: _t('עד 18', 'Up to 18') }, { key: 'b2', label: '19-22' }, { key: 'b3', label: '23-26' },
      { key: 'b4', label: '27-30' }, { key: 'b5', label: '31-35' }, { key: 'b6', label: '36+' },
    ];
    const tenureBuckets = [
      { key: 't1', label: _t('עד שנתיים', 'Up to 2') }, { key: 't2', label: '3-5' }, { key: 't3', label: '6-9' },
      { key: 't4', label: '10-14' }, { key: 't5', label: '15+' },
    ];

    const list = [];
    for (let i = 0; i < 124; i++) {
      const sport = pick(r, sports).key;
      const center = sport === 'sail' ? pick(r, [_t('אילת', 'Eilat'), _t('אילת', 'Eilat'), _t('חיפה', 'Haifa')]) :
                     sport === 'gym' ? pick(r, [_t('מכון וינגייט', 'Wingate Institute'), _t('תל אביב', 'Tel Aviv')]) :
                     sport === 'judo' ? pick(r, [_t('מכון וינגייט', 'Wingate Institute'), _t('מכון וינגייט', 'Wingate Institute'), _t('ירושלים', 'Jerusalem')]) : pick(r, centers);
      const age = sport === 'gym' ? ri(r, 16, 24) : sport === 'sail' ? ri(r, 20, 38) : ri(r, 17, 34);
      const ageB = age <= 18 ? 'b1' : age <= 22 ? 'b2' : age <= 26 ? 'b3' : age <= 30 ? 'b4' : age <= 35 ? 'b5' : 'b6';
      const years = Math.min(Math.max(1, age - 15), Math.round(1 + Math.pow(r(), 1.3) * 16));
      const tenB = years <= 2 ? 't1' : years <= 5 ? 't2' : years <= 9 ? 't3' : years <= 14 ? 't4' : 't5';
      list.push({
        gender: r() < 0.48 ? 'f' : 'm',
        sport, center, ageB, tenB,
      });
    }
    return { sports, centers, genders, ageBuckets, tenureBuckets, list };
  })();

  return { PAL, MONTHS, recruit, hogwarts, claude, nasa, olympic };
})();
