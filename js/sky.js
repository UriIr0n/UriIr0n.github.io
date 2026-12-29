/* שמיים בסגנון מפת כוכבים: כוכבים חדים לפי בהירות, שביל החלב, ערפיליות וכמה קבוצות כוכבים. הכול נע עם המצלמה, כמו שמיים רחוקים. */
const Sky = (() => {
  const root = new THREE.Group();
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const TINT = ['#ffffff', '#ffffff', '#cfdcff', '#9fc0ff', '#fff1c9', '#ffd3a1', '#ffb08a'];
  function disc(spikes) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, spikes ? 24 : 32);
    r.addColorStop(0, '#fff'); r.addColorStop(spikes ? .14 : .45, '#fff'); r.addColorStop(spikes ? .35 : .7, '#ffffff33'); r.addColorStop(1, '#fff0');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    if (spikes) { g.strokeStyle = '#ffffff77'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke(); }
    return new THREE.CanvasTexture(c);
  }
  /* גודל בפיקסלים ולא לפי מרחק: כך הכוכבים נשארים חדים */
  function layer(n, px, place, dim, map) {
    const p = [], c = [], col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      p.push(...place(i));
      col.set(TINT[Math.floor(rnd() * TINT.length)]).multiplyScalar(dim + rnd() * (1 - dim)); c.push(col.r, col.g, col.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.PointsMaterial({ size: px, sizeAttenuation: false, map, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const o = new THREE.Points(g, m); o.frustumCulled = false; root.add(o); return o;
  }
  const anywhere = () => [(rnd() - .5) * 220, rnd() * 120 - 55, -30 - rnd() * 60];
  /* שביל החלב: רצועה אלכסונית צפופה */
  const band = spread => () => { const u = (rnd() - .5) * 2; return [u * 105, 9 + u * 26 + gauss() * spread + Math.sin(u * 5) * 3, -70 + gauss() * 6]; };
  function cloud(color, x, y, z, w, h, opacity, tilt, blend) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    for (let i = 0; i < 46; i++) { // הרבה כתמים קטנים, כדי שהענן לא ייראה כמו עיגול
      const cx = 128 + gauss() * 70, cy = 128 + gauss() * 44, rad = 14 + rnd() * 46, r = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      r.addColorStop(0, color + '26'); r.addColorStop(1, color + '00'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: blend || THREE.AdditiveBlending, transparent: true, opacity, depthWrite: false, fog: false, rotation: tilt }));
    s.position.set(x, y, z); s.scale.set(w, h, 1); root.add(s);
  }
  let bright;
  function init(scene, ratio, lite) {
    const k = lite ? .5 : 1, dot = disc(false);
    [[-55, -4], [-18, 5], [14, 12], [52, 23]].forEach(([x, y], i) => cloud(['#7d8cff', '#c9b4ff', '#8fd8ff', '#9d7dff'][i], x, y, -74, 78, 34, .75, .32));
    if (!lite) { cloud('#a95cff', -44, 24, -66, 56, 40, .55, -.4); cloud('#27b6d6', 46, -6, -60, 52, 36, .45, .7); cloud('#ff5fa8', 24, 30, -68, 40, 28, .4, 0); }
    layer(Math.round(5200 * k), 1.6 * ratio, anywhere, .25, dot);
    layer(Math.round(6500 * k), 1.4 * ratio, band(7), .2, dot);
    layer(Math.round(900 * k), 2.8 * ratio, anywhere, .55, dot);
    layer(Math.round(500 * k), 2.6 * ratio, band(10), .5, dot);
    bright = layer(Math.round(90 * k), 13 * ratio, anywhere, .75, disc(true));
    const lines = [];
    for (let n = 0; n < 9; n++) { // קבוצות כוכבים: שרשרת קצרה של נקודות בהירות
      let x = (n - 4) * 17 + gauss() * 6, y = 6 + gauss() * 26; const chain = [[x, y]];
      for (let i = 0; i < 4 + n % 3; i++) { x += 2.5 + rnd() * 3.5; y += gauss() * 7; chain.push([x, y]); }
      chain.forEach((a, i) => i && lines.push(chain[i - 1][0], chain[i - 1][1], -58, a[0], a[1], -58));
      layer(chain.length, 6 * ratio, i => [chain[i][0], chain[i][1], -58], .9, dot);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    root.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x8fa8ff, transparent: true, opacity: .28, fog: false, depthWrite: false })));
    scene.add(root);
  }
  function update(t, z) { root.position.set(Math.sin(t * .03) * 1.5, 0, z); if (bright) bright.material.opacity = .82 + Math.sin(t * 2.1) * .18; }
  return { init, update };
})();
