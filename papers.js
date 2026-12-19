/* Pauli-Express · nachempfundene Briefpapiere, Umschläge, Paulis Zeichnung */
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ELEFANT = `<path d="M8 40 q-2 -18 14 -24 q10 -4 20 0 q8 -6 16 0 q6 6 4 14 q-1 6 -5 8 v14 h-6 v-10 h-4 v10 h-6 v-10 h-14 v10 h-6 v-10 q-6 -2 -6 -10 z M58 30 q8 4 6 16 q-1 6 2 8 q-4 2 -6 -3 q-2 -6 -4 -12z"/><path d="M4 26 q2 -8 10 -6" fill="none" stroke-width="2"/>`;
export function embossSvg() {
  const e = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${ELEFANT}</g>`;
  return `<svg class="emb" viewBox="0 0 300 420" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="em" x="-5%" y="-5%" width="110%" height="110%">
    <feDropShadow dx="-.8" dy="-.8" stdDeviation=".3" flood-color="#fff" flood-opacity="1"/><feDropShadow dx=".9" dy="1.1" stdDeviation=".45" flood-color="#5a4a30" flood-opacity=".22"/></filter></defs>
    <g filter="url(#em)" fill="#FDFBF4" stroke="#FDFBF4">
      <rect x="8" y="8" width="284" height="404" fill="none" stroke-width="3"/><rect x="14" y="14" width="272" height="392" fill="none" stroke-width="1"/>
      ${Array.from({ length: 34 }, (_, i) => `<circle cx="${20 + i * 7.8}" cy="22" r="1.6"/><circle cx="${20 + i * 7.8}" cy="398" r="1.6"/>`).join('')}
      ${e(40, 150, 1.1, 1)}${e(260, 150, 1.1, -1)}
      <path d="M150 70 l-34 40 h68z M126 110 h48 v50 h-48z M142 160 v-24 q8 -10 16 0 v24z M150 52 l4 18 h-8z"/>
      <path d="M118 300 q32 -30 64 0 q-32 18 -64 0z M150 270 q-14 16 0 34 q14 -18 0 -34z"/>
      <path d="M90 360 h120 l-10 14 h-100z M128 340 q22 -10 44 0 l-6 20 h-32z M146 322 l4 -12 l4 12z"/>
      <path d="M44 360 q10 -10 20 0 q-10 6 -20 0z M236 360 q10 -10 20 0 q-10 6 -20 0z"/>
    </g></svg>`;
}
export function ornSvg() {
  return `<svg class="orn" viewBox="0 0 200 280" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#E0893F" stroke-width="1.2">
    ${[[40, 236], [160, 236]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22"/><circle cx="${x}" cy="${y}" r="14"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${x + Math.cos(a) * 14} ${y + Math.sin(a) * 14} L${x + Math.cos(a) * 22} ${y + Math.sin(a) * 22}"/>`; }).join('')}`).join('')}
    ${Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<path d="M${20 + c * 40} ${20 + r * 34} q10 -12 20 0 q-10 12 -20 0z"/>`).join('')).join('')}
    <path d="M10 270 ${Array.from({ length: 18 }, (_, i) => `q5 -6 10 0`).join(' ')}"/></g></svg>`;
}
export function cardFront(kind) {
  const P = { 'karte-gayatri': ['#2F6FB5', '#F6D24A', '#E76FA0', '#F3A6C4', 'Gayatri'], 'karte-durga': ['#5BA7D9', '#F39A2B', '#C9382E', '#F6C04E', 'Durga'], 'karte-tiger': ['#6B1E3A', '#F1D9A6', '#C4283A', '#F7F1E6', 'Durga, weißer Tiger'] }[kind];
  const [bg, halo, lotus, lotus2, name] = P;
  const rays = Array.from({ length: 36 }, (_, i) => { const a = i * Math.PI / 18; return `<path d="M150 150 L${150 + Math.cos(a) * 260} ${150 + Math.sin(a) * 260} L${150 + Math.cos(a + .06) * 260} ${150 + Math.sin(a + .06) * 260}z" fill="#fff" opacity="${i % 2 ? .08 : .16}"/>`; }).join('');
  const stripes = kind !== 'karte-gayatri' ? Array.from({ length: 9 }, (_, i) => `<path d="M${20 + i * 32} 250 q8 -20 0 -40" stroke="${kind === 'karte-tiger' ? '#1d1018' : '#3a2410'}" stroke-width="5" fill="none" opacity=".5"/>`).join('') : '';
  const glitter = (() => { let s = 13, o = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 70; i++) o += `<circle cx="${(r() * 300).toFixed(1)}" cy="${(r() * 400).toFixed(1)}" r="${(r() * 1.4 + .3).toFixed(2)}" fill="#FFF7D6" opacity="${(r() * .8 + .2).toFixed(2)}"/>`; return o; })();
  return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="300" height="400" fill="${bg}"/>${rays}
    <rect x="0" y="210" width="300" height="70" fill="${kind === 'karte-tiger' ? '#F1E4C8' : '#E8A33C'}" opacity=".85"/>${stripes}
    <circle cx="150" cy="150" r="78" fill="${halo}" opacity=".9"/><circle cx="150" cy="150" r="62" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 6"/>
    ${kind === 'karte-gayatri' ? [0, 1, 2, 3, 4].map(i => `<circle cx="${110 + i * 20}" cy="${i % 4 === 0 ? 150 : i === 2 ? 128 : 140}" r="13" fill="#F2C9A0" stroke="#C78A3A" stroke-width="2"/>`).join('') : `<circle cx="150" cy="140" r="22" fill="#F2C9A0" stroke="#C78A3A" stroke-width="2"/>`}
    ${Array.from({ length: 8 }, (_, i) => { const a = Math.PI + i * Math.PI / 7; return `<path d="M150 190 q${Math.cos(a) * 30} ${Math.sin(a) * 10 - 10} ${Math.cos(a) * 70} ${Math.sin(a) * 20 - 20}" stroke="#F2C9A0" stroke-width="6" stroke-linecap="round" fill="none"/>`; }).join('')}
    <path d="M150 300 q-30 -40 -70 -20 q20 30 70 38 q50 -8 70 -38 q-40 -20 -70 20z" fill="${lotus}"/><path d="M150 300 q-12 -50 0 -70 q12 20 0 70z" fill="${lotus2}"/>
    <path d="M60 318 q-20 -30 -50 -16 q16 26 50 22z M240 318 q20 -30 50 -16 q-16 26 -50 22z" fill="${lotus}" opacity=".85"/>
    <rect x="0" y="330" width="300" height="70" fill="#1A1A2E" opacity=".85"/>
    <path d="M30 352 h240 M50 368 h200" stroke="#F6D24A" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>
    <rect x="6" y="6" width="288" height="388" fill="none" stroke="#F6D24A" stroke-width="3"/>
    ${glitter}</svg>`;
}
export function gluecksFront() {
  return `<svg viewBox="0 0 300 420" aria-hidden="true" style="display:block;width:100%">
    <rect width="300" height="420" fill="#F1E5CA"/>
    <rect x="18" y="18" width="264" height="384" fill="none" stroke="#C8342C" stroke-width="22"/>
    <rect x="40" y="40" width="220" height="340" fill="#F6E9C9"/>
    <defs><linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D27A"/><stop offset=".45" stop-color="#C9A24A"/><stop offset=".55" stop-color="#E9E3D2"/><stop offset="1" stop-color="#B7922F"/></linearGradient></defs>
    <rect x="70" y="100" width="160" height="200" fill="url(#gf)"/>
    <g fill="#C8342C" font-family="'Noto Serif CJK SC','Songti SC',serif" text-anchor="middle">
      <text x="150" y="82" font-size="22" letter-spacing="6">生意興隆</text>
      <text x="150" y="215" font-size="76">萬</text>
      <text x="56" y="140" font-size="18" writing-mode="tb">時招萬里財</text>
      <text x="244" y="140" font-size="18" writing-mode="tb">日進千多寶</text>
      <text x="150" y="350" font-size="22" letter-spacing="6">興隆金</text>
    </g>
    <path d="M120 248 h60 l-8 22 h-44z" fill="#C8342C"/><ellipse cx="150" cy="246" rx="34" ry="8" fill="#C8342C"/>
    ${[[54, 56], [246, 56], [54, 364], [246, 364]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#E3B84F" stroke="#C8342C" stroke-width="2"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#C8342C"/>`).join('')}
  </svg>`;
}
const postmark = (x, y, top, mid, bot) => `<g transform="translate(${x} ${y}) rotate(-14) scale(1.35)" fill="none" stroke="#3E63A8" stroke-width="2" opacity=".85">
  <circle r="34"/><circle r="26" stroke-width="1"/><defs><path id="pm${x}" d="M-29 0 a29 29 0 0 1 58 0"/><path id="pb${x}" d="M-30 4 a30 30 0 0 0 60 0"/></defs>
  <text font-family="'Playfair Display SC',serif" font-size="${top.length > 12 ? 6 : 8}" letter-spacing="1" fill="#3E63A8" stroke="none"><textPath href="#pm${x}" startOffset="50%" text-anchor="middle">${top}</textPath></text>
  <text font-family="'Playfair Display SC',serif" font-size="7" letter-spacing="1.2" fill="#4A6FB0" stroke="none"><textPath href="#pb${x}" startOffset="50%" text-anchor="middle">${bot}</textPath></text>
  <text y="3" text-anchor="middle" font-family="'Playfair Display SC',serif" font-size="9" fill="#4A6FB0" stroke="none">${mid}</text></g>`;
const stampFrame = (x, y, w, h, inner, val, lab, col = '#333') => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="#FBF7EC"/>
  <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="#FBF7EC" stroke-width="4" stroke-dasharray="1.5 2.5"/>
  <svg x="5" y="5" width="${w - 10}" height="${h - 10}" viewBox="0 0 100 120" preserveAspectRatio="none">${inner}</svg>
  <text x="${w - 8}" y="${h - 10}" text-anchor="end" font-family="'Playfair Display SC',serif" font-weight="600" font-size="14" fill="${col}">${val}</text>
  <text x="9" y="19" font-family="'Playfair Display SC',serif" font-size="8" letter-spacing="1" fill="${col}">${lab}</text></g>`;
export function envelope(kind) {
  const ax = kind === 'siemreap' ? 330 : 250, ay = kind === 'mondulkiri' ? 186 : 150;
  const addr = `<g font-family="'Cormorant Garamond',serif" font-style="italic" fill="#2C3B8E" font-size="32">
    <text x="${ax}" y="${ay}">Max Engeländer</text><text x="${ax}" y="${ay + 40}">Halle / Saale</text>
    <rect x="${ax - 4}" y="${ay + 62}" width="150" height="40" fill="none" stroke="#2C3B8E" stroke-width="2"/><text x="${ax + 4}" y="${ay + 92}" letter-spacing="4">GERMANY</text></g>`;
  const air = `<path d="M0 0 h570 v300 h-570z" fill="#F8F5EC"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${200 + i * 12} 288 h6" stroke="#E7A25A" stroke-width="5"/>`).join('')}`;
  let st = '', pm = '', extra = '';
  if (kind === 'mondulkiri') {
    st = stampFrame(452, 22, 96, 128, `<rect width="100" height="120" fill="#3A2A20"/><path d="M50 18 q8 0 8 10 q0 8 -6 10 l6 4 l14 30 l-6 2 l-8 -18 v44 h-6 v-30 h-4 v30 h-6 v-44 l-8 18 l-6 -2 l14 -30 l6 -4 q-6 -2 -6 -10 q0 -10 8 -10z" fill="#B88A55"/><rect x="0" y="0" width="100" height="16" fill="#1F1712"/><text x="6" y="11" font-size="8" fill="#E8D9B8" font-family="Jost">KHMER CULTURE</text>`, '3000៛', '', '#E8D9B8');
    pm = postmark(410, 128, 'MONDULKIRI', '10 JU', '11000');
    extra = '';
  } else if (kind === 'siemreap') {
    st = stampFrame(24, 20, 84, 110, `<rect width="100" height="120" fill="#E9DFC8"/><circle cx="50" cy="34" r="12" fill="#3B78C6"/><path d="M42 46 h16 l6 40 h-28z" fill="#6B6A4E"/><path d="M60 70 l26 24" stroke="#555" stroke-width="4"/><path d="M80 92 h14" stroke="#555" stroke-width="5"/><path d="M0 100 h100 v20 h-100z" fill="#C9A86A"/>`, '3000៛', 'CAMBODIA')
       + stampFrame(116, 20, 84, 110, `<rect width="100" height="120" fill="#1E4A3A"/><path d="M50 80 q-22 -16 -30 -42 q18 6 30 24 q12 -18 30 -24 q-8 26 -30 42z" fill="#9EC0EE"/><path d="M50 80 q-6 -26 0 -48 q6 22 0 48z" fill="#D9E6FA"/><path d="M14 92 q36 -8 72 0" stroke="#3E7A52" stroke-width="6" fill="none"/>`, '1200R', '', '#E8F0E0')
       + stampFrame(24, 140, 84, 94, `<rect width="100" height="120" fill="#F3EEDD"/><path d="M50 26 q16 0 12 22 l-22 48 l-6 -4 l18 -40 q-6 -10 -2 -26z M50 26 q-16 0 -12 22 l22 48 l6 -4 l-18 -40 q6 -10 2 -26z" fill="#C8342C"/>`, '1000R', '');
    extra = `<g transform="translate(330 30)"><rect width="140" height="40" fill="#fff"/>${Array.from({ length: 40 }, (_, i) => `<rect x="${6 + i * 3.2}" y="5" width="${(i * 7) % 3 + 1}" height="22" fill="#222"/>`).join('')}<text x="70" y="36" text-anchor="middle" font-family="'Playfair Display SC',serif" font-size="8" letter-spacing="1">EINSCHREIBEN</text></g>`;
    pm = postmark(240, 190, 'SIEM REAP ANGKOR', '28.07.17', '17000');
  } else if (kind === 'thai') {
    st = stampFrame(360, 18, 92, 116, `<defs><linearGradient id="ts1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C78B8"/><stop offset="1" stop-color="#9CC3D8"/></linearGradient></defs><rect width="100" height="120" fill="url(#ts1)"/><path d="M0 78 q14 -60 34 -40 q12 -30 30 -6 q14 -18 36 10 v40 h-100z" fill="#3E5E3A"/><path d="M0 86 h100 v34 h-100z" fill="#4E8C8C"/><path d="M10 86 h40 v-8 h-40z" fill="#C9A45C"/>`, '15', 'THAILAND', '#FBF7EC')
       + stampFrame(460, 18, 92, 116, `<rect width="100" height="120" fill="#7FB0D6"/><path d="M0 70 q20 -40 30 0z M70 70 q16 -50 30 -10 v10z" fill="#4F7A4A"/><path d="M46 92 q-6 -40 2 -60 q10 0 8 20 q-2 20 2 40z" fill="#6E6A52"/><path d="M0 80 h100 v40 h-100z" fill="#3F8E8C"/>`, '15', 'THAILAND', '#FBF7EC')
       + stampFrame(460, 142, 92, 100, `<rect width="100" height="120" fill="#7CC0E8"/><path d="M0 66 h100 v20 h-100z" fill="#2F8FC0"/><path d="M0 86 h100 v34 h-100z" fill="#EAD9AE"/><path d="M60 96 v-14 h4 v14 M70 96 v-14 h4 v14" stroke="#5B3A26" stroke-width="4"/><circle cx="30" cy="92" r="4" fill="#335"/>`, '15', 'THAILAND', '#FBF7EC');
    extra = '';
  }
  return `<div class="env"><svg viewBox="0 0 570 300" aria-label="Umschlag">${air}${extra}${addr}${st}${pm}</svg></div>`;
}
export const ENVCAP = { mondulkiri: 'Der Umschlag: aus Mondulkiri, Kambodscha, abgestempelt am 10. Ju…, also wohl erst im Juli eingeworfen, Monate nach dem Schreiben.', siemreap: 'Der Umschlag: eingeschrieben, abgestempelt in Siem Reap am 28. Juli 2017. Gut einen Monat nach dem Schreiben.', thai: 'Der Umschlag: drei thailändische Marken, nie abgestempelt. Du hast ihn selbst mitgebracht.' };
export function gewitter() {
  const ink = 'var(--tinte)';
  return `<svg viewBox="0 0 340 170" aria-label="Paulis Zeichnung: Gewitter unter dem alten Tempel" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
    <g opacity=".45">${Array.from({ length: 46 }, (_, i) => `<path d="M${20 + i * 7} 20 l-14 ${110 + (i % 3) * 6}"/>`).join('')}</g>
    <path d="M150 66 H330"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${156 + i * 9} 66 q-4 -10 2 -14 q6 -6 8 4 q4 4 -2 10"/>`).join('')}
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${262 + i * 6} 66 v-10"/>`).join('')}
    <path d="M276 28 q4 -12 18 -8 q8 -10 20 0 q12 0 8 12 q-20 6 -46 -4z"/>
    <path d="M292 32 l-8 16 l8 2 l-12 24" stroke-width="1.8"/><path d="M312 32 l-6 14 l8 2 l-8 26" stroke-width="1.8"/>
    <path d="M300 150 q14 -14 36 -10 M290 160 q20 -10 46 -6"/>
    <path d="M162 120 v-38 M200 120 v-38 M154 82 h54 v-8 h-54z"/>
    <path d="M232 124 v-26 M272 124 v-26 M226 98 h52 v-7 h-52z"/>
    ${[170, 180, 190].map(x => `<circle cx="${x}" cy="94" r="3.5"/><path d="M${x} 98 v12 M${x} 102 l-4 6 M${x} 102 l4 6 M${x} 110 l-3 8 M${x} 110 l3 8"/>`).join('')}
    <path d="M240 104 h8 M244 100 h0"/><circle cx="244" cy="106" r="3.5"/><path d="M244 110 v10 M244 120 l-3 6 M244 120 l3 6"/>
    <circle cx="256" cy="114" r="3"/><path d="M256 117 v6 l6 0"/>
    <path d="M262 116 h12 q4 0 4 4 v4 M264 124 v6 M274 124 v6 M262 116 q-4 -2 -6 -6 M276 116 l4 -4 l2 2 M280 112 l-2 -4 M280 112 l4 -2"/>
    ${[150, 214, 286, 120].map(x => `<path d="M${x} 134 l2 -5 l2 5 l2 -6 l2 6"/>`).join('')}
    <path d="M40 116 h44 v-14 q0 -10 -10 -10 h-24 q-10 0 -10 10z M44 116 v8 M80 116 v8 M54 108 h16 v6 h-16z"/>
    <path d="M110 40 q-50 10 -46 52" stroke-dasharray="0"/>
    <text x="112" y="44" font-family="'Cormorant Garamond',serif" font-style="italic" font-size="14" fill="currentColor" stroke="none" text-decoration="underline">Angst</text>
    <g font-family="'Cormorant Garamond',serif" font-style="italic" font-size="13" fill="currentColor" stroke="none"><text x="36" y="142">Ja, ich kann</text><text x="36" y="156">leider nicht so</text><text x="36" y="170">gut zeichnen...</text></g>
  </svg>`;
}
export function tornClip() {
  let pts = ['0% 100%', '100% 100%']; const n = 30;
  for (let i = n; i >= 0; i--) pts.push(`${(i / n * 100).toFixed(1)}% ${(6 + Math.sin(i * 2.3) * 4 + (i % 3) * 2).toFixed(0)}px`);
  return `clip-path:polygon(${pts.join(',')})`;
}
function creases(n) { return n === 2 ? '<div class="crease" style="top:33%"></div><div class="crease" style="top:66%"></div>' : '<div class="crease" style="top:50%"></div>'; }
export function paperHtml(p, i) {
  const cls = '';
  const head = `<div class="ph"><span class="caps">${esc(p.label)}</span>${p.paper.startsWith('karte') ? `<button class="turn" data-turn="${i}">↻ Vorderseite</button>` : ''}</div>`;
  const body = `<div class="letter">${p.html}</div>`;
  if (p.paper === 'umschlag') return `<div id="pg-${i}">${envelope(p.env)}<p class="envcap">${esc(ENVCAP[p.env])}</p></div>`;
  if (p.paper === 'gluecks-front') return `<div id="pg-${i}" class="paper p-gluecks${cls}" style="padding:0;overflow:hidden">${gluecksFront()}</div><p class="envcap">Das Glückspapier von außen. Geschrieben hat Pauli auf die Rückseiten.</p>`;
  if (p.paper.startsWith('karte')) {
    const name = { 'karte-gayatri': 'Gayatri', 'karte-durga': 'Durga auf dem Tiger', 'karte-tiger': 'Durga auf dem weißen Tiger' }[p.paper];
    return `<div class="flip" id="pg-${i}"><div class="paper p-karte${cls}"><div class="gloss"></div>${head}${body}</div>
      <div class="front">${cardFront(p.paper)}<div class="frontcap"><button class="turn" data-turn="${i}">↻ ${esc(name)} · zurück</button></div></div></div>`;
  }
  const deco = { weiss: creases(2), graublau: creases(2), rosa: '<div class="linen"></div>' + ornSvg() + creases(1), gluecks: '<div class="grid"></div><div class="shine"></div>' + creases(2), praege: embossSvg() }[p.paper] || '';
  const style = p.paper === 'graublau' ? ` style="${tornClip()}"` : '';
  return `<article class="paper p-${p.paper}${cls}" id="pg-${i}"${style}>${deco}${head}${body}</article>`;
}
export function drawDrawings(root) { $$('.drawing', root).forEach(d => d.innerHTML = gewitter()); }
