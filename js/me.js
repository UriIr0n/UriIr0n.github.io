/* הדמות: ציורים בפריימים (assets/me.webp, רשת 5x4) על שכבה מעל העולם.
   במעבר לתחנה הבאה היא הולכת פנימה עם הגב, בחזרה היא הולכת אל הצופה, ובמעבר הצידה הולכת מהצד.
   כשהיא עומדת היא מקבלת תנוחה לפי התחנה, ומדי פעם שותה קפה, מנופפת או יושבת למחשב.
   בתחנת הסיום ובתחנת "המוח" היא יושבת למחשב (assets/me-desk.webp). */
const Me = (() => {
  const COLS = 5, ROWS = 4, RATIO = 420 / 690, TURN = .11, DEPTH = 1.3;
  /* מספרי התאים בגיליון. הפנים בהליכה מהצד שמאלה, וההצבעה ימינה */
  const STAND = 0, WAVE_BODY = 1, HAND = 2, QUARTER = 3, SIDE = 4, FRONT = 8, BACK = 12;
  const POSE = { point: 16, mag: 17, medal: 18, coffee: 19 };
  const css = `#me{position:fixed;left:0;top:0;z-index:1;pointer-events:none;opacity:0}
#me:after{content:"";position:absolute;inset:-6% -30%;z-index:-1;background:radial-gradient(closest-side,#9fb6ff55,#9fb6ff00)}
#me i{position:absolute;inset:0;background:url(assets/me.webp) 0 0/${COLS * 100}% ${ROWS * 100}% no-repeat}
#me i+i{transform-origin:17.1% 34.8%}
#me:before{content:"";position:absolute;left:22%;right:22%;bottom:-.6%;height:3.5%;border-radius:50%;background:radial-gradient(#8fa8ffaa,#8fa8ff00 70%)}
/* ליד המחשב: הציור, שתי כפות הידיים שזזות בהקלדה, והכדור שמאיר */
#me .desk{position:absolute;inset:0;display:none;background:url(assets/me-desk.webp) 0 0/100% 100% no-repeat}
#me.sit>i{display:none}#me.sit .desk{display:block}
#me.sit:before{left:6%;right:2%}
#me .scope{position:absolute;inset:0;display:none;background:url(assets/me-scope.webp) 0 0/400% 100% no-repeat}
.light #me:after{display:none}.light #me:before{background:radial-gradient(#3c456066,#3c456000 70%)}
#me.scoping>i{display:none}#me.scoping .scope{display:block}
#me .desk b{position:absolute;inset:0;background:inherit}
#me .desk b:nth-child(1){clip-path:polygon(29.2% 42.4%,34% 40.5%,40.9% 41.8%,42.2% 44.1%,39.7% 47.1%,34% 47.4%,29.5% 45.8%)}
#me .desk b:nth-child(2){clip-path:polygon(40.2% 45%,45.4% 42.1%,52.8% 42.1%,57.2% 45%,55.2% 47.4%,46.3% 49%,41.4% 48.2%)}
#me .desk s{position:absolute;left:24%;top:20.8%;width:20%;height:16%;border-radius:50%;background:radial-gradient(#ffb04d88,#ffb04d00 65%)}
/* בועת הדיבור: מזמינה ללחוץ על הדשבורדים */
#say{position:fixed;left:0;top:0;z-index:2;padding:12px 22px;font-size:17px;background:linear-gradient(#ffa25c,#ff6a2b);color:#111723;border:0;border-radius:999px;font-family:inherit;font-weight:700;line-height:1.2;white-space:nowrap;text-align:center;cursor:pointer;box-shadow:0 0 0 2px #ffffffcc inset,0 6px 16px #0006;animation:say 1.8s ease-in-out infinite}
#say[hidden],body:has(dialog[open]) #say{display:none}
#say:after{content:"";position:absolute;top:calc(100% - 1px);left:var(--tail,50%);margin-left:-9px;border:9px solid transparent;border-top-color:#ff6a2b;border-bottom:0}
@keyframes say{50%{translate:0 -7px}}
@media(prefers-reduced-motion:reduce){#say{animation:none}}`;

  let say, onSay, el, body, hand, keys, orb, sitting = false, scoping = false, x = null, y = 0, h = 0, dist = 0, turning = 0, dir = 1, walking = false, goal = 0, speed = 0,
    step = null, depth = 0, deep = 0, idle = 0;

  function init() {
    document.head.appendChild(document.createElement('style')).textContent = css;
    el = document.createElement('div'); el.id = 'me'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i><i></i><div class="desk"><b></b><b></b><s></s></div><div class="scope"></div>';
    document.body.appendChild(el);
    say = document.createElement('button'); say.id = 'say'; say.type = 'button'; say.hidden = true;
    say.onclick = () => onSay && onSay();
    document.body.appendChild(say);
    [body, hand] = el.children;
    const desk = el.querySelector('.desk'); keys = [...desk.querySelectorAll('b')]; orb = desk.querySelector('s');
    new Image().src = 'assets/me-desk.webp';
    new Image().src = 'assets/me-scope.webp';
    const img = new Image(); img.onload = () => el.style.opacity = 1; img.src = 'assets/me.webp';
  }

  const show = (node, cell) => node.style.backgroundPosition = `${cell % COLS / (COLS - 1) * 100}% ${Math.floor(cell / COLS) / (ROWS - 1) * 100}%`;

  /* to: {x: מרכז, y: קו הרגליים, h: גובה, mid: מרכז התצוגה של התחנה} בפיקסלים. dt ו-t בשניות.
     station: מספר התחנה. pose: 'point' | 'mag' | 'medal' | 'desk' (מנופף ואז יושב) | 'work' (יושב) | 'hello' | null */
  function update(dt, t, to, { station, pose, still, invite, open }) {
    if (x === null || still) { x = to.x; y = to.y; h = to.h; }
    if (step === null) step = station;
    if (station !== step) { // תחנה חדשה: אם המקום על המסך כמעט לא משתנה, הולכים לעומק
      if (!still && Math.abs(to.x - x) < h * .5) { depth = DEPTH; deep = Math.sign(station - step); }
      step = station; idle = 0;
    }
    const ease = 1 - Math.pow(.002, dt);
    y += (to.y - y) * ease; h += (to.h - h) * ease;
    const gap = to.x - x, moving = Math.abs(gap) > 3;
    if (moving) {
      if (!walking) { turning = TURN; dist = 0; }
      /* קצב אחיד לכל הליכה, ומהר יותר רק כשהדרך ארוכה */
      if (!walking || Math.abs(to.x - goal) > h) { goal = to.x; speed = Math.max(h * 1.2, Math.abs(gap) / 1.7); }
      dir = Math.sign(gap);
      if (turning <= 0) { const s = Math.min(Math.abs(gap), speed * dt); x += dir * s; dist += s; }
      if (Math.abs(gap) > h * .5) depth = 0;
    } else if (walking) turning = TURN;
    walking = moving;
    turning -= dt;

    let cell = STAND, waving = false, size = 1, flip = 1, sit = false, scope = false, shot = 0;
    if (depth > 0 && !walking) {
      depth -= dt;
      const p = 1 - Math.max(0, depth) / DEPTH;
      cell = (deep > 0 ? BACK : FRONT) + Math.floor(t * 6.5) % 4;
      size = 1 + Math.sin(p * Math.PI) * (deep > 0 ? -.16 : .12); // פנימה: קטן קצת. אליך: גדל קצת
      idle = 0;
    } else if (turning > 0) { cell = QUARTER; flip = dir > 0 ? -1 : 1; idle = 0; }
    else if (walking) { cell = SIDE + Math.floor(dist / (h * .2)) % 4; flip = dir > 0 ? -1 : 1; idle = 0; } // פריים לפי המרחק, כדי שהרגליים לא יחליקו
    else {
      idle += dt;
      const beat = idle % 26;
      if (pose === 'desk') { if (idle < 3) waving = true; else sit = true; }
      else if (pose === 'scope' && (still || idle > .6)) scope = true;
      else if (pose === 'work') sit = still || idle > 1.6;
      else if (pose === 'hello' && idle < 3) waving = true;
      else if (pose in POSE) { cell = POSE[pose]; if (pose === 'point' && to.mid < x) flip = -1; }
      else if (!still && beat > 4 && beat < 7.5) cell = POSE.coffee;
      else if (!still && beat > 10 && beat < 11.8) waving = true;
      else if (!still && beat > 15 && beat < 22) sit = true; // מוצא זמן לשבת ולהקליד
    }
    if (scope !== scoping) { scoping = scope; el.classList.toggle('scoping', scope); }
    if (scope) { // מחייך ליד הטלסקופ, מכוון, מסתכל, וחוזר חלילה
      const k = still ? 6 : idle % 16;
      shot = k < 3 ? 0 : k < 5 ? 1 : k < 9 ? 2 : k < 13 ? 3 : 0;
      el.querySelector('.scope').style.backgroundPosition = `${shot / 3 * 100}% 0`;
      size = .95; flip = to.mid < x ? -1 : 1; // הטלסקופ פונה אל התצוגה
    }
    if (sit !== sitting) { sitting = sit; el.classList.toggle('sit', sit); }
    show(body, waving ? WAVE_BODY : cell);
    hand.style.display = waving ? '' : 'none';
    if (waving) { show(hand, HAND); hand.style.transform = `rotate(${still ? 0 : Math.sin(t * 7) * 8}deg)`; }
    if (sit) {
      keys.forEach((k, i) => k.style.transform = `translateY(${still ? 0 : Math.max(0, Math.sin(t * 17 + i * 3)) * -h * .006}px)`);
      orb.style.opacity = still ? .6 : .55 + Math.sin(t * 3) * .45;
      size = .84; flip = 1;  // גובה הציור ביושב ביחס לעומד
    }
    const tall = h * size, w = tall * (sit ? 614 / 753 : scope ? 660 / 949 : RATIO), breathe = walking || still ? 1 : 1 + Math.sin(t * 2) * .004;
    el.style.width = `${w}px`; el.style.height = `${tall}px`;
    el.style.transform = `translate(${x - w / 2}px,${y - tall}px) scale(${flip},${breathe})`;
    onSay = open;
    const talk = !!invite && !walking && depth <= 0;
    say.hidden = !talk;
    if (talk) {
      if (say.textContent !== invite) say.textContent = invite;
      const bw = say.offsetWidth, left = Math.max(8, Math.min(innerWidth - bw - 8, x - bw / 2));
      say.style.transform = `translate(${left}px,${Math.max(70, y - tall - say.offsetHeight - 8)}px)`;
      say.style.setProperty('--tail', `${Math.max(18, Math.min(bw - 18, x - left))}px`);
    }
  }

  return { init, update };
})();
