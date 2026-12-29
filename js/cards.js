/* לכל פריט מצויר מסך קטן שמראה מה הוא עושה. כל התוכן שבמסכים מומצא, להמחשה בלבד. */
const Cards = (() => {
  const W = 960, H = 660, INK = '#141a2e', DIM = '#8b93ab', LINE = '#dfe2ec', PAPER = '#f7f8fc', HOT = '#ff6a2b', BLUE = '#3f63d8', GREEN = '#1f9d6b', SOFT = '#e9ecf6';
  let g, en;
  const box = (x, y, w, h, fill, r = 14) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  const frame = (x, y, w, h, color = LINE, r = 14) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.strokeStyle = color; g.lineWidth = 3; g.stroke(); };
  const bar = (x, y, w, color = LINE, h = 16) => box(x, y, w, h, color, h / 2);
  const dot = (x, y, r, color) => { g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fillStyle = color; g.fill(); };
  const path = (pts, color, width = 6) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
  const text = (t, x, y, size = 30, color = INK, weight = 500, align = en ? 'left' : 'right') => { g.direction = en ? 'ltr' : 'rtl'; g.textAlign = align; g.fillStyle = color; g.font = `${weight} ${size}px Rubik,sans-serif`; g.fillText(t, x, y); };
  const wrap = (t, max) => t.split(' ').reduce((a, w) => { const l = a.at(-1), n = l ? l + ' ' + w : w; if (g.measureText(n).width > max && l) a.push(w); else a[a.length - 1] = n; return a; }, ['']);
  const check = (x, y, color = GREEN) => { dot(x, y, 20, color); path([[x - 9, y], [x - 2, y + 8], [x + 10, y - 7]], '#fff', 5); };
  /* טבלה: שורות עם חריגות מסומנות */
  function table(cols, flagged, y = 150) {
    box(40, y, 880, 62, SOFT); const cw = 880 / cols.length;
    cols.forEach((c, i) => text(c, en ? 62 + i * cw : 898 - i * cw, y + 42, 27, DIM));
    for (let r = 0; r < 6; r++) {
      const top = y + 74 + r * 62, hot = flagged.includes(r);
      if (hot) box(40, top - 6, 880, 58, '#ffe6da', 10);
      cols.forEach((_, i) => bar(62 + i * cw, top + 14, cw * (.35 + ((r * 7 + i * 5) % 4) * .1), hot && i === cols.length - 1 ? HOT : LINE));
    }
  }
  const bars = (x, y, w, h, vals, color = BLUE) => vals.forEach((v, i) => box(x + i * w / vals.length + 8, y + h * (1 - v), w / vals.length - 16, h * v, i === vals.length - 1 ? HOT : color, 8));
  function bubbles(list, y = 150) {
    list.forEach(([mine, t]) => {
      g.font = '500 30px Rubik,sans-serif'; const lines = wrap(t, 520), w = Math.max(...lines.map(l => g.measureText(l).width)) + 56, h = lines.length * 40 + 30;
      const x = mine ? 920 - w : 40; box(x, y, w, h, mine ? BLUE : SOFT, 22);
      lines.forEach((l, i) => text(l, en ? x + 28 : x + w - 28, y + 46 + i * 40, 30, mine ? '#fff' : INK)); y += h + 20;
    });
  }
  function phone(draw) { box(330, 128, 300, 490, INK, 40); box(344, 142, 272, 462, '#fff', 30); box(436, 150, 88, 16, INK, 8); draw(); }
  const L = (he, e) => en ? e : he;

  /* ציור לכל פריט, לפי הסדר שבתוכן */
  const ART = {
    proj: [
      () => bubbles([[true, L('כמה ימי חופשה נשארו לי?', 'How many leave days are left?')], [false, L('לפי נוהל החופשות, היתרה מופיעה בתלוש.', 'By the leave procedure, see your payslip.')], [true, L('ואם אין תשובה?', 'And if there is no answer?')], [false, L('אני מפנה אותך לאדם.', 'I send you to a person.')]]),
      () => { frame(40, 140, 880, 84, BLUE, 42); text(L('אני צריך סקיל לסיכום ישיבות', 'I need a skill for meeting summaries'), en ? 84 : 876, 194, 34);
        [L('סקיל: סיכום ישיבה', 'Skill: meeting summary'), L('מדריך הפעלה קצר', 'Short how-to guide'), L('סקיל דומה: ניסוח מייל', 'Similar skill: email drafting')].forEach((t, i) => { const y = 260 + i * 112; frame(40, y, 880, 92); dot(en ? 92 : 868, y + 46, 22, i ? SOFT : HOT); text(t, en ? 140 : 820, y + 57, 32); }); },
      () => { [0, 1, 2].forEach(i => { frame(40, 150 + i * 150, 420, 130); bar(70, 178 + i * 150, 330, INK, 18); bar(70, 214 + i * 150, 260); bar(70, 244 + i * 150, 300); check(430, 215 + i * 150, i === 2 ? DIM : GREEN); });
        box(500, 150, 420, 430, SOFT); text(L('תקציר מנהלים', 'Executive summary'), en ? 530 : 890, 204, 32); [330, 360, 290, 340, 250, 320, 200].forEach((w, i) => bar(530, 240 + i * 44, w, '#c3c9da')); },
      () => { table([L('פריט', 'Item'), L('מחיר ספק', 'Supplier'), L('מחיר שוק', 'Market'), L('פער', 'Gap')], [1, 4]); }
    ],
    tools: [
      () => { frame(40, 150, 360, 430); [0, 1, 2, 3].forEach(i => { bar(70, 190 + i * 100, 220, i ? LINE : INK); bar(70, 224 + i * 100, 290); }); path([[420, 360], [500, 360], [472, 332]], HOT, 9); path([[500, 360], [472, 388]], HOT, 9); frame(530, 150, 390, 430); bars(550, 250, 350, 300, [.35, .5, .42, .7, .62, .9]); bar(560, 186, 220, INK, 20); },
      () => { for (let c = 0; c < 7; c++) for (let r = 0; r < 5; r++) frame(40 + c * 126, 150 + r * 90, 118, 82, LINE, 10); [[1, 0, BLUE], [4, 1, HOT], [2, 2, GREEN], [3, 2, GREEN], [6, 3, BLUE], [0, 4, HOT]].forEach(([c, r, k]) => { box(50 + c * 126, 196 + r * 90, 98, 24, k, 8); }); },
      () => { table([L('מועמד', 'Candidate'), L('מפנה', 'Referrer'), L('סטטוס', 'Status')], []); [0, 1, 2, 3, 4].forEach(i => check(en ? 860 : 100, 246 + i * 62, i > 2 ? DIM : GREEN)); },
      () => { for (let i = 0; i < 6; i++) { const x = 40 + (i % 3) * 300, y = 150 + Math.floor(i / 3) * 220; frame(x, y, 280, 196); box(x, y, 280, 14, [BLUE, HOT, GREEN][i % 3], 6); bar(x + 26, y + 48, 190, INK, 18); bar(x + 26, y + 90, 228); bar(x + 26, y + 120, 170); dot(x + 40, y + 162, 12, GREEN); } },
      () => { [[40, HOT, false], [520, GREEN, true]].forEach(([x, k, ok]) => { frame(x, 150, 400, 430); bar(x + 40, 190, 220, INK, 20); [0, 1, 2, 3].forEach(i => frame(x + 40, 240 + i * 74, 320, 52, i === 2 && !ok ? HOT : LINE, 8)); box(x + 40, 540, 130, 16, k, 8); }); check(880, 190); dot(400, 190, 20, HOT); text('!', 400, 201, 30, '#fff', 700, 'center'); },
      () => { frame(40, 280, 240, 180); bars(60, 300, 200, 140, [.6, .8, .5, .9]); [0, 1, 2].forEach(i => { const y = 160 + i * 150; path([[290, 370], [420, y + 60]], DIM, 4); frame(430, y, 200, 120); bar(455, y + 30, 150, INK); bar(455, y + 66, 110); path([[640, y + 60], [700, y + 60]], DIM, 4); frame(710, y + 14, 210, 92); path([[710, y + 14], [815, y + 68], [920, y + 14]], BLUE, 4); }); },
      () => table([L('עובד', 'Person'), L('קופה', 'Fund'), L('חוב', 'Debt'), L('מצב', 'State')], [2]),
      () => { [L('מוכנות לתעסוקה', 'Ready for work'), L('כלים טכנולוגיים', 'Tools'), L('עבודת צוות', 'Teamwork'), L('הצגה מול קהל', 'Presenting')].forEach((t, i) => { const y = 180 + i * 105; text(t, en ? 50 : 910, y + 8, 30); box(50, y + 28, 860, 30, SOFT, 15); box(50, y + 28, [690, 560, 760, 430][i], 30, i === 3 ? HOT : BLUE, 15); }); },
      () => { for (let i = 0; i < 6; i++) { const x = 40 + (i % 3) * 300, y = 150 + Math.floor(i / 3) * 220; frame(x, y, 280, 196); box(x + 12, y + 12, 256, 80, ['#dbe3fb', '#ffe2d3', '#d6f0e4'][i % 3], 10); bar(x + 24, y + 112, 180, INK); bar(x + 24, y + 146, 120); box(x + 180, y + 148, 80, 30, i === 1 ? DIM : BLUE, 15); } },
      () => phone(() => { text(L('ביקורת בטיחות', 'Safety check'), 480, 212, 28, INK, 700, 'center'); [0, 1, 2, 3, 4].forEach(i => { frame(362, 236 + i * 66, 236, 52, LINE, 10); bar(en ? 376 : 440, 254 + i * 66, 120); check(en ? 570 : 390, 262 + i * 66, i === 3 ? HOT : GREEN); }); })
    ],
    ctrl: [
      () => table([L('תאריך', 'Date'), L('כניסה', 'In'), L('יציאה', 'Out'), L('חריגה', 'Flag')], [1, 3]),
      () => { table([L('מרצה', 'Lecturer'), L('נסיעה', 'Trip'), L('שיעור', 'Class'), L('התאמה', 'Match')], [2]); },
      () => { [[40, L('שבוע קודם', 'Last week')], [500, L('שבוע נוכחי', 'This week')]].forEach(([x, t], side) => { text(t, x + 210, 186, 32, DIM, 500, 'center'); frame(x, 206, 420, 380); [0, 1, 2, 3, 4].forEach(r => { const y = 232 + r * 70, hot = side && (r === 1 || r === 3); if (hot) box(x + 12, y - 16, 396, 60, '#ffe6da', 10); bar(x + 34, y + 4, 160, INK); bar(x + 250, y + 4, 130, hot ? HOT : LINE); }); }); },
      () => { table([L('מרצה', 'Lecturer'), L('נסיעות', 'Trips'), L('זכאי', 'Eligible'), L('סכום', 'Amount')], []); [0, 1, 3, 4].forEach(r => check(en ? 560 : 400, 246 + r * 62)); },
      () => { [[40, L('תביעות', 'Claims')], [600, L('תקבולים', 'Payments')]].forEach(([x, t]) => { text(t, x + 160, 186, 32, DIM, 500, 'center'); [0, 1, 2, 3, 4].forEach(r => { frame(x, 210 + r * 76, 320, 60, r === 2 ? HOT : LINE, 10); bar(x + 24, 232 + r * 76, 170); box(x + 220, 228 + r * 76, 76, 24, SOFT, 6); }); }); [0, 1, 3, 4].forEach(r => path([[364, 240 + r * 76], [596, 240 + r * 76]], GREEN, 5)); path([[364, 392], [440, 392]], HOT, 5); },
      () => { bars(60, 210, 840, 340, [.45, .62, .5, .92, .55, .7, .4, .6]); g.setLineDash([22, 16]); path([[50, 300], [910, 300]], HOT, 6); g.setLineDash([]); text(L('תקרה', 'Limit'), en ? 60 : 900, 284, 30, HOT); },
      () => table([L('תקן', 'Position'), L('אחוז משרה', 'Percent'), L('מאויש', 'Filled'), L('הערה', 'Note')], [0, 4])
    ],
    apps: [
      () => { phone(() => { text(L('פעילות היום', 'Today'), 480, 212, 28, INK, 700, 'center'); [0, 1, 2, 3].forEach(i => { box(362, 236 + i * 82, 236, 66, SOFT, 12); dot(570, 269 + i * 82, 17, [BLUE, HOT, GREEN, BLUE][i]); bar(384, 256 + i * 82, 140, INK, 14); bar(384, 280 + i * 82, 90, DIM, 10); }); }); bars(690, 330, 220, 200, [.5, .7, .6, .85]); bars(50, 330, 220, 200, [.8, .55, .7, .9], GREEN); },
      () => { box(40, 140, 880, 440, INK); [[0, '#ff8d8d', '-'], [1, '#ff8d8d', '-'], [2, '#7fe0a8', '+'], [3, '#7fe0a8', '+'], [4, '#7fe0a8', '+']].forEach(([i, k, s]) => { const y = 186 + i * 56; text(s, 76, y + 14, 34, k, 700, 'left'); bar(120, y, 300 + (i * 137) % 340, k, 18); }); box(640, 488, 240, 64, HOT, 32); text(L('לאשר תיקון', 'Approve fix'), 760, 531, 30, INK, 700, 'center'); },
      () => { [L('נסרק', 'Scanned'), L('מתאים', 'Fits'), L('ביקורת', 'Review')].forEach((t, c) => { const x = 40 + (en ? c : 2 - c) * 300; box(x, 140, 280, 450, SOFT); text(t, x + 140, 188, 30, INK, 700, 'center'); for (let i = 0; i < 4 - c; i++) { box(x + 18, 212 + i * 90, 244, 74, '#fff', 10); bar(x + 36, 232 + i * 90, 160, INK, 14); bar(x + 36, 258 + i * 90, 110); } }); },
      () => { box(40, 140, 880, 440, INK); ['> build tool', 'writing tool.py', 'running tests in sandbox', '12 passed', 'waiting for approval'].forEach((t, i) => { g.direction = 'ltr'; g.textAlign = 'left'; g.font = '400 34px Consolas,monospace'; g.fillStyle = i === 3 ? '#7fe0a8' : i === 4 ? HOT : '#dfe6ff'; g.fillText(t, 84, 206 + i * 74); }); },
      () => { [90, 150, 210].forEach(r => { g.beginPath(); g.arc(280, 370, r, 0, 6.29); g.strokeStyle = LINE; g.lineWidth = 4; g.stroke(); }); path([[280, 370], [440, 236]], HOT, 7); [[350, 300, 16], [210, 250, 11], [190, 450, 20], [390, 440, 9]].forEach(([x, y, r]) => dot(x, y, r, BLUE)); [0, 1, 2, 3].forEach(i => { frame(540, 160 + i * 108, 380, 90); bar(568, 186 + i * 108, 230, INK); bar(568, 218 + i * 108, 180); box(830, 188 + i * 108, 66, 34, i < 2 ? HOT : SOFT, 17); }); },
      () => bubbles([[true, L('מה על הפרק היום?', 'What is on today?')], [false, L('קראתי את הרקע וכללי העבודה שלך.', 'I read your background and rules.')], [true, L('תסכם לי בקצרה', 'Sum it up briefly')], [false, L('שלוש נקודות, מוכן.', 'Three points, ready.')]]),
      () => { [L('קורס חדש', 'New course'), L('הסמכה', 'Certificate'), L('מסלול למידה', 'Learning path'), L('מבחן', 'Exam')].forEach((t, i) => { const y = 148 + i * 112; frame(40, y, 880, 94); dot(en ? 96 : 864, y + 47, 26, i ? SOFT : HOT); text(t, en ? 150 : 810, y + 44, 30); bar(en ? 150 : 480, y + 60, 330); }); }
    ]
  };

  function make(key, i, item, isEn, lite) {
    const k = lite ? .62 : .85, cv = document.createElement('canvas'); cv.width = W * k; cv.height = H * k; // פחות זיכרון, בעיקר בטלפון
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
    const draw = () => {
      g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); en = isEn;
      box(0, 0, W, H, PAPER, 0);
      if (key === 'exp') { // כרטיס תפקיד או לימודים
        box(0, 0, W, 20, i === 0 ? HOT : BLUE, 0);
        text(item.when || '', 480, 130, 40, i === 0 ? '#c2410c' : BLUE, 500, 'center');
        g.font = '700 66px Rubik,sans-serif'; const t = wrap(item.t, 850); t.forEach((l, k) => text(l, 480, 260 + k * 80, 66, INK, 700, 'center'));
        g.font = '400 36px Rubik,sans-serif'; wrap((item.d || '').split('.')[0], 830).slice(0, 3).forEach((l, k) => text(l, 480, 300 + t.length * 80 + k * 52, 36, '#4b5468', 400, 'center'));
      } else {
        box(0, 0, W, 106, INK, 0);
        let size = 46; g.font = `700 ${size}px Rubik,sans-serif`; while (g.measureText(item.t).width > 880 && size > 28) g.font = `700 ${--size}px Rubik,sans-serif`;
        text(item.t, en ? 40 : 920, 70, size, '#fff', 700);
        if (key === 'skills') { let x = 40, y = 150; g.font = '500 36px Rubik,sans-serif';
          item.tags.forEach(t => { const w = g.measureText(t).width + 52; if (x + w > 920) { x = 40; y += 92; } const at = en ? x : W - x - w; frame(at, y, w, 70, '#b9c0d6', 35); text(t, at + w / 2, y + 48, 36, INK, 500, 'center'); x += w + 16; }); }
        else { ART[key]?.[i]?.(); text(L('להמחשה', 'Illustration'), en ? 920 : 40, 640, 24, DIM, 400, en ? 'right' : 'left'); }
      }
      tex.needsUpdate = true;
    };
    draw(); document.fonts && document.fonts.ready.then(draw);
    return new THREE.MeshBasicMaterial({ map: tex, color: 0xeef0f8, toneMapped: false, fog: false });
  }

  return { make };
})();
