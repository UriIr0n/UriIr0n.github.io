/* שורת אייקונים לקישורי הקשר, לפי סוג הכתובת */
const Icons = (() => {
  const fill = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const line = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const SVG = {
    github: fill('M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 24 12.5C24 5.87 18.63.5 12 .5z'),
    linkedin: fill('M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z'),
    mail: line('M3 5h18v14H3zM3 6l9 7 9-7'),
    tel: line('M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2z'),
    cv: line('M6 2h9l4 4v16H6zM15 2v4h4M9 12h7M9 16h7')
  };
  const kind = h => h.startsWith('mailto:') ? 'mail' : h.startsWith('tel:') ? 'tel' : h.includes('github') ? 'github' : h.includes('linkedin') ? 'linkedin' : 'cv';
  const row = list => `<div class="icons">${list.map(([t, h]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="${t}" title="${t}">${SVG[kind(h)]}</a>`).join('')}</div>`;
  const css = '.icons{display:flex;flex-wrap:wrap;gap:6px;margin-top:18px;pointer-events:auto}.icons a{display:grid;place-items:center;width:44px;height:44px;color:#97a3c9;transition:color .2s}.icons a:hover,.icons a:focus-visible{color:#fff}.icons svg{width:24px;height:24px}';
  document.head.appendChild(document.createElement('style')).textContent = css;
  return { row };
})();
