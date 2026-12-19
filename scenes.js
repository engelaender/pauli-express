/* ====================================================================
   Pauli-Express · Szenen-Baukasten
   Alle Bilder sind SVG (320 × 200), leicht animiert über CSS-Klassen
   (siehe SCENE_CSS). Kompositionen bewusst mittig und symmetrisch.
   ==================================================================== */
let UID = 0;
const uid = p => p + (++UID).toString(36);
const rng = seed => { let s = seed % 233280; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const f = n => (+n).toFixed(1);
const range = n => Array.from({ length: n }, (_, i) => i);
const mirror = (g, w = 320) => g + `<g transform="translate(${w} 0) scale(-1 1)">${g}</g>`;
const dl = (s) => `style="animation-delay:-${f(s)}s"`;

/* ---------- Himmel, Licht ---------- */
export const sky = (cols, h = 200) => { const id = uid('sk');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cols.map((c, i) => `<stop offset="${(i / (cols.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="320" height="${h}" fill="url(#${id})"/>`; };
const sun = (x, y, r, c, glow = .16, cls = '') => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${c}" opacity="${glow * .7}"/><circle cx="${x}" cy="${y}" r="${r * 1.45}" fill="${c}" opacity="${glow * 1.4}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/></g>`;
const moon = (x, y, r, c = '#F6EBC8') => `<g class="a-glow"><circle cx="${x}" cy="${y}" r="${r * 2}" fill="${c}" opacity=".08"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x + r * .35}" cy="${y - r * .2}" r="${r * .22}" fill="#000" opacity=".06"/><circle cx="${x - r * .3}" cy="${y + r * .3}" r="${r * .15}" fill="#000" opacity=".05"/></g>`;
const stars = (n, seed, h = 90, w = 320) => { const r = rng(seed); let o = '';
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, rr = r() * 1.1 + .3, op = r() * .6 + .4, d = r() * 4;
    o += `<circle cx="${f(x)}" cy="${f(y)}" r="${rr.toFixed(2)}" fill="#FFF6DA" opacity="${op.toFixed(2)}"${i % 3 === 0 ? ` class="a-tw" ${dl(d)}` : ''}/>`; }
  return o; };
const cloud = (x, y, s, c = '#FFF8EC', op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${op}"><ellipse cx="0" cy="0" rx="22" ry="8"/><circle cx="-8" cy="-5" r="8"/><circle cx="5" cy="-8" r="10"/><circle cx="15" cy="-3" r="6"/></g>`;
const clouds = (list, c, dur = 40, op = 1) => list.map(([x, y, s], i) => `<g class="a-drift" style="--d:${dur + i * 7}s;animation-delay:-${i * 9}s">${cloud(x, y, s, c, op)}</g>`).join('');
const birds = (n, seed, y = 40, c = '#3a3a4a') => { const r = rng(seed); return range(n).map(i => { const yy = y + r() * 30, s = .6 + r() * .6, d = 14 + r() * 10;
  return `<g class="a-fly" style="--d:${f(d)}s;animation-delay:-${f(r() * d)}s"><g transform="translate(0 ${f(yy)}) scale(${s.toFixed(2)})"><path class="a-flap" d="M-5 0 q2.5 -3 5 0 q2.5 -3 5 0" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/></g></g>`; }).join(''); };

/* ---------- Landschaft ---------- */
const hills = (y, amp, seg, col, phase = 0) => { let d = `M${-seg + phase} ${y} `; for (let x = -seg + phase, i = 0; x < 340; x += seg * 2, i++) d += `q${seg / 2} ${-amp * (i % 2 ? .7 : 1)} ${seg} 0 t${seg} 0 `; return `<path d="${d} V200 H-40z" fill="${col}"/>`; };
const peaks = (list, base, col, snow = null, shade = null) => list.map(([x, h, w]) => {
  const t = base - h, l = x - w, r = x + w;
  let o = `<path d="M${l} ${base} L${x - w * .18} ${t + h * .18} L${x} ${t} L${x + w * .2} ${t + h * .14} L${r} ${base}z" fill="${col}"/>`;
  if (shade) o += `<path d="M${x} ${t} L${x + w * .2} ${t + h * .14} L${r} ${base} L${x + w * .15} ${base}z" fill="${shade}"/>`;
  if (snow) { const sy = t + h * .32; o += `<path d="M${x} ${t} L${x + w * .2} ${t + h * .14} L${x + w * .3} ${sy} L${x + w * .16} ${sy - 4} L${x + w * .04} ${sy + 3} L${x - w * .1} ${sy - 3} L${x - w * .22} ${sy + 2} L${x - w * .18} ${t + h * .18}z" fill="${snow}"/>`; }
  return o; }).join('');
const sea = (y, c1, c2, lines = '#ffffff', n = 5, op = .5) => `<rect y="${y}" width="320" height="${200 - y}" fill="${c1}"/><rect y="${y}" width="320" height="${(200 - y) * .35}" fill="${c2}" opacity=".6"/>
  ${range(n).map(i => { const yy = y + 6 + i * ((200 - y - 8) / n); return `<g class="a-shim" ${dl(i * 1.3)}><path d="M${10 + (i * 47) % 60} ${f(yy)} h${24 + i * 4} M${120 + (i * 31) % 50} ${f(yy + 2)} h${18 + i * 3} M${230 + (i * 23) % 40} ${f(yy)} h${26}" stroke="${lines}" stroke-width="1.2" stroke-linecap="round" opacity="${op}"/></g>`; }).join('')}`;
const rice = (y, col, line, n = 6) => `<rect y="${y}" width="320" height="${200 - y}" fill="${col}"/>${range(n).map(i => { const yy = y + 4 + i * (200 - y) / n; return `<path d="M-10 ${f(yy)} q170 ${-6 + i} 340 ${2}" stroke="${line}" stroke-width="${1 + i * .3}" fill="none" opacity=".7"/>`; }).join('')}`;
const grain = () => ''; // Körnung kommt als Overlay im CSS

/* ---------- Pflanzen ---------- */
const palm = (x, y, h, lean = 0, c = '#3E6B4A', t = '#7A5A3A') => { const tx = x + lean, ty = y - h;
  return `<g><path d="M${x} ${y} Q${x + lean * .3} ${y - h * .5} ${tx} ${ty}" stroke="${t}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <g class="a-sway" style="transform-origin:${tx}px ${ty}px;--d:${3 + (x % 3)}s" ${dl(x % 4)}>${[[-22, 4], [-16, -6], [-6, -11], [8, -10], [18, -4], [22, 6]].map(([a, b]) => `<path d="M${tx} ${ty} q${a * .5} ${b - 8} ${a} ${b + 6}" stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('')}
  <circle cx="${tx - 2}" cy="${ty + 2}" r="2.2" fill="#6B4A2A"/><circle cx="${tx + 2}" cy="${ty + 3}" r="2" fill="#6B4A2A"/></g></g>`; };
const tree = (x, y, s, c = '#4F7A55', c2 = null) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 v-14" stroke="#5B4A33" stroke-width="2.4"/><g class="a-sway" style="transform-origin:0 -14px;--d:5s" ${dl(x % 5)}><circle cx="0" cy="-22" r="10" fill="${c}"/><circle cx="-7" cy="-16" r="7" fill="${c}"/><circle cx="7" cy="-17" r="7" fill="${c2 || c}"/></g></g>`;
const pine = (x, y, s, c = '#3D5E4A', snow = null) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 v-6" stroke="#4a3a2a" stroke-width="2"/><path d="M-9 -4 L0 -30 L9 -4z" fill="${c}"/>${snow ? `<path d="M-4 -18 L0 -30 L4 -18 l-2 2 l-2 -2 l-2 2z" fill="${snow}"/>` : ''}</g>`;
const bamboo = (x, y, h, c = '#7FA86A') => `<g class="a-sway" style="transform-origin:${x}px ${y}px;--d:6s" ${dl(x % 6)}><path d="M${x} ${y} V${y - h}" stroke="${c}" stroke-width="3"/>${range(Math.floor(h / 14)).map(i => `<path d="M${x - 2} ${y - 10 - i * 14} h4" stroke="#557A48" stroke-width="1.2"/>`).join('')}<path d="M${x} ${y - h + 6} q8 -4 14 2 M${x} ${y - h + 14} q-8 -4 -14 2" stroke="#6B9A5A" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
const flower = (x, y, c, r = 3) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .35}" fill="#FBE7A1"/></g>`;

/* ---------- Figuren ---------- */
// Du, von hinten: lange blonde Haare, roter Rucksack
export const pauli = (x, y, s = 1, pack = true) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-7 0 l1.5 -14 h11 l1.5 14z" fill="#2F5D62"/>
  ${pack ? '<rect x="-8" y="-30" width="16" height="19" rx="4" fill="#B9443A"/><rect x="-6" y="-27" width="12" height="5" rx="1.5" fill="#8E2F27"/><path d="M-5 -30 q5 -4 10 0" fill="none" stroke="#5a2a20" stroke-width="1.4"/>' : '<path d="M-7 -13 q0 -16 7 -17 q7 1 7 17z" fill="#E7A1A8"/>'}
  <circle cx="0" cy="-35" r="5.2" fill="#E8C987"/>
  <g class="a-hair"><path d="M-5.4 -35 q0 -6.5 5.4 -6.5 q5.4 0 5.4 6.5 l1 13 q-6.4 2.4 -12.8 0z" fill="#E8C987"/>
  <path d="M-2 -40 q2 8 0 18 M2 -40 q-1 9 1 18" stroke="#D2AE62" stroke-width=".7" fill="none"/></g>
</g>`;
export const swimmer = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <g class="a-kick" style="transform-origin:-12px 0px"><path d="M-12 -2 l-15 -2 M-12 2 l-15 2" stroke="#E8C9A0" stroke-width="3.4" stroke-linecap="round"/><path d="M-26 -4 l-7 -4 l1 7z M-26 4 l-7 4 l1 -7z" fill="#2F5D62"/></g>
  <path d="M-14 -4 q10 -3 22 0 q3 4 0 8 q-12 3 -22 0z" fill="#2F5D62"/><path d="M8 -3 q6 -4 13 -6" stroke="#E8C9A0" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  <path d="M2 -4 q-10 -3 -20 0 q8 2 20 3z" fill="#E8C987"/><circle cx="11" cy="0" r="4.6" fill="#E8C987"/><rect x="12" y="-2" width="5" height="3.4" rx="1.2" fill="#7FB5AC" stroke="#2F5D62" stroke-width=".6"/><path d="M10 -4 v-8" stroke="#E3A93B" stroke-width="1.6" stroke-linecap="round"/></g>`;
// Mama: schulterlange, hellblonde bis weißliche Haare. Papa: Glatze.
const mama = (x, y, s, c = '#9C7A6A') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5.6 -12 q0 -6 5.6 -6.4 q5.6 .4 5.6 6.4 l-1 -4 z" fill="#EFE6CF"/><path d="M-5 0 l1 -16 q4 -4 8 0 l1 16z" fill="${c}"/><path d="M-5.2 -20 q0 -6.4 5.2 -6.4 q5.2 0 5.2 6.4 v6 q-1.6 1 -2.6 0 v-4 h-5.2 v4 q-1 1 -2.6 0z" fill="#EFE6CF"/><circle cx="0" cy="-20" r="3.6" fill="#E8C9A8"/><path d="M-4 -22 q4 -5 8 0" fill="#EFE6CF"/></g>`;
const papa = (x, y, s, c = '#5E6B5A') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5.4 0 l1 -16 q4.4 -4.4 8.8 0 l1 16z" fill="${c}"/><circle cx="0" cy="-20.4" r="4.3" fill="#E6C2A0"/><circle cx="-4.2" cy="-20" r="1" fill="#E6C2A0"/><circle cx="4.2" cy="-20" r="1" fill="#E6C2A0"/><path d="M-1.8 -23.4 q1.4 -1 2.8 -.6" stroke="#FFF3E2" stroke-width=".8" fill="none" stroke-linecap="round"/></g>`;
const person = (x, y, s, c = '#3a3a4a', head = '#7a5a40', hat = null) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0 l1 -16 q4 -4 8 0 l1 16z" fill="${c}"/><circle cx="0" cy="-20" r="4" fill="${head}"/>${hat ? `<path d="M-7 -21 l7 -7 l7 7z" fill="${hat}"/>` : ''}</g>`;
const cow = (x, y, s = 1, c = '#F1EADB') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-14 -10 q0 -8 10 -9 q4 -4 8 0 h8 q6 0 7 6 l4 2 q3 1 2 4 l-5 1 v6 h-3 v-6 h-14 v6 h-3 v-7 q-6 -1 -6 -3z"/><path d="M13 -13 l3 -5 M17 -12 l4 -3" stroke="${c}" stroke-width="1.4"/><path d="M-14 -9 q-4 4 -3 9" stroke="${c}" stroke-width="1.2" fill="none"/></g>`;
const dog = (x, y, s = 1, c = '#9A6B44') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-8 -6 q0 -4 6 -4 h8 l2 -4 l3 1 l1 4 q2 2 0 4 h-3 v5 h-2 v-4 h-10 v4 h-2 v-5 q-3 0 -3 -3z"/><path class="a-wag" d="M-8 -7 q-4 -2 -5 -6" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round" style="transform-origin:-8px -7px"/></g>`;
const camel = (x, y, s = 1, c = '#B07A46', rider = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18 -14 q4 -14 12 -8 q6 -8 12 0 q4 2 6 -4 l4 -10 q3 -3 6 0 l1 3 l-4 1 l-3 10 q-2 6 -8 8 v14 h-2 v-12 h-14 v12 h-2 v-12 q-6 -2 -8 -2z" fill="${c}"/>${rider ? person(-2, -20, .6, '#D84E5A', '#E8C987') : ''}</g>`;
const pony = (x, y, s = 1, c = '#8B5A3C', shirt = '#4E7FB8', flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="a-gallop"><path d="M-12 -12 q2 -6 10 -6 h8 l5 -6 l4 1 l1 6 l-4 1 l-3 4 v6 l3 8 h-2 l-4 -7 h-10 l-4 7 h-2 l2 -8 q-4 -2 -4 -6z" fill="${c}"/><path d="M-12 -12 q-5 2 -6 8" stroke="${c}" stroke-width="2" fill="none"/>
  <path d="M-2 -18 l-1 -8 h6 l1 8z" fill="${shirt}"/><circle cx="1" cy="-29" r="3" fill="#7a5a40"/><path d="M-3 -18 l-3 6 M4 -18 l3 6" stroke="#2B3A5A" stroke-width="2"/></g></g>`;
const turtle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#5E7F4E"/><path d="M-8 -6 l8 -3 l8 3 l0 7 l-8 3 l-8 -3z" fill="#7C9A5E" stroke="#4A633C" stroke-width="1"/><path d="M-14 -2 l-4 0 M14 -2 l4 0" stroke="#4A633C"/><ellipse cx="20" cy="0" rx="6" ry="4" fill="#8DA66A"/><circle cx="23" cy="-1" r=".9" fill="#222"/>
  <g class="a-fin" style="transform-origin:4px -8px"><path d="M4 -8 q6 -12 16 -14 q-4 8 -12 15z" fill="#8DA66A"/></g><g class="a-fin" style="transform-origin:4px 8px;animation-direction:alternate-reverse"><path d="M4 8 q6 12 16 14 q-4 -8 -12 -15z" fill="#8DA66A"/></g><path d="M-12 -6 q-6 -6 -10 -4 q4 4 10 7z M-12 6 q-6 6 -10 4 q4 -4 10 -7z" fill="#8DA66A"/></g>`;
const scooter = (x, y, s = 1, c = '#E7A1A8', rider = true) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-10" cy="0" r="4.5" fill="#2A2630"/><circle cx="12" cy="0" r="4.5" fill="#2A2630"/><circle cx="-10" cy="0" r="1.8" fill="#9a9a9a"/><circle cx="12" cy="0" r="1.8" fill="#9a9a9a"/>
  <path d="M-15 -4 q2 -8 12 -8 h8 l4 -8 h3 l-2 8 q4 2 4 8 h-6 q-2 -4 -6 -4 h-6 q-4 0 -6 4z" fill="${c}"/>${rider ? `<path d="M-6 -12 l2 -12 h7 l2 9 l3 3" stroke="#2F5D62" stroke-width="3.4" fill="none" stroke-linejoin="round"/><circle cx="-1" cy="-28" r="4" fill="#E8C987"/><path d="M-5 -28 q-6 2 -10 8" stroke="#E8C987" stroke-width="3" fill="none" class="a-hair2"/><path d="M-5 -31 q4 -5 9 0" fill="#C9443A"/>` : ''}</g>`;
const longtail = (x, y, s = 1, c = '#B9443A') => `<g class="a-bob" ${dl(x % 3)}><g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 -4 q30 10 54 0 l10 -12 q-2 10 -4 14 q-30 12 -60 2z" fill="#7A4E2C"/><path d="M-24 -2 q26 6 46 -1" stroke="${c}" stroke-width="2" fill="none"/><path d="M31 -14 l2 -6" stroke="${c}" stroke-width="3"/><path d="M33 -18 l-4 -4 l8 0z" fill="#E3A93B"/><path d="M-30 -2 l-10 6" stroke="#444" stroke-width="1.4"/></g></g>`;
const rowboat = (x, y, s = 1, c = '#5B3A26', people = 2) => `<g class="a-bob"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-36 -2 q36 8 72 0 l-6 6 q-30 6 -60 0z" fill="${c}"/>${range(people).map(i => person(-18 + i * 18, -2, .5, ['#E3A93B', '#2F5D62', '#D88A9A', '#7A9BC0'][i % 4], '#7a5a40')).join('')}<g class="a-row"><path d="M14 -8 l14 12" stroke="#7A5A3A" stroke-width="1.6"/></g></g></g>`;
const kayak = (x, y, s = 1, c = '#E3A93B') => `<g class="a-bob">${pauli(x - 7 * s, y - 2 * s, .42 * s, false)}${person(x + 9 * s, y - 2 * s, .68 * s, '#2F5D62', '#E8D7B5')}<path d="M${x - 24 * s} ${y} q${24 * s} ${-6 * s} ${48 * s} 0 q${-24 * s} ${6 * s} ${-48 * s} 0z" fill="${c}"/><g class="a-row"><path d="M${x - 18 * s} ${y - 14 * s} l${20 * s} ${18 * s}" stroke="#5B3A26" stroke-width="${1.6 * s}"/></g></g>`;
const lantern = (x, y, c, s = 1) => `<g class="a-swayt" style="transform-origin:${x}px 0px;--d:${3 + (x % 4) * .5}s" ${dl(x % 3)}><line x1="${x}" y1="-2" x2="${x}" y2="${y - 14 * s}" stroke="#E8DBC0" stroke-width=".7"/><g transform="translate(${x} ${y}) scale(${s})"><circle r="17" fill="${c}" opacity=".18" class="a-glow"/><path d="M0 -14 l12 8 v12 l-12 8 l-12 -8 v-12z" fill="${c}"/><path d="M0 -14 v28 M-12 -6 l24 16 M12 -6 l-24 16" stroke="#FFF6DA" stroke-width=".8" opacity=".8"/><path d="M-4 14 v10 M0 14 v13 M4 14 v10" stroke="${c}" stroke-width="1.2"/></g></g>`;
const lampion = (x, y, c, s = 1) => `<g class="a-swayt" style="transform-origin:${x}px ${y - 30}px;--d:${3 + (x % 5) * .4}s" ${dl(x % 4)}><g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="8" ry="10" fill="${c}"/><path d="M-8 0 h16 M-7 -5 h14 M-7 5 h14" stroke="#000" stroke-opacity=".15" stroke-width=".7"/><rect x="-3" y="-12" width="6" height="2.5" fill="#5B3A26"/><rect x="-3" y="9.5" width="6" height="2.5" fill="#5B3A26"/><path d="M0 12 v6" stroke="${c}" stroke-width="1"/></g></g>`;
const flags = (x1, y1, x2, y2, sag = 14, n = 12, cols = ['#3B6FB6', '#F4F1E8', '#C2453A', '#3E8B5A', '#E3B23B']) => {
  let o = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" stroke="#8a7a68" stroke-width=".7" fill="none"/>`;
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2, y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2;
    o += `<g class="a-flag" style="transform-origin:${f(x)}px ${f(y)}px" ${dl(i * .3)}><path d="M${f(x - 3)} ${f(y)} h7 l-.5 9 h-7z" fill="${cols[i % cols.length]}"/></g>`; }
  return o; };
const rain = (dens = 60, c = '#E8F0F8', op = .45, seed = 3) => { const r = rng(seed); let o = ''; for (let i = 0; i < dens; i++) { const x = r() * 360, y = r() * 220 - 20; o += `<path d="M${f(x)} ${f(y)} l-4 12" />`; }
  return `<g class="a-rain" stroke="${c}" stroke-width=".9" opacity="${op}">${o}</g><g class="a-rain" stroke="${c}" stroke-width=".9" opacity="${op}" style="animation-delay:-.35s" transform="translate(9 -40)">${o}</g>`; };
const bolt = (x, y, h = 60, cls = 'a-flash', d = 0) => `<g class="${cls}" ${dl(d)}><path d="M${x} ${y} l-7 ${h * .4} l7 0 l-9 ${h * .6}" stroke="#FFF7C8" stroke-width="2.2" fill="none" stroke-linejoin="round"/></g>`;
const flashSky = (d = 0) => `<rect width="320" height="200" fill="#FFF9E0" class="a-skyflash" ${dl(d)}/>`;
const steam = (x, y, c = '#fff') => range(3).map(i => `<circle cx="${x + i * 3 - 3}" cy="${y}" r="${3 + i}" fill="${c}" opacity=".5" class="a-steam" ${dl(i * .9)}/>`).join('');
const train = (x, y, s = 1, body = '#2F6F8F', stripe = '#E3A93B', n = 4) => `<g transform="translate(${x} ${y}) scale(${s})">${range(n).map(i => { const ox = i * 62;
  return `<g transform="translate(${ox} 0)"><rect x="0" y="-26" width="58" height="22" rx="3" fill="${body}"/><rect x="0" y="-28" width="58" height="4" rx="2" fill="#24304A"/>${range(4).map(j => `<rect x="${5 + j * 13}" y="-21" width="9" height="8" rx="1.5" fill="#FBE7A1" opacity=".9"/>`).join('')}<path d="M0 -9 h58" stroke="${stripe}" stroke-width="1.6"/><circle cx="12" cy="-3" r="3" fill="#222"/><circle cx="46" cy="-3" r="3" fill="#222"/></g>`; }).join('')}</g>`;

/* ---------- Bauwerke ---------- */
const stupaG = (x, y, s = 1, c = '#D9A23A', c2 = '#E6B44C') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0 q0 -40 40 -52 q40 12 40 52z" fill="${c}"/><path d="M-14 -52 l14 -48 l14 48z" fill="${c2}"/><path d="M-2 -100 l2 -12 l2 12z" fill="#F5D17A"/>${range(5).map(i => `<path d="M${-12 + i * 2.4} ${-60 - i * 8} h${24 - i * 4.8}" stroke="${c}" stroke-width="2"/>`).join('')}<rect x="-48" y="-2" width="96" height="10" fill="#C08C2E"/><rect x="-56" y="8" width="112" height="10" fill="#A9772A"/><circle cx="0" cy="-112" r="3" fill="#FFF3C0" class="a-glow"/></g>`;
const pagoda = (x, y, s = 1, c = '#8E3B2E', roof = '#5B3A26') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-26" y="-6" width="52" height="6" fill="#C9B79A"/><rect x="-20" y="-24" width="40" height="18" fill="${c}"/><path d="M-32 -24 l32 -10 l32 10z" fill="${roof}"/><rect x="-15" y="-44" width="30" height="12" fill="${c}"/><path d="M-26 -44 l26 -9 l26 9z" fill="${roof}"/><rect x="-10" y="-60" width="20" height="10" fill="${c}"/><path d="M-19 -60 l19 -8 l19 8z" fill="${roof}"/><path d="M0 -68 v-8" stroke="#E3B23B" stroke-width="2.4"/><circle cx="0" cy="-77" r="2" fill="#E3B23B"/><rect x="-5" y="-18" width="10" height="12" fill="#3a2020"/></g>`;
const gopuram = (x, y, s = 1, cols = ['#E7A1A8', '#7FB5AC', '#E3A93B', '#F4E9D2', '#B9443A']) => `<g transform="translate(${x} ${y}) scale(${s})">${range(7).map(i => { const w = 44 - i * 5, h = 12;
  return `<rect x="${-w}" y="${-(i + 1) * h}" width="${w * 2}" height="${h}" fill="${cols[i % cols.length]}"/>${range(Math.max(1, Math.floor(w / 7))).map(j => `<rect x="${-w + 3 + j * 14}" y="${-(i + 1) * h + 3}" width="5" height="7" fill="#fff" opacity=".35"/>`).join('')}`; }).join('')}
  <path d="M-12 -84 q12 -14 24 0z" fill="#E3A93B"/>${range(5).map(i => `<circle cx="${-8 + i * 4}" cy="-92" r="1.6" fill="#E3A93B"/>`).join('')}<path d="M-9 0 v-16 q9 -10 18 0 v16z" fill="#3a2020"/></g>`;
const taj = (x, y, s = 1, c = '#F7F2E8', sh = '#E4DACB') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="-4" width="120" height="6" fill="${sh}"/>
  <rect x="-40" y="-40" width="80" height="36" fill="${c}"/><path d="M-10 -4 v-22 q10 -12 20 0 v22z" fill="${sh}"/><path d="M-30 -10 v-12 q4 -6 8 0 v12z M22 -10 v-12 q4 -6 8 0 v12z" fill="${sh}"/>
  <path d="M-24 -40 q0 -30 24 -38 q24 8 24 38z" fill="${c}"/><path d="M0 -78 v-8" stroke="${sh}" stroke-width="1.6"/><circle cx="0" cy="-87" r="1.6" fill="${sh}"/>
  ${mirror('<path d="M-36 -40 q0 -10 6 -12 q6 2 6 12z" fill="' + c + '"/>', 0)}
  ${[-56, 56].map(mx => `<rect x="${mx - 3}" y="-62" width="6" height="58" fill="${c}"/><path d="M${mx - 5} -62 q5 -10 10 0z" fill="${c}"/><path d="M${mx - 4} -42 h8 M${mx - 4} -22 h8" stroke="${sh}" stroke-width="1.2"/>`).join('')}</g>`;
const fort = (x, y, s = 1, c = '#E2B56E', d = '#C99A52') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 0 V-30 h12 v-6 h6 v6 h10 v-14 q6 -8 12 0 v14 h14 v-24 h20 v-8 q10 -12 20 0 v8 h20 v24 h14 v-14 q6 -8 12 0 v14 h10 v-6 h6 v6 h12 V0z" fill="${c}"/>
  ${range(14).map(i => `<rect x="${-74 + i * 11}" y="-24" width="4" height="6" fill="${d}"/>`).join('')}<path d="M-10 -40 q10 -16 20 0" fill="${d}"/></g>`;
const angkorT = (x, y, s = 1, c = '#8E8670', d = '#6E6858') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="-14" width="120" height="14" fill="${d}"/><rect x="-50" y="-26" width="100" height="12" fill="${c}"/>
  ${[[-38, 40], [0, 62], [38, 40]].map(([tx, h]) => `<path d="M${tx - 11} -26 q0 ${-h * .7} ${11} ${-h} q11 ${h * .3} 11 ${h}z" fill="${c}"/>${range(4).map(i => `<path d="M${tx - 9 + i * 1.5} ${-26 - h * (i + 1) / 5} h${18 - i * 3}" stroke="${d}" stroke-width="1.2"/>`).join('')}`).join('')}
  <path d="M-8 -14 v-8 q8 -8 16 0 v8z" fill="#2a2620"/></g>`;
const house = (x, y, w, h, c, roof, win = '#FBE7A1') => `<g><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - 4} ${y - h} l${w / 2 + 4} -${h * .45} l${w / 2 + 4} ${h * .45}z" fill="${roof}"/><rect x="${x + w * .3}" y="${y - h * .65}" width="${w * .4}" height="${h * .3}" fill="${win}" class="a-blink"/></g>`;
const stilt = (x, y, s = 1, c = '#8B5A3C', roof = '#5B3A26') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-16 0 v-12 M16 0 v-12 M0 0 v-12" stroke="#5B3A26" stroke-width="2"/><rect x="-18" y="-26" width="36" height="14" fill="${c}"/><path d="M-24 -26 l24 -14 l24 14z" fill="${roof}"/><rect x="-5" y="-22" width="10" height="8" fill="#FBE7A1" class="a-blink"/></g>`;

/* ---------- Szenen ---------- */
const SC = {
/* Prolog: Berlin, Bahnhof bei Nacht */
abfahrt: () => `${sky(['#1E2A46', '#3B4D74', '#7C6F95'])}${stars(30, 2, 70)}${moon(262, 38, 10)}
  <path d="M0 120 h40 v-30 h20 v30 h30 v-46 h26 v46 h24 v-20 h30 v20 h40 v-34 h22 v34 h30 v-24 h28 v24 h30 V200 H0z" fill="#26304A"/>
  ${range(12).map(i => `<rect x="${8 + i * 26}" y="${102 - (i % 3) * 8}" width="5" height="6" fill="#FBE7A1" opacity=".7" class="a-blink" ${dl(i * .7)}/>`).join('')}
  <path d="M0 140 L160 96 L320 140" fill="#3A4560" opacity=".6"/><path d="M20 138 L160 98 L300 138" stroke="#8C93A8" stroke-width="1" fill="none"/>
  ${range(9).map(i => `<path d="M${30 + i * 32} 138 v-36" stroke="#4A5570" stroke-width="2"/>`).join('')}
  <rect y="138" width="320" height="62" fill="#1A2236"/><path d="M0 160 H320 M0 176 H320" stroke="#6A7290" stroke-width="1.5"/>
  <g class="a-arrive">${train(20, 160, 1, '#2F6F8F', '#E3A93B', 5)}<g transform="translate(330 0)"><path d="M0 134 h30 q12 0 12 10 v12 h-42z" fill="#24304A"/><circle cx="34" cy="146" r="4" fill="#FBE7A1" class="a-glow"/></g></g>
  <rect y="180" width="320" height="20" fill="#5A6278"/><path d="M0 180 H320" stroke="#E3A93B" stroke-width="2"/>${pauli(160, 196, .8)}
  <path d="M140 104 v10 M180 104 v10" stroke="#8C93A8" stroke-width="1"/><g transform="translate(160 124)"><rect x="-34" y="-10" width="68" height="16" rx="2" fill="#1F4E5A" stroke="#F4E9D2" stroke-width="1.2"/><text y="2" text-anchor="middle" font-family="'Playfair Display SC',serif" font-size="8.5" letter-spacing="1.5" fill="#F4E9D2">BERLIN</text></g>`,

/* --- I Indonesien --- */
imbiss: () => `${sky(['#F7D9A0', '#F3C58A'])}${sun(270, 40, 14, '#FBEBC4', .2)}${hills(120, 18, 30, '#9DBB8A')}${palm(30, 140, 60, 6)}${palm(292, 140, 54, -8)}
  <rect y="138" width="320" height="62" fill="#D9B98C"/><path d="M0 150 H320" stroke="#C4A274" stroke-width="2" stroke-dasharray="14 10"/>
  <g transform="translate(80 140)"><rect x="-6" y="-40" width="92" height="40" fill="#F4E9D2"/><path d="M-12 -40 h104 l-6 -12 h-92z" fill="#B9443A"/>${range(8).map(i => `<path d="M${-12 + i * 13} -40 q6 8 13 0" fill="${i % 2 ? '#F4E9D2' : '#B9443A'}"/>`).join('')}<rect x="6" y="-22" width="68" height="4" fill="#7A5A3A"/></g>
  <g transform="translate(250 136)"><rect x="-38" y="-30" width="76" height="28" rx="5" fill="#7FB5AC"/><rect x="-34" y="-26" width="68" height="10" rx="2" fill="#DDEFF0"/><circle cx="-22" cy="-2" r="5" fill="#2A2630"/><circle cx="22" cy="-2" r="5" fill="#2A2630"/><text x="0" y="-8" text-anchor="middle" font-size="6" font-family="serif" fill="#F4E9D2" letter-spacing="1">JAKARTA</text></g>
  ${[[150, '#E3A93B'], [166, '#2F5D62'], [182, '#D88A9A'], [198, '#7A9BC0'], [214, '#B9443A']].map(([x, c], i) => `<g class="a-hop" ${dl(i * .23)}>${person(x, 176, .9, c, '#7a5a40')}</g>`).join('')}
  ${pauli(120, 180, .8)}${person(98, 180, 1.35, '#E7A1A8', '#E8D7B5')}
  ${person(248, 180, 1.35, '#C9443A', '#7a5a40')}<path d="M245 160 l-8 -4" stroke="#7a5a40" stroke-width="2.4"/><rect x="230" y="150" width="10" height="7" rx="1.5" fill="#333"/><g class="a-flashcam"><circle cx="233" cy="153" r="12" fill="#FFFBE8" opacity=".9"/></g>`,
ubud: () => `${sky(['#B9C7C9', '#D8D3C0'])}${clouds([[60, 40, 1.2], [230, 30, 1]], '#EEE9DC', 50)}${hills(96, 14, 40, '#8FAE8F')}
  ${range(6).map(i => `<path d="M-10 ${110 + i * 15} q80 ${-8 + (i % 2) * 6} 170 0 q90 ${8 - (i % 2) * 6} 170 0 V200 H-10z" fill="${['#A9C78A', '#9BBE7E', '#8DB472', '#7FA968', '#729E5E', '#679456'][i]}"/><path d="M-10 ${110 + i * 15} q80 ${-8 + (i % 2) * 6} 170 0 q90 ${8 - (i % 2) * 6} 170 0" stroke="#C8DCB0" stroke-width="1" fill="none" opacity=".7"/>`).join('')}
  ${palm(40, 120, 50, 4)}${palm(276, 118, 56, -6)}${palm(300, 128, 40, -2)}
  <path d="M100 124 q60 -34 120 0z" fill="#7FA47F"/><g transform="translate(160 108)"><rect x="-10" y="-22" width="20" height="22" fill="#9A6B44"/><path d="M-16 -22 l16 -14 l16 14z" fill="#5B3A26"/><path d="M-20 -30 l20 -16 l20 16z" fill="#6E4A30"/></g>
  <path d="M150 200 q8 -30 10 -80" stroke="#C9B48A" stroke-width="5" fill="none" opacity=".7"/>${pauli(156, 172, .55)}${rain(30, '#FFFFFF', .2, 9)}`,
dorm: () => `<rect width="320" height="200" fill="#2A3150"/>
  <rect x="120" y="30" width="80" height="64" rx="2" fill="#1A2140" stroke="#5C5A6E" stroke-width="4"/>${stars(14, 4, 60, 80).replace(/cx="([\d.]+)" cy="([\d.]+)"/g, (m, a, b) => `cx="${f(+a + 120)}" cy="${f(+b + 32)}"`)}<path d="M160 30 v64 M120 62 h80" stroke="#5C5A6E" stroke-width="3"/>${moon(184, 46, 6)}
  <rect y="150" width="320" height="50" fill="#3A3048"/>
  ${mirror(`<g><rect x="20" y="70" width="70" height="6" fill="#6B4A30"/><rect x="20" y="122" width="70" height="6" fill="#6B4A30"/><path d="M22 60 v94 M88 60 v94" stroke="#6B4A30" stroke-width="4"/><rect x="24" y="62" width="62" height="8" rx="3" fill="#E7A1A8"/><rect x="24" y="114" width="62" height="8" rx="3" fill="#7FB5AC"/></g>`)}
  <g transform="translate(160 160)"><rect x="-30" y="-4" width="60" height="4" fill="#8B5A3C"/><path d="M-26 0 v12 M26 0 v12" stroke="#8B5A3C" stroke-width="3"/><circle cx="0" cy="-10" r="5" fill="#FBE7A1" class="a-candle"/><rect x="-2" y="-8" width="4" height="6" fill="#F4E9D2"/><circle cx="0" cy="-10" r="18" fill="#FBE7A1" opacity=".12" class="a-glow"/></g>
  ${pauli(62, 124, .7, false)}${person(258, 124, 1.15, '#4E6B8A', '#E8D7B5')}
  <g class="a-talk"><path d="M134 92 h52 q6 0 6 6 v14 q0 6 -6 6 h-30 l-8 8 v-8 h-14 q-6 0 -6 -6 v-14 q0 -6 6 -6z" fill="#F4E9D2"/><circle cx="148" cy="105" r="2.4" fill="#2A3150"/><circle cx="160" cy="105" r="2.4" fill="#2A3150"/><circle cx="172" cy="105" r="2.4" fill="#2A3150"/></g>`,
batur: () => `${sky(['#1F2A4A', '#6C5A8E', '#E79A6B', '#F6CF7A'])}${stars(46, 7, 70)}
  <g class="a-rise">${sun(254, 128, 20, '#FBD98C', .22)}</g>
  ${clouds([[40, 118, 1.6], [270, 112, 1.4]], '#F7E6CC', 60, .9)}
  <path d="M34 152 L118 92 L132 96 L146 89 L160 93 L174 89 L188 96 L202 92 L286 152z" fill="#3E3350"/><path d="M118 92 L132 96 L146 89 L160 93 L174 89 L188 96 L202 92 L196 100 L160 98 L124 100z" fill="#54456A"/>
  <path d="M0 150 q40 -14 80 0 t80 0 t80 0 t80 0 V200 H0z" fill="#F4E2C6"/><g class="a-shim"><path d="M-20 164 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 V200 H-20z" fill="#FFF3DD"/></g>
  ${birds(3, 5, 60, '#3E3350')}${person(140, 96, .85, '#C9443A', '#7a5a40')}${pauli(156, 94, .58)}${person(171, 93, .9, '#4E6B8A', '#E8D7B5')}${person(186, 96, .85, '#8E6BA0', '#7a5a40')}
  <g transform="translate(92 128)"><rect x="-8" y="-2" width="16" height="4" fill="#5A4A60"/>${[-5, 0, 5].map(x => `<rect x="${x - .8}" y="-8" width="1.6" height="6" fill="#F4E9D2"/><circle cx="${x}" cy="-9.5" r="1.4" fill="#FFE7A3" class="a-candle"/>`).join('')}<circle cx="0" cy="-8" r="10" fill="#FFE7A3" opacity=".12"/></g><g transform="translate(78 132) scale(.9)"><path d="M-4 0 q0 -8 4 -9 q4 1 4 9z" fill="#F4E9D2"/><circle cx="0" cy="-11" r="2.6" fill="#7a5a40"/></g>`,
unterwasser: () => `${sky(['#7CC7D6', '#3E8FAE', '#1E5A7A'])}${range(7).map(i => `<path d="M${i * 50 - 10} 0 l20 0 l-30 200 l-14 0z" fill="#FFFFFF" opacity=".06" class="a-ray" ${dl(i)}/>`).join('')}
  <path d="M0 176 q40 -10 80 -2 q50 -14 90 0 q50 -10 80 -2 q40 -8 70 4 V200 H0z" fill="#E8D9AE"/>
  ${[[30, 180, '#E07A6B'], [60, 184, '#F2B36B'], [262, 182, '#C67AA8'], [290, 178, '#E07A6B']].map(([x, y, c]) => `<g class="a-sway" style="transform-origin:${x}px ${y}px;--d:4s">${range(5).map(j => `<path d="M${x} ${y} q${(j - 2) * 5} -14 ${(j - 2) * 8} -${20 + j * 3}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>`).join('')}
  ${range(14).map(i => `<circle cx="${20 + (i * 53) % 290}" cy="${200 - (i * 37) % 160}" r="${1 + i % 3}" fill="none" stroke="#DDF4F8" stroke-width=".8" class="a-bubble" ${dl(i * .8)}/>`).join('')}
  <g class="a-swim">${turtle(150, 100, 1.5)}</g>
  <g class="a-fish">${[[60, 60, '#F2C14E'], [76, 66, '#F2C14E'], [68, 74, '#F2C14E']].map(([x, y, c]) => `<path d="M${x} ${y} q6 -4 12 0 q-6 4 -12 0z M${x} ${y} l-4 -3 v6z" fill="${c}"/>`).join('')}</g>
  <g class="a-bob"><g transform="translate(-10 0)">${swimmer(230, 60, 1.3)}</g></g><rect y="0" width="320" height="6" fill="#DDF4F8" opacity=".5"/>`,

/* --- II Thailand --- */
scooter: () => `${sky(['#F7DDB0', '#F2C59A'])}${sun(64, 52, 14, '#FBEBC4')}${peaks([[70, 70, 70], [200, 60, 90], [300, 52, 60]], 130, '#B7A9C6')}${hills(128, 16, 36, '#8FB08A')}
  <path d="M0 200 C80 170 120 160 160 150 S260 130 320 136 V200z" fill="#A8C58C"/><path d="M-10 200 C70 176 130 166 170 156 S270 138 340 142" stroke="#D6C4A0" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-10 200 C70 176 130 166 170 156 S270 138 340 142" stroke="#F4E9D2" stroke-width="1" stroke-dasharray="6 8" fill="none"/>
  ${palm(40, 186, 44, 4)}${tree(250, 150, 1.1)}${tree(272, 146, .8, '#6E9B6A')}
  <g class="a-ride">${scooter(0, 0, 1.1)}</g>
  `,
bambus: () => `${sky(['#CFE3D2', '#EAF0D6'])}${sun(160, 54, 20, '#F6D98A')}${clouds([[60, 40, 1], [250, 50, 1.2]], '#FFFFFF', 46)}
  <path d="M0 90 q60 -30 110 -6 q50 -24 100 0 q50 -24 110 6 V200 H0z" fill="#9CBFA0"/>${rice(110, '#B8D58C', '#8DB46A', 6)}
  <path d="M10 152 L110 132 L160 140 L210 132 L310 152" stroke="#C9A45C" stroke-width="6" fill="none" stroke-linejoin="round"/>
  ${mirror(range(7).map(i => { const x = 20 + i * 20; const y = 152 - (x - 10) * .2; return `<line x1="${x}" y1="${f(y)}" x2="${x}" y2="${f(y + 12)}" stroke="#A9843F" stroke-width="2"/>`; }).join(''))}
  ${bamboo(18, 150, 90)}${bamboo(30, 156, 70)}${bamboo(296, 150, 86)}${bamboo(306, 158, 64)}
  ${birds(4, 3, 30, '#4a5a4a')}<g class="a-walk">${pauli(0, 0, .7)}</g>
  ${range(4).map(i => person(40 + i * 80, 120, .36, '#E3A93B', '#7a5a40', '#D8C27A')).join('')}`,
phuket: () => `${sky(['#BFE2EA', '#F4E2C6'])}${sun(250, 46, 14, '#FBEBC4')}${clouds([[80, 40, 1]], '#fff', 50)}
  ${peaks([[40, 40, 50], [290, 50, 60]], 120, '#7F9F8A')}${sea(118, '#5FB0C0', '#8ED0D6', '#fff', 4)}
  <path d="M0 160 q160 -14 320 0 V200 H0z" fill="#F1E1BE"/>${palm(20, 168, 54, 8)}${palm(300, 166, 60, -10)}
  ${longtail(110, 140, 1, '#E7A1A8')}${longtail(220, 134, .8, '#7FB5AC')}${range(7).map(i => `<g transform="translate(${16 + i * 44} 172)"><path d="M-10 0 l18 -4 l4 -8" stroke="#F4F1E8" stroke-width="3" fill="none"/><path d="M0 -16 q8 -12 16 0z" fill="${['#E7A1A8', '#7FB5AC'][i % 2]}"/><path d="M8 -16 v14" stroke="#7a6a58"/></g>`).join('')}<rect width="320" height="200" fill="#F4EFE6" opacity=".18"/>
  ${pauli(150, 186, .8)}<rect x="163" y="158" width="12" height="16" rx="3" fill="#4E6B8A"/>${person(170, 186, 1.3, '#D88A9A', '#E8C987')}`,

/* --- III Thailand / Myanmar --- */
porzellan: () => `${sky(['#BFE6EE', '#EAF6F4'])}${sun(160, 40, 14, '#FFFBEA', .25)}${sea(112, '#6CC4C8', '#A6E0DE', '#fff', 4, .7)}
  <path d="M0 132 q160 -12 320 0 V200 H0z" fill="#FBFAF4"/><path d="M0 150 q160 -10 320 0" stroke="#EDEAE0" stroke-width="1" fill="none"/>
  ${mirror(range(5).map(i => palm(14 + i * 22, 200 - i * 8, 60 - i * 6, 8 - i)).join(''))}
  <g transform="translate(160 138)"><path d="M-30 0 v-24 M30 0 v-24" stroke="#E7D7B7" stroke-width="2"/><path d="M-34 -24 q34 -16 68 0" fill="none" stroke="#F4E9D2" stroke-width="6"/>${range(7).map(i => flower(-30 + i * 10, -26 + Math.abs(i - 3) * -2, ['#E7A1A8', '#F6D98A', '#fff'][i % 3], 2.6)).join('')}
  ${person(-8, 0, .7, '#FFFFFF', '#7a5a40')}${person(8, 0, .7, '#E3A93B', '#5a3a20')}</g>
  ${range(6).map(i => person(110 + i * 20 - (i > 2 ? -40 : 0), 150 + (i % 2) * 4, .45, ['#E7A1A8', '#7FB5AC', '#E3A93B'][i % 3], '#5a3a20')).join('')}
  ${pauli(70, 190, .7)}`,
krankenhaus: () => `<rect width="320" height="200" fill="#DDE6E2"/><rect y="150" width="320" height="50" fill="#C8D3CE"/>
  <rect x="200" y="30" width="90" height="80" fill="#9CC8D8" stroke="#F4F7F4" stroke-width="5"/>${palm(250, 110, 60, -4)}${sun(270, 50, 8, '#FFF6DA')}<path d="M245 30 v80 M200 70 h90" stroke="#F4F7F4" stroke-width="3"/>
  <rect width="320" height="6" fill="#C8D3CE"/><g transform="translate(90 6)"><path d="M0 0 v14" stroke="#888" stroke-width="1.6"/><g class="a-fan" style="transform-origin:0px 18px"><ellipse cx="-14" cy="18" rx="14" ry="2.6" fill="#AEB8B4"/><ellipse cx="14" cy="18" rx="14" ry="2.6" fill="#BFC8C4"/></g><ellipse cx="0" cy="18" rx="5" ry="3.4" fill="#888"/></g>
  <g transform="translate(110 150)"><rect x="-70" y="-20" width="140" height="6" fill="#9AA6A0"/><path d="M-66 -14 v26 M66 -14 v26" stroke="#9AA6A0" stroke-width="3"/><rect x="-70" y="-30" width="140" height="10" rx="2" fill="#F4F7F4"/>
  <rect x="-68" y="-42" width="24" height="12" rx="5" fill="#FFFFFF"/><path d="M-62 -36 q-8 4 -4 12 q10 -2 14 -8z" fill="#E8C987"/><circle cx="-56" cy="-38" r="6" fill="#E8C987"/>
  <path d="M-46 -32 q20 -10 110 -4 v4 h-110z" fill="#E7A1A8"/></g>
  <line x1="232" y1="30" x2="232" y2="44" stroke="#888" stroke-width=".6"/><path d="M232 44 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1z" fill="#E3A93B"/>
  ${person(206, 188, 2.3, '#7FB5AC', '#E8C987')}<path d="M198 156 l-12 -6" stroke="#E8C987" stroke-width="3"/><path d="M186 150 l-4 -12" stroke="#4E7A50" stroke-width="1.4"/>${flower(181, 136, '#E3A93B', 4.4)}${flower(187, 133, '#E7A1A8', 4)}${flower(179, 131, '#F6D98A', 3.4)}`,
geburtstag: () => `${sky(['#F6C9A8', '#F4DDC0', '#C9E0E2'])}${sun(160, 90, 18, '#FBD98C', .2)}${sea(110, '#6FB2BC', '#9CCCD0', '#FFF2DA', 5, .6)}
  ${peaks([[40, 34, 50], [280, 40, 56]], 112, '#6E8C7E')}<path d="M0 168 q160 -16 320 0 V200 H0z" fill="#EAD6B0"/>${palm(26, 176, 56, 10)}${palm(294, 174, 60, -10)}
  <g class="a-sail">${longtail(250, 130, .7, '#D88A9A')}</g>
  <ellipse cx="160" cy="180" rx="22" ry="4" fill="#E7A1A8" opacity=".8"/><g transform="translate(160 178) scale(.55)"><rect x="-14" y="-10" width="28" height="10" rx="2" fill="#F4E9D2"/><rect x="-14" y="-10" width="28" height="3" fill="#E7A1A8"/><rect x="-1" y="-18" width="2" height="8" fill="#7FB5AC"/><path d="M0 -24 q3 3 0 6 q-3 -3 0 -6z" fill="#FBD98C" class="a-candle"/><circle cx="0" cy="-21" r="9" fill="#FBD98C" opacity=".2" class="a-glow"/></g>
  ${pauli(196, 188, .85)}${birds(2, 8, 50, '#6E5A50')}`,
stupa: () => `${sky(['#E8A57A', '#F2C9A0', '#F7DDB0'])}<circle cx="160" cy="80" r="58" fill="#F7DDB0" opacity=".7"/>${birds(4, 2, 20, '#7a4a30')}
  ${stupaG(160, 150, 1)}${mirror(`${stupaG(62, 160, .4)}<path d="M14 168 q6 -40 4 -70" stroke="#5B4A33" stroke-width="3" fill="none"/>${[[-14, -6], [-6, -14], [6, -12], [14, -4]].map(([a, b]) => `<g class="a-sway" style="transform-origin:18px 98px;--d:5s"><path d="M18 98 q${a} ${b} ${a * 1.8} ${b + 12}" stroke="#4E6B3E" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}`)}
  <rect y="168" width="320" height="32" fill="#B9443A"/><path d="M0 172 H320" stroke="#E3A93B" stroke-width="2" stroke-dasharray="6 6"/>
  ${[[120, '#B9443A'], [200, '#C9443A']].map(([x, c]) => person(x, 168, .7, c, '#7a5a40')).join('')}${pauli(160, 196, .7)}`,
leer: () => `<rect width="320" height="200" fill="#DCD3C0"/><rect y="120" width="320" height="80" fill="#C9BEA6"/>
  <path d="M0 130 q80 -10 160 0 t160 0" stroke="#B3A68B" stroke-width="10" fill="none" opacity=".6"/>
  <g class="a-float"><g transform="translate(160 92) rotate(-6)"><rect x="-38" y="-24" width="76" height="50" fill="#F7EEDB" stroke="#9A8F7A" stroke-width="2"/>
  <path d="M-38 -24 L0 6 L38 -24" fill="none" stroke="#9A8F7A" stroke-width="2"/><rect x="18" y="-18" width="14" height="16" fill="none" stroke="#9A8F7A" stroke-dasharray="2 2"/>
  <text x="0" y="46" text-anchor="middle" font-family="'Playfair Display SC',serif" font-size="10" letter-spacing="3" fill="#7d725e">Vientiane ?</text></g></g>
  <rect width="320" height="200" fill="#F7EEDB" opacity=".25"/>`,

/* --- V Laos / Nepal --- */
mekong: () => `${sky(['#F5D7A6', '#F7E7C4'])}${sun(160, 70, 18, '#FBEBC4')}${sea(110, '#B9A27A', '#D8C49A', '#F4E9D2', 5, .5)}
  ${[[30, 116, 60], [150, 124, 40], [270, 112, 70]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="8" fill="#7F9F6A"/>${tree(x - w / 3, y - 2, .8, '#5E8A55')}${palm(x + w / 4, y, 34, -3)}`).join('')}
  <path d="M0 170 q160 -10 320 0 V200 H0z" fill="#8FA86E"/>
  <g transform="translate(100 168)"><path d="M-4 0 v-36 M64 0 v-36" stroke="#6B4A30" stroke-width="3"/><path d="M-8 -36 h76 l-6 -10 h-64z" fill="#C9A45C"/><g class="a-swing" style="transform-origin:30px -30px"><path d="M0 -24 q30 18 60 0" stroke="#E7A1A8" stroke-width="5" fill="none"/><path d="M14 -18 q16 9 30 4" stroke="#2F5D62" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="12" cy="-20" r="3.6" fill="#E8C987"/><path d="M9 -22 q-6 4 -4 10" stroke="#E8C987" stroke-width="3" fill="none"/></g></g>
  ${longtail(240, 144, .7, '#7FB5AC')}${person(268, 190, .9, '#3E6B8A', '#E8D7B5')}`,
kathmandu: () => `${sky(['#C9D3D8', '#E9DCC8'])}${peaks([[60, 70, 50], [160, 96, 60], [270, 76, 54]], 120, '#B7BCC8', '#F7F4EC')}
  <rect y="120" width="320" height="80" fill="#B89878"/>${pagoda(160, 150, 1.2)}${pagoda(64, 156, .7, '#9E4A36')}${pagoda(262, 158, .8, '#7E3B2E')}
  <g stroke="#8B6A44" stroke-width="1.4" fill="none">${range(6).map(i => `<path d="M${214 + i * 6} 158 v-44"/>`).join('')}${range(5).map(i => `<path d="M212 ${118 + i * 9} h34"/>`).join('')}</g>
  ${flags(10, 70, 160, 60, 10, 14)}${flags(160, 60, 310, 72, 10, 14)}
  ${pauli(150, 196, .75)}${mama(128, 196, 1.2)}${papa(174, 196, 1.3)}
  ${birds(4, 7, 80, '#5a4a4a')}`,
lodge: () => `${sky(['#3E4658', '#5A6276', '#6E7688'])}${flashSky(0)}${bolt(70, 10, 70, 'a-flash', 0)}${bolt(250, 20, 60, 'a-flash', 2.3)}
  ${peaks([[50, 50, 70], [270, 56, 70]], 120, '#3E4A48')}${range(12).map(i => pine(i * 28 + 6, 140 + (i % 3) * 4, 1.2, '#2E4A3E')).join('')}
  <rect y="140" width="320" height="60" fill="#2A3A34"/>
  <g transform="translate(160 156)"><rect x="-60" y="-40" width="120" height="40" fill="#6B4A30"/><path d="M-70 -40 l70 -24 l70 24z" fill="#5A5A60"/><path d="M-70 -40 l70 -24 l70 24" stroke="#8A8A90" stroke-width="1.5" fill="none"/>
  ${range(3).map(i => `<rect x="${-46 + i * 36}" y="-30" width="20" height="16" fill="#FBD98C" class="a-fire" ${dl(i * .4)}/><path d="M${-36 + i * 36} -30 v16 M${-46 + i * 36} -22 h20" stroke="#6B4A30" stroke-width="1.5"/>`).join('')}<rect x="30" y="-64" width="8" height="16" fill="#5a4a40"/>${steam(34, -70, '#8a8a90')}</g>
  ${birds(3, 6, 30, '#1E2230')}${rain(90, '#DDE6F0', .5, 4)}`,
rhodo: () => `${sky(['#E4EAF0', '#F4F2EE'])}${peaks([[160, 80, 70]], 110, '#C8D0DC', '#FFFFFF')}
  ${range(9).map(i => { const x = 10 + i * 38, y = 150 + (i % 2) * 14; return `<g><path d="M${x} ${y} q-4 -30 2 -60 M${x} ${y - 30} q10 -10 16 -26 M${x} ${y - 20} q-12 -8 -16 -22" stroke="#5B4A3A" stroke-width="3" fill="none"/>${range(5).map(j => { const r = rng(i * 10 + j), cx = x - 14 + r() * 30, cy = y - 66 + r() * 40, c = j % 2 ? '#C9343F' : '#E05A64'; return `<g>${[[0, 0], [-3, -2], [3, -2], [-2, 2.5], [2.5, 2.5]].map(([a, b]) => `<circle cx="${f(cx + a)}" cy="${f(cy + b)}" r="2.6" fill="${c}"/>`).join('')}<path d="M${f(cx - 6)} ${f(cy - 3)} q6 -5 12 0z" fill="#FFFFFF"/></g>`; }).join('')}</g>`; }).join('')}
  <path d="M0 170 q160 -12 320 0 V200 H0z" fill="#FBFBFA"/><path d="M130 200 q20 -20 30 -30 q10 10 30 30z" fill="#E8E6E0"/>
  ${pauli(170, 186, .7)}${mama(150, 186, 1.1)}${papa(130, 184, 1.15)}
  ${range(40).map(i => { const r = rng(i + 5); return `<circle cx="${f(r() * 320)}" cy="${f(r() * 200)}" r="${(r() * 1.2 + .5).toFixed(1)}" fill="#fff" class="a-snow" ${dl(r() * 8)}/>`; }).join('')}`,
berge: () => `${sky(['#7FB2D8', '#BFDCEC', '#F3EEE2'])}
  ${peaks([[60, 66, 60], [160, 118, 64], [262, 84, 62]], 140, '#8C9AB4', '#FBF6EC', '#76849E')}${clouds([[40, 110, 1.2], [270, 100, 1.4]], '#fff', 56, .8)}
  ${flags(0, 40, 320, 30, 14, 16)}
  <path d="M0 150 q80 -24 160 -10 q80 -14 160 10 V200 H0z" fill="#5E7A5A"/>${range(8).map(i => pine(10 + i * 44, 160 + (i % 2) * 8, 1.3, '#3E5E48', '#fff')).join('')}
  <path d="M0 176 q160 -10 320 0 V200 H0z" fill="#F4F2EC"/>${pauli(160, 192, .8)}`,

/* --- VI Nepal / Nordindien --- */
poonhill: () => `${sky(['#F4B98A', '#F7D9B0', '#BFD6E6'])}${sun(160, 120, 12, '#FFF2C8', .25)}
  ${peaks([[50, 80, 50], [130, 100, 46], [200, 120, 52], [282, 90, 56]], 140, '#E8C6B6', '#FFF6EE', '#D4AE9E')}
  <path d="M0 160 L120 140 L200 140 L320 160 V200 H0z" fill="#6E6A60"/>
  ${range(26).map(i => person(8 + i * 12 + (i % 3) * 2, 170 + (i % 2) * 6, .5 + (i % 3) * .06, ['#3E5A7A', '#C9443A', '#E3A93B', '#2F5D62', '#7A6A9A'][i % 5], '#7a5a40')).join('')}
  <g transform="translate(270 160)"><rect x="-18" y="-20" width="36" height="20" fill="#8B5A3C"/><path d="M-22 -20 h44 l-4 -8 h-36z" fill="#C9443A"/>${steam(0, -30)}<text x="0" y="-8" text-anchor="middle" font-size="5.5" fill="#F4E9D2" font-family="serif">TEA</text></g>
  ${range(16).map(i => `<g class="a-flashcam" ${dl(i * .37)}><circle cx="${20 + i * 19}" cy="${156 + (i % 3) * 3}" r="2.4" fill="#FFFBE8"/></g>`).join('')}
  ${pauli(150, 196, .8)}${mama(130, 196, 1.25)}${papa(170, 196, 1.3)}`,
pokhara: () => `${sky(['#BFDCEC', '#F4EBD8'])}${peaks([[160, 110, 46], [90, 70, 50], [240, 80, 52]], 120, '#C8D0DC', '#fff')}${sea(118, '#7FB0C0', '#A8CFD8', '#fff', 4)}
  ${[[60, 150, '#E7A1A8'], [130, 142, '#7FB5AC'], [210, 150, '#E3A93B'], [270, 140, '#B9443A']].map(([x, y, c]) => `<g class="a-bob" ${dl(x % 3)}><path d="M${x - 16} ${y} q16 6 32 0 l-4 5 q-12 3 -24 0z" fill="${c}"/></g>`).join('')}
  <rect y="166" width="320" height="34" fill="#D6C4A0"/><g transform="translate(160 170)"><rect x="-30" y="-4" width="60" height="4" fill="#8B5A3C"/><path d="M-26 0 v14 M26 0 v14" stroke="#8B5A3C" stroke-width="3"/>${[-14, 0, 14].map(x => `<rect x="${x - 3}" y="-10" width="6" height="6" rx="1" fill="#F4E9D2"/>`).join('')}</g>
  ${mama(122, 196, 1.3)}${pauli(196, 198, .8, false)}${papa(216, 196, 1.35)}`,
ganges: () => `${sky(['#F4C29A', '#F7DDB8', '#EDE3CF'])}${sun(160, 64, 18, '#FBD98C', .2)}${birds(5, 4, 40, '#6a4a40')}
  ${range(9).map(i => { const x = i * 36, h = 40 + (i * 37) % 30; return `<rect x="${x}" y="${110 - h}" width="34" height="${h}" fill="${['#E8C59A', '#D9A98C', '#E7D2B0', '#C99A7A'][i % 4]}"/>${range(3).map(j => `<rect x="${x + 6 + j * 9}" y="${116 - h}" width="5" height="8" fill="#6B4A3A" opacity=".5"/>`).join('')}${i % 3 === 1 ? `<path d="M${x + 10} ${110 - h} q7 -14 14 0z" fill="#E3A93B"/>` : ''}`; }).join('')}
  ${range(6).map(i => `<rect x="0" y="${110 + i * 4}" width="320" height="4" fill="${i % 2 ? '#C9B08A' : '#D8C09A'}"/>`).join('')}
  ${sea(134, '#B99A7A', '#E8C69A', '#FBE7C4', 5, .6)}${rowboat(110, 160, .9, '#6B4A30', 2)}${rowboat(240, 150, .6, '#7A5A3A', 1)}
  ${range(5).map(i => `<g class="a-bob" ${dl(i)}><path d="M${40 + i * 50} ${172 + (i % 2) * 8} l3 -3 l3 3 z" fill="#E3A93B"/><circle cx="${43 + i * 50}" cy="${168 + (i % 2) * 8}" r="1.4" fill="#FFE7A3" class="a-candle"/></g>`).join('')}
  ${pauli(150, 132, .6)}${mama(166, 132, 1)}`,
taj: () => `<rect width="320" height="200" style="fill:var(--tajsky,#F4D7C6)" class="tajsky"/>${sun(160, 40, 10, '#FFF3D0', .2, 'tajsunfix')}
  <g class="tajstone" style="color:var(--tajstone,#F7F2E8)">${taj(160, 150, 1.25, 'currentColor', 'rgba(140,110,90,.25)')}</g>
  ${mirror(range(5).map(i => `<g transform="translate(${14 + i * 24} ${158 - i * 2})"><path d="M0 0 v-30" stroke="#3E5A3E" stroke-width="3"/><ellipse cx="0" cy="-34" rx="4" ry="14" fill="#3E6A46"/></g>`).join(''))}
  <rect y="150" width="320" height="50" fill="#7A9A6A"/><rect x="146" y="150" width="28" height="50" fill="#9CC0C8" opacity=".9"/><path d="M160 152 v46" stroke="#fff" stroke-width=".6" opacity=".6"/>
  <g opacity=".35" transform="translate(0 302) scale(1 -1)"><g class="tajstone" style="color:var(--tajstone,#F7F2E8)">${taj(160, 150, 1.25, 'currentColor', 'rgba(140,110,90,.25)')}</g></g><rect y="150" width="320" height="50" fill="#7A9A6A" opacity=".6"/><rect x="146" y="150" width="28" height="50" fill="#9CC0C8" opacity=".45"/>
  ${pauli(120, 194, .7)}${mama(100, 194, 1.15)}`,
wueste: () => `${sky(['#F3C98A', '#F3D9A8', '#E9B77A'])}${sun(240, 56, 20, '#F9E9C6')}
  ${fort(150, 120, 1.1)}<path d="M0 150 q80 -30 160 -10 q80 -20 160 10 V200 H0z" fill="#E2B56E"/><path d="M0 170 q100 -20 200 0 q60 10 120 -6 V200 H0z" fill="#D29C52"/>
  <g class="a-caravan">${camel(60, 166, 1, '#9A6A3A')}<g transform="translate(58 146)">${pauli(0, 0, .5, false)}</g>${camel(110, 170, .9, '#A87444')}<g transform="translate(108 152)">${mama(0, 0, .85)}</g></g>
  <g class="a-sand">${range(14).map(i => `<path d="M${-20 + i * 26} ${130 + (i % 4) * 14} q20 -4 40 0" stroke="#FBE9C6" stroke-width="1.4" fill="none" opacity=".6"/>`).join('')}</g>`,
jodhpur: () => `${sky(['#F4D7B0', '#F7E9CF'])}<path d="M40 112 q40 -40 120 -44 q80 4 120 44z" fill="#B88A5A"/>${fort(160, 72, .8, '#C9925A', '#A9763A')}
  ${range(12).map(i => { const x = (i % 6) * 56 - 10, y = 110 + Math.floor(i / 6) * 34; return `<rect x="${x}" y="${y}" width="52" height="40" fill="${['#5B8FC6', '#7FA9D6', '#4A7AB4', '#8FB8DE'][i % 4]}"/><rect x="${x + 8}" y="${y + 8}" width="8" height="12" rx="4" fill="#2A4A74"/><rect x="${x + 30}" y="${y + 8}" width="8" height="12" rx="4" fill="#2A4A74"/>`; }).join('')}
  <g transform="translate(160 186)"><rect x="-70" y="-14" width="140" height="14" fill="#8B5A3C"/>${range(5).map(i => `<circle cx="${-48 + i * 24}" cy="-18" r="7" fill="#F4E2C0" stroke="#E3A93B" stroke-width="1.2" class="a-pat" ${dl(i * .3)}/>`).join('')}</g>
  ${pauli(130, 172, .75, false)}${person(196, 172, 1.2, '#E07A3A', '#8B6A4A')}${range(4).map(i => person(40 + i * 18 + (i > 1 ? 200 : 0), 186, 1, ['#C9443A', '#E3A93B', '#2F5D62', '#D88A9A'][i], '#7a5a40')).join('')}`,
bahnsteig: () => `${sky(['#1F2A46', '#34405E'])}${stars(18, 6, 60)}<rect y="60" width="320" height="10" fill="#2A3350"/>${range(5).map(i => `<g transform="translate(${30 + i * 66} 60)"><path d="M0 0 v12" stroke="#5a6070" stroke-width="1"/><circle cy="16" r="4" fill="#FBE7A1" class="a-glow" ${dl(i * .5)}/><circle cy="16" r="16" fill="#FBE7A1" opacity=".08"/></g>`).join('')}
  <rect y="150" width="320" height="50" fill="#3E4660"/><path d="M0 150 H320" stroke="#E3A93B" stroke-width="2"/>
  <g class="a-depart"><rect x="20" y="70" width="300" height="76" rx="6" fill="#2F6F8F"/><rect x="20" y="70" width="300" height="8" fill="#24304A"/><path d="M20 132 h300" stroke="#E3A93B" stroke-width="2.5"/>
  ${range(4).map(i => `<rect x="${36 + i * 72}" y="88" width="52" height="34" rx="4" fill="#F6E1A8"/>`).join('')}
  <g transform="translate(62 122)"><path d="M-9 0 q0 -14 9 -15 q9 1 9 15z" fill="#2F5D62"/><path d="M-7 -26 q0 -9 7 -9 q7 0 7 9 l1 14 h-16z" fill="#E8C987"/><circle cx="0" cy="-24" r="5" fill="#F0D2B0"/><circle cx="-2" cy="-24.5" r=".7" fill="#2A2630"/><circle cx="2" cy="-24.5" r=".7" fill="#2A2630"/><path d="M-1.6 -21.5 q1.6 1.2 3.2 0" stroke="#B9443A" stroke-width=".7" fill="none"/>
  <g class="a-wave" style="transform-origin:8px -12px"><path d="M8 -12 l6 -14" stroke="#F0D2B0" stroke-width="3" stroke-linecap="round"/><circle cx="14.5" cy="-27" r="2.2" fill="#F0D2B0"/></g></g>
  ${range(3).map(i => person(132 + i * 72 + (i % 2) * 8, 122, .7, '#4E6B8A', '#7a5a40')).join('')}</g>
  <g transform="translate(64 182)">${mama(0, 0, 1.15)}<path d="M3 -18 l8 -10" stroke="#E8D7B5" stroke-width="2.6" stroke-linecap="round" class="a-wave" style="transform-origin:3px -18px"/></g>
  ${range(3).map(i => `<g class="a-kiss" ${dl(i * .8)}><path d="M80 160 c-5 -4 -5 -9 0 -7 c5 -2 5 3 0 7z" fill="#E7A1A8" transform="translate(${i * 2} 0)"/></g>`).join('')}`,

/* --- VII Südindien / Sri Lanka --- */
mysore: () => `${sky(['#F7D9A8', '#F4E2C0'])}${palm(30, 150, 80, 6)}${palm(296, 150, 76, -6)}
  <g transform="translate(160 160)"><rect x="-80" y="-70" width="160" height="70" fill="#F1D9B8"/><rect x="-86" y="-40" width="172" height="6" fill="#9A6B44"/>${range(9).map(i => `<path d="M${-80 + i * 20} -34 v-16" stroke="#9A6B44" stroke-width="2"/>`).join('')}<path d="M-86 -50 h172" stroke="#9A6B44" stroke-width="2"/>
  <path d="M-92 -70 l92 -26 l92 26z" fill="#B9443A"/>${range(4).map(i => `<rect x="${-64 + i * 36}" y="-28" width="16" height="22" rx="8" fill="#5B8FC6"/>`).join('')}${range(4).map(i => `<rect x="${-64 + i * 36}" y="-64" width="16" height="12" rx="6" fill="#5B8FC6"/>`).join('')}
  <text x="0" y="-74" text-anchor="middle" font-size="7" font-family="'Playfair Display SC',serif" fill="#F4E9D2" letter-spacing="2">1907</text></g>
  
  <rect y="160" width="320" height="40" fill="#D8B98C"/>${dog(208, 188, 1.3, '#C9A27A')}${pauli(130, 188, .8, false)}<g class="a-bow">${person(168, 188, 1.3, '#F4E9D2', '#7a5a40')}</g><rect x="112" y="186" width="70" height="4" rx="2" fill="#7FB5AC"/>`,
gewitter: () => `${sky(['#323A48', '#4E5666', '#6E7480'])}${flashSky(1)}
  ${bolt(60, 0, 128, 'a-flash', 1)}${bolt(112, 10, 118, 'a-flash', 3.1)}${bolt(280, 0, 128, 'a-flash', 4.2)}
  ${[[56, 1], [108, 3.1], [276, 4.2]].map(([x, d]) => `<g class="a-flash" ${dl(d)}><ellipse cx="${x}" cy="129" rx="10" ry="2.5" fill="#FFF7C8"/></g>`).join('')}
  ${sea(124, '#5A6A70', '#7A7A72', '#C8D0D0', 5, .4)}<rect y="160" width="320" height="40" fill="#5E6A4A"/>
  <g transform="translate(200 162)"><rect x="-46" y="-2" width="92" height="4" fill="#7E7A72"/><rect x="-44" y="-38" width="8" height="38" fill="#9A958A"/><rect x="36" y="-38" width="8" height="38" fill="#9A958A"/><rect x="-6" y="-26" width="7" height="26" fill="#9A958A"/><path d="M-6 -26 l3 -4 l4 3z" fill="#9A958A"/>
  <path d="M-50 -38 h100 v-8 l-10 -6 h-62 l-6 4 l-4 -2 l-8 6z" fill="#8A857A"/><path d="M-40 -46 l20 -14 h40 l20 14z" fill="#7A756A"/><path d="M-44 -42 h88" stroke="#6E6A60" stroke-width="1"/><path d="M-30 -60 l4 -6 M24 -58 l3 -5" stroke="#7A756A" stroke-width="2"/>
  ${cow(-6, 0, 1.1)}${dog(28, 0, .9, '#9A6B44')}${pauli(-30, 0, .6)}${person(14, 0, 1, '#E7A1A8', '#7a5a40')}${person(-18, 0, 1, '#4E6B8A', '#7a5a40')}</g>
  ${rain(100, '#DDE6F0', .45, 7)}`,
gopuram: () => `${sky(['#F09A5A', '#F4C08A', '#F7DDB0'])}${gopuram(160, 160, 1.3)}${mirror(gopuram(40, 160, .6, ['#7FB5AC', '#E7A1A8', '#F4E9D2']))}
  <rect y="158" width="320" height="42" fill="#C98A5A"/>
  ${range(18).map(i => `<g class="a-bow" ${dl(i * .2)}>${person(14 + i * 17, 190 - (i % 2) * 6, .55, ['#F4E9D2', '#E3A93B', '#C9443A', '#E7A1A8'][i % 4], '#5a3a20')}</g>`).join('')}
  <g class="a-bob"><g transform="translate(160 176)"><rect x="-26" y="-4" width="52" height="4" fill="#5B3A26"/><path d="M-12 -4 v-14 h24 v14z" fill="#E3A93B"/><path d="M-16 -18 l16 -10 l16 10z" fill="#C9443A"/>${range(5).map(i => flower(-12 + i * 6, -20, '#FBE7A1', 1.6)).join('')}</g></g>
  ${range(8).map(i => `<circle cx="${30 + i * 37}" cy="${100 + (i % 3) * 10}" r="2" fill="#FFE7A3" class="a-candle" ${dl(i * .3)}/>`).join('')}`,
munnar: () => `${sky(['#1F2A46', '#3A3A5E'])}${stars(30, 9, 70)}${moon(60, 36, 8)}
  ${range(5).map(i => `<path d="M-10 ${90 + i * 14} q80 -20 170 0 q90 20 170 0 V200 H-10z" fill="${['#2E4A3E', '#345440', '#3A5E46', '#2E4A3E', '#26402E'][i]}"/>${range(14).map(j => `<circle cx="${j * 24 + (i % 2) * 12}" cy="${f(92 + i * 14 - Math.sin(j / 2) * 4)}" r="5" fill="#3E6A4A" opacity=".6"/>`).join('')}`).join('')}
  <g transform="translate(160 160)"><rect x="-26" y="-36" width="52" height="36" fill="#E7D2B0"/><path d="M-32 -36 l32 -16 l32 16z" fill="#B9443A"/><rect x="-8" y="-22" width="16" height="22" fill="#3a2020"/></g>
  <rect x="96" y="168" width="128" height="10" fill="#E05A2A" class="a-ember"/>
  ${range(16).map(i => `<circle cx="${100 + (i * 23) % 124}" cy="${170 + (i % 3) * 3}" r="1.6" fill="#FFD27A" class="a-spark" ${dl(i * .25)}/>`).join('')}
  ${range(10).map(i => `<g class="a-dance" ${dl(i * .3)}>${person(20 + i * 30 + (i > 4 ? 40 : 0), 196, 1.1, ['#E7A1A8', '#E3A93B', '#7FB5AC', '#C9443A', '#F4E9D2'][i % 5], '#5a3a20')}</g>`).join('')}
  ${pauli(150, 198, .7)}${person(176, 168, 1, '#F4E9D2', '#5a3a20')}`,
backwaters: () => `${sky(['#CFE6D6', '#EDF2DC'])}${sun(160, 40, 12, '#FFF6DA')}
  ${mirror(range(6).map(i => palm(10 + i * 24, 120 - (i % 2) * 6, 60 + (i % 3) * 10, 8 - i * 2, '#3E6B4A')).join(''))}
  <path d="M0 116 q160 10 320 0 V130 H0z" fill="#6E8C4E"/>${sea(128, '#6E9A7A', '#9CC0A0', '#E4F2E0', 5, .6)}
  ${stilt(70, 124, .9, '#C9A27A', '#7A5A3A')}${stilt(262, 122, .8, '#B98A5A', '#6B4A30')}
  ${rowboat(160, 172, 1.4, '#5B3A26', 3)}<g transform="translate(160 160)">${pauli(-24, 8, .45, false)}</g>
  ${birds(3, 11, 30, '#3a4a3a')}<g class="a-fly" style="--d:9s"><path d="M0 108 q3 -2 6 0 q3 -2 6 0" stroke="#3a6a9a" stroke-width="1.4" fill="none"/></g>`,
laternen: () => `<defs><radialGradient id="lg"><stop offset="0" stop-color="#FFE7A3"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient></defs>
  ${sky(['#1A2450', '#2A3466'])}${stars(30, 3, 60)}${moon(270, 30, 10, '#FFF3D0')}
  <path d="M0 140 H320 V200 H0z" fill="#1B5A5E"/>${[150, 162, 176].map(y => `<g class="a-shim"><path d="M0 ${y} q80 -4 160 0 t160 0" stroke="#3A8A86" stroke-width="1" fill="none" opacity=".6"/></g>`).join('')}
  ${mirror(`<path d="M18 140 q-4 -50 10 -86" stroke="#2F3A2A" stroke-width="3" fill="none"/>${[[-16, -4], [-8, -14], [8, -14], [16, -4]].map(([a, b]) => `<g class="a-sway" style="transform-origin:28px 54px;--d:5s"><path d="M28 54 q${a} ${b} ${a * 1.9} ${b + 14}" stroke="#2F4A36" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}`)}
  ${[[90, 40, '#E3A93B'], [160, 30, '#D88A9A'], [230, 40, '#E3A93B'], [125, 70, '#8FC1BE'], [195, 70, '#8FC1BE'], [160, 92, '#E3A93B']].map(([x, y, c]) => lantern(x, y, c)).join('')}
  ${range(14).map(i => `<circle cx="${10 + i * 23}" cy="${132 + (i % 2) * 3}" r="1.4" fill="#FFE7A3" class="a-tw" ${dl(i * .4)}/>`).join('')}
  <path d="M118 158 q42 12 84 0 l-6 8 q-36 8 -72 0z" fill="#5B3A26"/><path d="M150 158 q10 -18 20 0" fill="#C9A45C"/>
  <rect y="172" width="320" height="28" fill="#3A3448"/><path d="M0 172 H320" stroke="#E3A93B" stroke-width="1.5"/>${range(8).map(i => person(20 + i * 40 + (i % 2) * 8, 196, .7, ['#E7A1A8', '#F4E9D2', '#7FB5AC', '#E3A93B'][i % 4], '#5a3a20')).join('')}<g transform="translate(60 194)">${pauli(0, 0, .6)}<path d="M5 -24 l6 -6" stroke="#E8C987" stroke-width="2"/><rect x="9" y="-38" width="4" height="8" rx="2" fill="#F6C9D8"/><rect x="10" y="-30" width="1" height="5" fill="#C9A27A"/></g>`,

/* --- VIII Sri Lanka / Vietnam --- */
regen: () => `${sky(['#8A96A0', '#B4BCC0'])}${sea(116, '#6A8A94', '#8AA4AA', '#DDE6E8', 5, .5)}<path d="M0 150 q160 -12 320 0 V200 H0z" fill="#C9B89A"/>
  ${palm(40, 160, 64, 10, '#3E5E4A')}${palm(284, 158, 70, -12, '#3E5E4A')}
  <g transform="translate(160 160)"><rect x="-36" y="-30" width="72" height="30" fill="#E7D2B0"/><path d="M-44 -30 h88 l-8 -12 h-72z" fill="#7FB5AC"/><rect x="-28" y="-22" width="16" height="14" fill="#FBE7A1" class="a-blink"/><rect x="8" y="-22" width="20" height="22" fill="#5B3A26"/></g>
  <g transform="translate(118 168)"><rect x="-8" y="-6" width="16" height="6" fill="#8B5A3C"/><rect x="-5" y="-12" width="6" height="6" fill="#F4E9D2"/>${steam(-2, -16)}</g>${pauli(100, 190, .75, false)}
  ${rain(120, '#EEF2F4', .5, 12)}`,
ella: () => `${sky(['#BFE0E6', '#E9F2E2'])}${clouds([[60, 40, 1.4], [240, 30, 1.2]], '#fff', 50)}${peaks([[60, 70, 70], [200, 86, 80], [300, 60, 50]], 120, '#7E9A8A', null, '#6E8A7A')}
  ${range(7).map(i => `<path d="M-10 ${110 + i * 12} q80 -10 170 0 q90 10 170 0 V200 H-10z" fill="${['#8FB07A', '#7FA66E', '#9ABA84', '#7AA06A', '#8AB076', '#6E9660', '#7FA66E'][i]}"/>${range(16).map(j => `<circle cx="${j * 21 + (i % 2) * 10}" cy="${f(108 + i * 12 - Math.sin(j / 2.4) * 3)}" r="3.6" fill="#5E8A50" opacity=".5"/>`).join('')}`).join('')}
  <path d="M0 150 C100 136 220 136 320 150" stroke="#6B5A4A" stroke-width="3" fill="none"/>
  <g class="a-trainby">${train(-200, 150, 1, '#2E5A9E', '#C9443A', 5)}</g>
  `,
pferde: () => `${sky(['#BFE0EA', '#F4EBD2'])}${peaks([[60, 60, 70], [170, 80, 80], [290, 64, 60]], 110, '#8FB08A', null, '#7FA07A')}
  <rect y="108" width="320" height="22" fill="#6E8A60"/>${range(30).map(i => `<g>${person(6 + i * 10.6, 126, .42, ['#3E5A7A', '#C9443A', '#E3A93B', '#2F5D62', '#D88A9A'][i % 5], '#5a3a20')}${i % 4 === 0 ? `<path d="M${6 + i * 10.6 - 7} 114 q7 -8 14 0z" fill="${['#E7A1A8', '#7FB5AC', '#E3A93B'][i % 3]}"/>` : ''}</g>`).join('')}
  <rect y="130" width="320" height="70" fill="#C9A27A"/><path d="M0 140 H320 M0 192 H320" stroke="#F4E9D2" stroke-width="2"/>
  <g class="a-race" style="--d:8s;animation-delay:-1s">${pony(0, 186, 1, '#8B5A3C', '#4E7FB8')}</g><g class="a-race" style="--d:9s;animation-delay:-3.5s">${pony(0, 170, .95, '#6B4A30', '#C9443A')}</g><g class="a-race" style="--d:10s;animation-delay:-5s">${pony(0, 156, .9, '#3E2A1E', '#E3A93B')}</g>
  ${person(290, 160, .7, '#4E7FB8', '#7a5a40')}`,
sapa: () => `${sky(['#CFE8E0', '#F0F4E2'])}${clouds([[50, 60, 1.6], [250, 50, 1.8]], '#fff', 60, .85)}
  ${range(9).map(i => `<path d="M-10 ${80 + i * 14} q60 ${-14 + (i % 2) * 8} 120 -4 q100 ${12 - (i % 2) * 6} 220 6 V200 H-10z" fill="${['#9CCB7E', '#8EC172', '#A7D287', '#7FB566', '#94C778', '#86BB6C', '#9CCB7E', '#78AE60', '#8EC172'][i]}"/><path d="M-10 ${80 + i * 14} q60 ${-14 + (i % 2) * 8} 120 -4 q100 ${12 - (i % 2) * 6} 220 6" stroke="#D8EDB8" stroke-width="1" fill="none"/>`).join('')}
  <path d="M206 150 q-4 -40 8 -70 q14 -26 36 -24 q24 0 34 28 q10 32 4 66z" fill="#6E8A72"/><path d="M214 96 q10 -14 24 -16 M262 84 q12 8 16 24" stroke="#5A7660" stroke-width="3" fill="none"/>
  <g transform="translate(234 66)"><path d="M-2 0 h24 q2 40 4 82 h-32 q2 -42 4 -82z" fill="#E4F3F5"/>${[2, 9, 16].map(dx => `<path d="M${dx} 2 q-1 40 0 78" stroke="#FFFFFF" stroke-width="1.4" fill="none" class="a-fall" ${dl(dx / 10)}/>`).join('')}</g>
  <ellipse cx="242" cy="150" rx="30" ry="6" fill="#BFE3E6"/><g class="a-splash"><circle cx="242" cy="148" r="8" fill="none" stroke="#fff" stroke-width="1.2"/></g>
  ${stilt(70, 128, 1, '#9A6B44', '#5B3A26')}${stilt(110, 140, .8, '#A9784E', '#6B4A30')}
  <path d="M-10 182 q140 -24 340 -16" stroke="#D8C9A4" stroke-width="10" fill="none" stroke-linecap="round"/><g class="a-ride2">${scooter(0, 0, .8, '#7FB5AC')}</g>`,
karst: () => `${sky(['#DCE8DC', '#EEF2E6'])}${sun(160, 64, 24, '#F8F1DE', .2)}${birds(4, 12, 40, '#4a5a5a')}
  ${mirror(`<path d="M0 150 V96 q4 -26 18 -26 q14 0 16 30 V150z" fill="#8FB59A"/><path d="M40 150 V70 q2 -30 22 -34 q20 4 22 34 V150z" fill="#6E9B80"/><path d="M96 150 V106 q6 -16 16 -14 q10 2 12 16 V150z" fill="#A8C7AE"/>`)}
  <path d="M140 150 V88 q4 -24 20 -26 q16 2 20 26 V150z" fill="#5C8A70"/>
  ${sea(148, '#9FC7C4', '#BCDAD4', '#E9F2EE', 4, .8)}<g opacity=".25" transform="translate(0 298) scale(1 -1)"><path d="M140 150 V88 q4 -24 20 -26 q16 2 20 26 V150z" fill="#5C8A70"/></g>
  ${kayak(160, 172, 1.3, '#E3A93B')}${longtail(64, 160, .6, '#E7A1A8')}`,

/* --- IX Vietnam / Kambodscha / Thailand --- */
paihostel: () => `${sky(['#F4C89A', '#F7E2C0', '#E9E6D0'])}${sun(240, 70, 16, '#FBEBC4')}${hills(110, 20, 40, '#9AB68A')}${hills(128, 14, 50, '#7FA070', 30)}
  <rect y="140" width="320" height="60" fill="#C9A27A"/><g transform="translate(160 140)"><rect x="-120" y="-90" width="240" height="6" fill="#6B4A30"/><path d="M-110 -84 v84 M110 -84 v84" stroke="#6B4A30" stroke-width="6"/>
  <path d="M-96 -84 q36 40 72 0" stroke="#E7A1A8" stroke-width="6" fill="none" class="a-swing" style="transform-origin:-60px -84px"/>
  <rect x="10" y="-18" width="70" height="4" fill="#8B5A3C"/><path d="M14 -14 v14 M76 -14 v14" stroke="#8B5A3C" stroke-width="3"/><rect x="30" y="-24" width="22" height="6" fill="#F7F4EC" transform="rotate(-6 41 -21)"/><path d="M48 -24 l10 -6" stroke="#2C3B8E" stroke-width="1.2"/>
  ${steam(66, -24)}<rect x="62" y="-24" width="8" height="6" fill="#F4E9D2"/></g>
  <g transform="translate(200 140)">${pauli(0, 0, .9, false)}</g>${range(6).map(i => `<g class="a-fly" style="--d:${10 + i * 2}s;animation-delay:-${i * 3}s"><circle cx="0" cy="${60 + i * 8}" r="1.4" fill="#F4E9D2"/></g>`).join('')}`,
hoian: () => `${sky(['#1E2A4A', '#3A3A66'])}${stars(20, 13, 50)}
  ${range(7).map(i => { const x = i * 48 - 8; return `<g><rect x="${x}" y="70" width="46" height="60" fill="${['#E3B23B', '#D9A23A', '#E8C27A', '#C99A3A'][i % 4]}"/><path d="M${x - 4} 70 l27 -16 l27 16z" fill="#8B3A2E"/><rect x="${x + 8}" y="96" width="12" height="16" fill="#FBD98C" class="a-blink" ${dl(i)}/><rect x="${x + 26}" y="84" width="12" height="10" fill="#5B3A26"/></g>`; }).join('')}
  ${range(14).map(i => lampion(14 + i * 22, 60 + (i % 3) * 6, ['#E05A4A', '#E3A93B', '#E7A1A8', '#7FB5AC', '#C9443A'][i % 5], .8)).join('')}
  ${sea(132, '#1A2A4A', '#2A3A5E', '#FBD98C', 6, .5)}<rect y="128" width="320" height="9" fill="#8A7A66"/><path d="M0 137 H320" stroke="#5E5244" stroke-width="1"/>
  ${range(8).map(i => `<g class="a-drift" style="--d:${30 + i * 3}s;animation-delay:-${i * 4}s"><g transform="translate(${20 + i * 38} ${150 + (i % 3) * 14})"><path d="M-6 0 h12 l-3 4 h-6z" fill="#E7A1A8"/><circle cx="0" cy="-3" r="2" fill="#FFE7A3" class="a-candle"/></g></g>`).join('')}
  ${pauli(160, 134, .6)}`,
dschungel: () => `${sky(['#6E8A7A', '#8AA08A'])}${range(10).map(i => `<path d="M${i * 36 - 10} 200 q-6 -90 4 -200" stroke="#3E4A3A" stroke-width="${6 + (i % 3) * 3}" fill="none"/>`).join('')}
  ${range(22).map(i => { const r = rng(i + 3), x = r() * 320, y = r() * 140; return `<g class="a-sway" style="transform-origin:${f(x)}px ${f(y)}px;--d:${4 + r() * 3}s"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(16 + r() * 18)}" ry="${f(8 + r() * 8)}" fill="${['#2E5A3E', '#3E6A46', '#4A7A50', '#2A4A36'][i % 4]}"/></g>`; }).join('')}
  ${sea(150, '#6A7A5A', '#8A9A70', '#C8D4B8', 4, .5)}<g class="a-wade">${pauli(140, 170, .8)}${person(176, 170, 1.3, '#4E6B8A', '#7a5a40')}</g>
  <rect x="120" y="164" width="80" height="10" fill="#6A7A5A" opacity=".8"/>${rain(110, '#E0EAE0', .45, 21)}`,
otres: () => `${sky(['#7A8A96', '#9AA6AE'])}${clouds([[60, 40, 2], [240, 34, 2.2]], '#C8CED2', 40, .8)}
  <g class="a-waves">${sea(110, '#4A6A78', '#6A8A94', '#F4F7F8', 6, .8)}</g>${range(5).map(i => `<path d="M${i * 70 - 10} ${132 + (i % 2) * 10} q20 -10 40 0" stroke="#fff" stroke-width="2" fill="none" class="a-crest" ${dl(i * .6)}/>`).join('')}
  <path d="M0 160 q160 -14 320 0 V200 H0z" fill="#D9C8A4"/>${palm(30, 168, 70, 14, '#3E5E4A')}${palm(290, 166, 64, 16, '#3E5E4A')}
  <g transform="translate(160 184)">${pauli(0, 0, .8)}<path d="M-10 -40 q10 -14 20 0" fill="#E7A1A8"/><path d="M0 -40 v14" stroke="#5B3A26"/></g>${rain(70, '#EEF2F4', .4, 17)}`,
plankton: () => `${sky(['#0E1528', '#15203A', '#1C2A48'])}${stars(70, 11, 100)}${moon(160, 40, 10)}
  <g fill="#0B1222"><path d="M0 116 h320 v6 h-320z"/>${mirror(palm(30, 118, 40, 8, '#0B1222', '#0B1222') + palm(60, 118, 30, 4, '#0B1222', '#0B1222'))}</g>
  <path d="M0 120 H320 V200 H0z" fill="#0C2A3A"/>
  ${(() => { const r = rng(5); let o = ''; for (let i = 0; i < 110; i++) { const x = r() * 320, y = 124 + r() * 76; o += `<circle cx="${f(x)}" cy="${f(y)}" r="${(r() * 1.6 + .4).toFixed(2)}" fill="#7FF6E8" class="a-tw" style="animation-duration:${(1.5 + r() * 3).toFixed(1)}s;animation-delay:-${(r() * 4).toFixed(1)}s"/>`; } return o; })()}
  <ellipse cx="160" cy="182" rx="40" ry="8" fill="#7FF6E8" opacity=".25" class="a-glow"/>${range(14).map(i => `<circle cx="${140 + (i * 7) % 40}" cy="${178 + (i % 3) * 3}" r="1.4" fill="#C8FFF8" class="a-spark" ${dl(i * .2)}/>`).join('')}${pauli(160, 186, .8)}`,
angkor: () => `${sky(['#F4D9A8', '#F7E9CF'])}${sun(70, 60, 14, '#FBEBC4')}${birds(4, 15, 30, '#6a5a4a')}
  ${angkorT(160, 150, 1.4)}<path d="M100 150 q-20 -40 0 -80 q20 -30 10 -60" stroke="#7A6A4A" stroke-width="6" fill="none"/><path d="M100 70 q-30 10 -40 40 M100 90 q-20 20 -30 60" stroke="#7A6A4A" stroke-width="3" fill="none"/>
  ${range(8).map(i => `<g class="a-sway" style="transform-origin:100px 20px;--d:6s"><circle cx="${80 + (i * 17) % 60}" cy="${10 + (i * 13) % 30}" r="${12 + i % 3 * 4}" fill="${['#4E7A50', '#5E8A5A', '#3E6A46'][i % 3]}"/></g>`).join('')}
  <rect y="150" width="320" height="50" fill="#9AB07A"/>${sea(166, '#7FA6A0', '#9CC0B8', '#E9F2EE', 3, .6)}
  <g class="a-ride3">${scooter(0, 0, .8, '#E7A1A8')}</g>`,
heim: () => `${sky(['#E9A27A', '#F4C9A0', '#F7E2C4'])}${sun(240, 120, 16, '#FBD98C', .2)}${clouds([[50, 60, 1.4], [250, 50, 1.2]], '#FBF2E4', 60, .9)}
  <g fill="#3A3A52"><path d="M0 200 V150 h20 v-14 h16 v14 h14 v-22 h18 v22 h12 v-10 h22 v10 h10 V200z"/><path d="M196 200 V146 h18 v-12 h20 v12 h16 v-18 h14 v18 h20 v-8 h16 v8 h20 V200z"/>
  <rect x="156" y="70" width="5" height="130"/><circle cx="158.5" cy="84" r="9"/><rect x="157.5" y="52" width="2" height="22"/><path d="M110 200 V160 h12 v-6 h10 v6 h50 v-10 h14 v10 h10 V200z"/></g>
  ${range(10).map(i => `<rect x="${8 + i * 31}" y="${170 + (i % 3) * 6}" width="4" height="5" fill="#FBD98C" class="a-blink" ${dl(i * .7)}/>`).join('')}
  <g class="a-land"><g transform="translate(40 40) rotate(8)"><path d="M0 0 h40 q8 0 8 4 q0 4 -8 4 h-40 l-6 -8z" fill="#F4F2EE"/><path d="M14 4 l-6 14 h6 l12 -14z M14 4 l-4 -10 h5 l10 10z" fill="#DDE3E8"/><path d="M-4 0 l-4 -8 h5 l6 8z" fill="#B9443A"/>${range(5).map(i => `<circle cx="${18 + i * 4}" cy="3" r="1" fill="#5B8FC6"/>`).join('')}</g></g>
  <text x="160" y="34" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-style="italic" font-size="14" fill="#1F7A45" class="a-ink">Hab dich lieb!</text>`,
};
export const SCENES = Object.keys(SC);
const fixGlow = h => h.replace(/<(circle|ellipse|rect)([^>]*?) class="(a-glow|a-tw)"([^>]*?)\/>/g, (m, t, a, c, b) => /opacity=/.test(a + b) ? `<g class="${c}"${(b.match(/ style="[^"]*"/) || [''])[0]}><${t}${a}${b.replace(/ style="[^"]*"/, '')}/></g>` : m);
export function scene(k, cls = '') {
  return `<svg viewBox="0 0 320 200" class="scene ${cls}" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${fixGlow((SC[k] || SC.leer)())}</svg>`;
}

/* ---------- Animationen ---------- */
export const SCENE_CSS = `
.scene *{transform-box:view-box}
.a-candle,.a-flap,.a-row,.a-splash,.a-pat,.a-bow,.a-gallop{transform-box:fill-box!important}
.a-tw{animation:a-tw 3s ease-in-out infinite}
@keyframes a-tw{50%{opacity:.12}}
.a-glow{animation:a-glow 2.6s ease-in-out infinite alternate}
@keyframes a-glow{from{opacity:.55}to{opacity:1}}
.a-drift{animation:a-drift var(--d,40s) ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-drift{from{transform:translateX(-26px)}to{transform:translateX(26px)}}
.a-fly{animation:a-fly var(--d,16s) linear infinite;transform-box:view-box}
@keyframes a-fly{from{transform:translateX(-30px)}to{transform:translateX(350px)}}
.a-flap{animation:a-flap .5s ease-in-out infinite alternate;transform-origin:50% 50%}
@keyframes a-flap{to{transform:scaleY(-.6)}}
.a-sway{animation:a-sway var(--d,4s) ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
.a-swayt{animation:a-sway var(--d,3s) ease-in-out infinite alternate;transform-box:view-box}
.a-flag{animation:a-flag 1.4s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-flag{from{transform:skewX(-8deg)}to{transform:skewX(10deg)}}
.a-shim{animation:a-shim 5s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-shim{to{transform:translateX(-14px)}}
.a-bob{animation:a-bob 2.6s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-bob{from{transform:translateY(-1.2px) rotate(-.6deg)}to{transform:translateY(1.4px) rotate(.6deg)}}
.a-float{animation:a-float 5s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-float{from{transform:translateY(-3px) rotate(-1deg)}to{transform:translateY(3px) rotate(1deg)}}
.a-rain{animation:a-rain .55s linear infinite;transform-box:view-box}
@keyframes a-rain{from{transform:translate(0,-40px)}to{transform:translate(-13px,0)}}
.a-flash{opacity:0;animation:a-flash 5.5s linear infinite}
@keyframes a-flash{0%,86%,100%{opacity:0}87%{opacity:1}89%{opacity:.1}91%{opacity:.9}94%{opacity:0}}
.a-skyflash{opacity:0;animation:a-skyflash 5.5s linear infinite}
@keyframes a-skyflash{0%,86%,100%{opacity:0}87%{opacity:.35}89%{opacity:0}91%{opacity:.25}94%{opacity:0}}
.a-steam{animation:a-steam 3s ease-out infinite;transform-box:view-box}
@keyframes a-steam{from{transform:translateY(0) scale(.6);opacity:.55}to{transform:translateY(-22px) scale(1.6);opacity:0}}
.a-blink{animation:a-blink 7s steps(1) infinite}
@keyframes a-blink{0%,70%{opacity:1}71%,84%{opacity:.35}85%{opacity:1}}
.a-candle{animation:a-candle .35s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes a-candle{from{transform:scale(.9,1.05)}to{transform:scale(1.08,.92)}}
.a-fire{animation:a-fire 1.2s ease-in-out infinite alternate}
@keyframes a-fire{from{fill:#FBD98C}to{fill:#F6B868}}
.a-rise{animation:a-rise 12s ease-out infinite alternate;transform-box:view-box;animation-delay:-4s}
@keyframes a-rise{from{transform:translateY(30px)}to{transform:translateY(-34px)}}
.a-swim{animation:a-swim 12s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-swim{0%{transform:translate(-70px,12px) rotate(4deg)}50%{transform:translate(0,-6px) rotate(-3deg)}100%{transform:translate(70px,8px) rotate(3deg)}}
.a-fin{animation:a-fin 1.6s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-fin{from{transform:rotate(-14deg)}to{transform:rotate(12deg)}}
.a-fish{animation:a-fish 9s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-fish{from{transform:translate(0,0)}to{transform:translate(190px,30px)}}
.a-bubble{animation:a-bubble 6s linear infinite;transform-box:view-box}
@keyframes a-bubble{from{transform:translateY(0);opacity:.9}to{transform:translateY(-140px);opacity:0}}
.a-ray{animation:a-ray 8s ease-in-out infinite alternate}
@keyframes a-ray{to{opacity:.25}}
.a-ride{animation:a-ride 9s linear infinite;animation-delay:-3.5s;transform-box:view-box;offset-path:path('M-30 196 C70 176 130 164 170 154 S270 136 350 140');offset-rotate:0deg}
@keyframes a-ride{from{offset-distance:0%}to{offset-distance:100%}}
.a-ride2{animation:a-ride2 11s linear infinite;animation-delay:-4s;transform-box:view-box}
@keyframes a-ride2{from{transform:translate(-40px,180px)}to{transform:translate(360px,170px)}}
.a-ride3{animation:a-ride2b 10s linear infinite;animation-delay:-3.5s;transform-box:view-box}
@keyframes a-ride2b{from{transform:translate(360px,160px) scaleX(-1)}to{transform:translate(-40px,160px) scaleX(-1)}}
.a-walk{animation:a-walk 16s linear infinite;transform-box:view-box}
@keyframes a-walk{0%{transform:translate(40px,148px)}50%{transform:translate(160px,138px)}100%{transform:translate(280px,148px)}}
.a-fall{stroke-dasharray:6 4;animation:a-fall .5s linear infinite}
@keyframes a-fall{to{stroke-dashoffset:-10}}
.a-hop{animation:a-hop .9s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-hop{to{transform:translateY(-3px)}}
.a-flashcam{opacity:0;animation:a-flashcam 3.4s linear infinite}
@keyframes a-flashcam{0%,90%,100%{opacity:0}92%{opacity:1}96%{opacity:0}}
.a-talk{animation:a-glow 1.6s ease-in-out infinite alternate}
.a-spin{animation:a-spin 1.2s linear infinite}
.a-fan{animation:a-fan .5s linear infinite;transform-box:view-box}
@keyframes a-fan{0%{transform:scaleX(1)}25%{transform:scaleX(.15)}50%{transform:scaleX(-1)}75%{transform:scaleX(-.15)}100%{transform:scaleX(1)}}
@keyframes a-spin{to{transform:rotate(360deg)}}
.a-sail{animation:a-sail 20s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-sail{to{transform:translateX(-120px)}}
.a-swing{animation:a-swing 3s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-swing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.a-splash{animation:a-splash 2.4s ease-out infinite;transform-origin:50% 50%}
@keyframes a-splash{from{transform:scale(.2);opacity:1}to{transform:scale(2.4);opacity:0}}
.a-snow{animation:a-snow 8s linear infinite;transform-box:view-box}
@keyframes a-snow{from{transform:translate(0,-210px)}to{transform:translate(-20px,0)}}
.a-caravan{animation:a-caravan 26s linear infinite;animation-delay:-11s;transform-box:view-box}
@keyframes a-caravan{from{transform:translateX(-140px)}to{transform:translateX(320px)}}
.a-sand{animation:a-shim 2.2s ease-in-out infinite alternate;transform-box:view-box}
.a-pat{animation:a-pat .8s ease-in-out infinite alternate}
@keyframes a-pat{to{transform:scale(1.12,.9)}}
.a-depart{animation:a-depart 9s ease-in infinite;transform-box:view-box}
@keyframes a-depart{0%,30%{transform:translateX(0)}100%{transform:translateX(330px)}}
.a-wave{animation:a-wave .5s ease-in-out infinite alternate}
@keyframes a-wave{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}
.a-kiss{animation:a-kiss 2.4s ease-out infinite;transform-box:view-box}
@keyframes a-kiss{from{transform:translate(0,0) scale(.5);opacity:1}to{transform:translate(60px,-60px) scale(1.4);opacity:0}}
.a-yoga{animation:a-yoga 4s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-yoga{to{transform:translate(120px,186px) rotate(0)}}
.a-bow{animation:a-bow 2.2s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-bow{to{transform:translateY(4px) scaleY(.85)}}
.a-ember{animation:a-ember 1s ease-in-out infinite alternate}
@keyframes a-ember{from{fill:#C9401A}to{fill:#F2782A}}
.a-spark{animation:a-spark 1.8s ease-out infinite;transform-box:view-box}
@keyframes a-spark{from{transform:translateY(0);opacity:1}to{transform:translateY(-30px);opacity:0}}
.a-dance{animation:a-dance .7s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-dance{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-3px) rotate(3deg)}}
.a-trainby{animation:a-trainby 14s linear infinite;transform-box:view-box}
@keyframes a-trainby{from{transform:translateX(0)}to{transform:translateX(520px)}}
.a-trainpos{opacity:0}
.a-race{animation:a-race var(--d,8s) linear infinite;transform-box:view-box}
@keyframes a-race{0%{transform:translateX(-40px)}40%{transform:translateX(150px)}48%{transform:translateX(140px)}100%{transform:translateX(360px)}}
.a-raceback{animation:a-raceback var(--d,8s) linear infinite;transform-box:view-box}
@keyframes a-raceback{from{transform:translateX(360px)}to{transform:translateX(-40px)}}
.a-gallop{animation:a-gallop .35s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-gallop{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-2px) rotate(2deg)}}
.a-wag{animation:a-wave .3s ease-in-out infinite alternate}
.a-wade{animation:a-bob 1.4s ease-in-out infinite alternate;transform-box:view-box}
.a-waves{animation:a-bob 1.8s ease-in-out infinite alternate;transform-box:view-box}
.a-crest{animation:a-crest 2.6s ease-in-out infinite;transform-box:view-box}
@keyframes a-crest{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(-30px,14px);opacity:0}}
.a-plane{animation:a-plane 18s linear infinite;transform-box:view-box}
@keyframes a-plane{from{transform:translateX(-80px)}to{transform:translateX(360px)}}
.a-ink{stroke:#1F7A45;stroke-width:.3;animation:a-glow 3s ease-in-out infinite alternate}
.a-arrive{animation:a-arrive 10s ease-out infinite;transform-box:view-box}
@keyframes a-arrive{0%{transform:translateX(-380px)}45%,100%{transform:translateX(0)}}
.a-hair{animation:a-hair 3s ease-in-out infinite alternate;transform-box:view-box;transform-origin:50% 0}
@keyframes a-hair{from{transform:skewX(-2deg)}to{transform:skewX(3deg)}}
.a-row{animation:a-wave 1.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 50%}
.a-run{display:none}
.a-kick{animation:a-kick .5s ease-in-out infinite alternate;transform-box:view-box}
@keyframes a-kick{from{transform:scaleY(.8)}to{transform:scaleY(1.1)}}
.a-land{animation:a-landing 12s ease-in-out infinite;transform-box:view-box}
@keyframes a-landing{0%{transform:translate(-80px,-20px)}70%,100%{transform:translate(150px,50px)}}
.paused *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.scene *{animation:none!important}}
`;
