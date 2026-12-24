/* ====================================================================
   Pauli-Express · kleine Spiele, eins pro Waggon
   game(key, root, ctx) baut das Spiel in root; ctx.win() lochst das Feld,
   ctx.tone(f) spielt einen Ton, ctx.buzz(ms) vibriert.
   Rückgabe: Aufräumfunktion.
   ==================================================================== */
import { scene, pauli, pauliSide, swimmer } from './scenes.js';

const range = n => Array.from({ length: n }, (_, i) => i);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
function svgPoint(svg, e) { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return [(e.clientX - r.left) / r.width * vb.width, (e.clientY - r.top) / r.height * vb.height]; }

const G = {};

/* I · Mit der Schildkröte schwimmen */
G.schildkroete = (root, ctx) => {
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 220" style="touch-action:none">
    <defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC7D6"/><stop offset="1" stop-color="#1E5A7A"/></linearGradient></defs>
    <rect width="320" height="220" fill="url(#gw)"/>${range(6).map(i => `<path d="M${i * 60} 0 l18 0 l-30 220 l-12 0z" fill="#fff" opacity=".06"/>`).join('')}
    <path d="M0 200 q60 -10 120 0 t120 0 t120 0 V220 H0z" fill="#E8D9AE"/>
    <circle id="near" r="44" fill="#DDF8FF" opacity="0"/><g id="me">${swimmer(0, 0, 1.2)}</g>
    <g id="tt"><g transform="scale(1.2)"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#5E7F4E"/><path d="M-8 -6 l8 -3 l8 3 l0 7 l-8 3 l-8 -3z" fill="#7C9A5E" stroke="#4A633C"/><ellipse cx="20" cy="0" rx="6" ry="4" fill="#8DA66A"/><circle cx="23" cy="-1" r=".9" fill="#222"/><g class="a-fin" style="transform-origin:4px -8px"><path d="M4 -8 q6 -12 16 -14 q-4 8 -12 15z" fill="#8DA66A"/></g><g class="a-fin" style="transform-origin:4px 8px;animation-direction:alternate-reverse"><path d="M4 8 q6 12 16 14 q-4 -8 -12 -15z" fill="#8DA66A"/></g></g></g>
    <g id="bub"></g></svg>
    <div class="gbar"><div class="gfill" id="gf"></div></div><p class="gstat" id="gs">Leg den Finger ins Wasser.</p>`;
  const svg = root.querySelector('svg'), tt = root.querySelector('#tt'), me = root.querySelector('#me'), near = root.querySelector('#near');
  let doneAt = 0, mx = 60, my = 150, tx = 0, ty = 0, on = false, got = 0, done = false, raf, t0 = performance.now(), last = t0, lastMin = 0;
  const NEED = 7.5; // Sekunden für „fünf Minuten“
  const mv = e => { [mx, my] = svgPoint(svg, e); on = true; };
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); mv(e); });
  svg.addEventListener('pointermove', mv);
  svg.addEventListener('pointerup', () => on = false);
  const loop = now => {
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    tx = 160 + Math.sin(t * .45) * 110; ty = 105 + Math.sin(t * .9) * 48;
    const ang = Math.atan2(Math.cos(t * .9) * 48 * .9, Math.cos(t * .45) * 110 * .45) * 180 / Math.PI;
    tt.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${ang.toFixed(1)})`);
    me.setAttribute('transform', `translate(${(mx - 10).toFixed(1)} ${(my - 30).toFixed(1)})`);
    near.setAttribute('cx', tx); near.setAttribute('cy', ty);
    const d = Math.hypot(mx - 10 - tx, my - 30 - ty), close = on && d < 50;
    near.setAttribute('opacity', close ? .22 : 0);
    if (close && !done) { got += dt; const m = Math.floor(got / NEED * 5); if (m > lastMin) { lastMin = m; ctx.tone(520 + m * 80); ctx.buzz(8); } }
    root.querySelector('#gf').style.width = Math.min(100, got / NEED * 100) + '%';
    root.querySelector('#gs').textContent = done ? 'Fünf ganze Minuten.' : got ? `Seite an Seite: ${Math.min(5, Math.floor(got / NEED * 5))} von 5 Minuten` : 'Leg den Finger ins Wasser und schwimm mit.';
    if (!done && got >= NEED) { done = true; doneAt = now; ctx.win(); }
    if (!done || now - doneAt < 1500) raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
};

/* II · Über die Bambusbrücke laufen */
G.bruecke = (root, ctx) => {
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 220" style="touch-action:manipulation">
    <rect width="320" height="220" fill="#CFE3D2"/><circle cx="270" cy="40" r="18" fill="#F6D98A"/>
    <path d="M0 80 q60 -24 110 -6 q50 -20 100 0 q50 -20 110 6 V220 H0z" fill="#9CBFA0"/>
    <rect y="120" width="320" height="100" fill="#B8D58C"/>${range(6).map(i => `<path d="M-10 ${132 + i * 15} q170 -6 340 2" stroke="#8DB46A" stroke-width="1.4" fill="none"/>`).join('')}
    <g id="deck"></g><g id="me"><g id="hop">${pauliSide(0, 0, .78)}</g></g>
    <rect x="0" y="0" width="320" height="220" fill="transparent"/></svg>
    <div class="gbar"><div class="gfill" id="gf"></div></div><p class="gstat" id="gs">Tippe aufs Bild, um loszulaufen. Vor einer losen Planke tippst du noch einmal und springst.</p>`;
  const $ = s => root.querySelector(s), L = 1200, P = 16; // Weglänge, Plankenbreite
  const gaps = new Set([14, 22, 29, 37, 44, 50, 57, 63, 68]);
  let go = false, doneAt = 0, back = null, pos = 0, vy = 0, y = 0, raf, last = performance.now(), done = false, fall = 0, jumps = 0;
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now;
    $('#me').classList.toggle('walking', go && !done && !fall && !back && y === 0);
    if (!go) {} else if (back) { back.t += dt / .45; const e = Math.min(1, back.t); pos = back.a + (back.b - back.a) * (1 - Math.pow(1 - e, 3)); if (e >= 1) back = null; } else if (!done && !fall) pos += 52 * dt;
    if (y < 0 || vy < 0) { vy += 420 * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0; }
    const off = pos - 80; let deck = '';
    for (let k = Math.floor(off / P); k < Math.floor(off / P) + 22; k++) { const x = k * P - off; if (k < 0 || k * P > L) continue;
      if (gaps.has(k)) deck += `<rect x="${x.toFixed(1)}" y="150" width="${P}" height="22" fill="#3F6B5A"/><path d="M${(x + 2).toFixed(1)} 156 h${P - 4} M${(x + 4).toFixed(1)} 162 h${P - 8}" stroke="#7FB0A0" stroke-width="1"/>`;
      else deck += `<rect x="${x.toFixed(1)}" y="150" width="${P - 1}" height="8" fill="${k % 2 ? '#D9B46A' : '#CFA85E'}"/><path d="M${(x + 2).toFixed(1)} 158 v14" stroke="#A9843F" stroke-width="2"/>`; }
    $('#deck').innerHTML = deck;
    const under = Math.floor(pos / P);
    if (!done && !fall && y === 0 && gaps.has(under)) { fall = 1; ctx.buzz(60); ctx.tone(180); $('#gs').textContent = 'Plumps, in den Reis! Nochmal ein Stück zurück.'; }
    if (fall) { fall += dt; $('#me').setAttribute('transform', `translate(80 ${150 + fall * 60})`); if (fall > .8) { fall = 0; back = { a: pos, b: Math.max(0, (under - 3) * P), t: 0 }; } }
    else { const hop = done ? -Math.abs(Math.sin(Math.min(1, (now - doneAt) / 600) * Math.PI * 2)) * 6 : 0; $('#me').setAttribute('transform', `translate(80 ${(150 + y + hop).toFixed(1)})`); }
    $('#gf').style.width = Math.min(100, pos / L * 100) + '%';
    if (!done && pos >= L) { done = true; doneAt = now; $('#gs').textContent = 'Einen ganzen Kilometer durch die Reisfelder.'; ctx.win(); }
    if (!done || now - doneAt < 1200) raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  root.querySelector('svg').addEventListener('pointerdown', e => { e.preventDefault(); if (!go) { go = true; $('#gs').textContent = 'Tippe vor jeder losen Planke, um zu springen.'; ctx.tone(440, .04); return; } if (y === 0 && !fall && !done) { vy = -190; y = -0.1; jumps++; ctx.tone(520, .04); } });
  return () => cancelAnimationFrame(raf);
};

/* III · Mit Fieber zum Porzellanstrand */
G.los = (root, ctx) => {
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 200" style="touch-action:none;-webkit-user-select:none">
    <defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCE7B0"/><stop offset="1" stop-color="#F7D58C"/></linearGradient></defs>
    <rect width="320" height="200" fill="url(#hs)"/><circle cx="280" cy="34" r="20" fill="#FFF3C8"/><circle cx="280" cy="34" r="34" fill="#FFF3C8" opacity=".35"/>
    <g id="world"></g><g transform="translate(90 168)" id="me">${pauli(0, 0, .75)}</g>
    <g transform="translate(18 18)"><rect x="-6" y="-6" width="46" height="120" rx="8" fill="#FFF8E6" opacity=".85"/><rect x="0" y="0" width="12" height="96" rx="6" fill="#FFFFFF" stroke="#C9443A" stroke-width="1.5"/><rect id="merc" x="3" y="60" width="6" height="33" rx="3" fill="#C9443A"/><circle cx="6" cy="100" r="9" fill="#C9443A"/>
      <text x="20" y="10" font-size="7" font-family="Playfair Display SC,serif" fill="#8a3a2a">40°</text><text x="20" y="92" font-size="7" font-family="Playfair Display SC,serif" fill="#8a3a2a">37°</text></g></svg>
    <div class="gbar"><div class="gfill" id="gf" style="background:var(--teal)"></div></div><p class="gstat" id="gs">Halt den Finger gedrückt, um zu gehen. Im Schatten der Palmen kühlst du ab.</p>`;
  const $ = s => root.querySelector(s), L = 820; const palms = [170, 320, 470, 620, 760];
  let doneAt = 0, pos = 0, heat = .15, hold = false, tired = false, raf, last = performance.now(), done = false;
  const sv = root.querySelector('svg');
  sv.addEventListener('pointerdown', e => { sv.setPointerCapture(e.pointerId); hold = true; });
  sv.addEventListener('pointerup', () => hold = false); sv.addEventListener('pointercancel', () => hold = false);
  const palmSvg = (x, on) => `<g transform="translate(${x.toFixed(1)} 0)"><ellipse cx="0" cy="178" rx="36" ry="8" fill="${on ? '#2F5A4A' : '#5A4A28'}" opacity="${on ? .55 : .42}"/><path d="M0 176 Q-4 130 4 92" stroke="#7A5A3A" stroke-width="4" fill="none"/>${[[-26, 6], [-18, -8], [-6, -14], [10, -12], [22, -4], [26, 8]].map(([a, b]) => `<path d="M4 92 q${a * .5} ${b - 8} ${a} ${b + 8}" stroke="#3E6B4A" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; const off = pos - 90;
    const shade = palms.some(p => Math.abs(p - pos) < 30);
    if (!done) { if (tired && heat < .6) tired = false; if (hold && !tired) pos += 70 * dt; heat += (hold && !tired ? (shade ? -.05 : .12) : (shade ? -.4 : -.05)) * dt; heat = clamp(heat, 0, 1); }
    let w = `<rect y="176" width="320" height="24" fill="#E8D2A0"/>`;
    const beach = L + 40 - off; if (beach < 340) { const bx = beach.toFixed(1);
      w += `<rect x="0" y="112" width="320" height="64" fill="#6CC4C8"/><rect x="0" y="112" width="320" height="14" fill="#A6E0DE"/><g transform="translate(${bx} 0)">${[0, 1, 2].map(i => `<path d="M${20 + i * 60} ${126 + i * 9} h28" stroke="#fff" stroke-width="1.4" opacity=".7"/>`).join('')}
      <path d="M-40 200 Q-10 160 30 156 Q200 150 420 154 V200z" fill="#FBFAF4"/><path d="M30 156 Q200 150 420 154" stroke="#E6E2D6" stroke-width="2" fill="none"/>
      <g transform="translate(150 158)"><path d="M-16 0 v-20 M16 0 v-20" stroke="#E7D7B7" stroke-width="2"/><path d="M-19 -20 q19 -12 38 0" fill="none" stroke="#F4E9D2" stroke-width="5"/>${[-14, -6, 2, 10].map((x, i) => `<circle cx="${x + 2}" cy="${-24 - (i % 2) * 2}" r="2.4" fill="${['#E7A1A8', '#F6D98A'][i % 2]}"/>`).join('')}
      <path d="M-9 0 l1 -11 q3 -3 6 0 l1 11z" fill="#fff"/><circle cx="-5" cy="-14" r="2.6" fill="#7a5a40"/><path d="M3 0 l1 -11 q3 -3 6 0 l1 11z" fill="#E3A93B"/><circle cx="7" cy="-14" r="2.6" fill="#5a3a20"/></g></g>`; }
    palms.forEach(p => { const x = p - off; if (x > -50 && x < 370) w += palmSvg(x, Math.abs(p - pos) < 30); });
    $('#world').innerHTML = w;
    $('#me').setAttribute('transform', `translate(90 ${(176 + (hold && !done ? Math.sin(now / 90) * 1.2 : 0)).toFixed(1)})`);
    $('#merc').setAttribute('y', (60 - heat * 56).toFixed(1)); $('#merc').setAttribute('height', (33 + heat * 56).toFixed(1));
    $('#gf').style.width = Math.min(100, pos / L * 100) + '%';
    if (!done && heat >= 1 && !tired) { tired = true; ctx.buzz(50); ctx.tone(200); }
    if (tired) $('#gs').textContent = 'Zu heiß! Du musst kurz stehen bleiben und verschnaufen.';
    else if (!done && hold && !shade && heat > .7) $('#gs').textContent = 'Puh. Der nächste Schatten kommt gleich.';
    else if (!done && shade && !hold) $('#gs').textContent = 'Im Schatten. Durchatmen.';
    if (!done && pos >= L) { done = true; doneAt = now; $('#gs').textContent = 'Ein Strand ohne Touristen, der Sand weiß wie Porzellan.'; ctx.win(); }
    if (!done || now - doneAt < 1500) raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
};

/* IV · Die Lücke im Fahrplan: Yangon → Bagan → Vientiane */
G.schublade = (root, ctx) => {
  const P = 'M117 200 C108 150 92 112 80 80 C130 70 170 96 205 118 C240 140 270 160 298 168';
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 240" style="touch-action:none">
    <rect width="320" height="240" fill="#EFE3C4"/>
    <path d="M0 150 q40 10 70 40 q20 30 60 30 q20 -10 30 20 H0z" fill="#9FC7CF"/><text x="22" y="214" font-size="8" font-style="italic" font-family="Cormorant Garamond,serif" fill="#4E7A84">Andamanensee</text>
    <path d="M150 0 q30 40 20 90 q-6 40 30 70 q40 20 60 0 q20 -20 60 -16" fill="none" stroke="#D9C79C" stroke-width="1" stroke-dasharray="4 3"/>
    <path d="M250 60 q20 50 48 100 q10 30 0 70" fill="none" stroke="#8FB8C2" stroke-width="3"/><text x="262" y="96" font-size="7.5" font-style="italic" font-family="Cormorant Garamond,serif" fill="#4E7A84">Mekong</text>
    ${[[60, 40], [170, 40], [200, 150]].map(([x, y]) => `<path d="M${x} ${y} l10 -14 l10 14z M${x + 14} ${y} l8 -10 l8 10z" fill="#CDB98A"/>`).join('')}
    <path id="route" d="${P}" fill="none" stroke="#B5412F" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>
    <path id="done" d="${P}" fill="none" stroke="#B5412F" stroke-width="3" stroke-linecap="round"/>
    <g id="fog">${[[130, 86, 1.6], [165, 100, 1.9], [205, 118, 1.7], [245, 140, 1.5]].map(([x, y, s], k) => `<g class="a-drift" style="--d:${14 + k * 3}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#FBF6EA" opacity=".92"><ellipse rx="22" ry="8"/><circle cx="-8" cy="-5" r="8"/><circle cx="6" cy="-7" r="10"/></g></g>`).join('')}<text x="186" y="112" text-anchor="middle" font-family="Playfair Display SC,serif" font-size="14" fill="#B9A27A">?</text></g>
    ${[[117, 200, 'Yangon'], [80, 80, 'Bagan'], [298, 168, 'Vientiane']].map(([x, y, n]) => `<g><circle cx="${x}" cy="${y}" r="5" fill="#FAF3E2" stroke="#1F4E5A" stroke-width="2"/><text x="${x}" y="${y + (n === 'Bagan' ? -10 : 16)}" text-anchor="${n === 'Vientiane' ? 'end' : 'middle'}" font-family="Playfair Display SC,serif" font-size="9" fill="#1F4E5A">${n}</text></g>`).join('')}
    <g id="bus"><rect x="-9" y="-6" width="18" height="10" rx="2.5" fill="#1F4E5A"/><rect x="-6" y="-4" width="4" height="3" fill="#FBE7A1"/><rect x="0" y="-4" width="4" height="3" fill="#FBE7A1"/><circle cx="-5" cy="5" r="2" fill="#2A2630"/><circle cx="5" cy="5" r="2" fill="#2A2630"/></g></svg>
    <p class="gstat" id="gs">Yangon, 15. Januar. Brief III endet mit: „Heute abend geht es dann mit dem Bus von Yangon nach Bagan“. Fahr mit dem Finger die Strecke weiter.</p>`;
  const sv = root.querySelector('svg'), path = root.querySelector('#route'), L = path.getTotalLength(), N = 240;
  const pts = Array.from({ length: N + 1 }, (_, k) => { const p = path.getPointAtLength(L * k / N); return [p.x, p.y]; });
  const done = root.querySelector('#done'); done.style.strokeDasharray = L; done.style.strokeDashoffset = L;
  const bagan = pts.reduce((b, p, k) => Math.hypot(p[0] - 80, p[1] - 80) < Math.hypot(pts[b][0] - 80, pts[b][1] - 80) ? k : b, 0);
  let prog = 0, drag = false, stage = 0;
  const place = () => { const [x, y] = pts[prog], [x2, y2] = pts[Math.min(N, prog + 2)]; root.querySelector('#bus').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.atan2(y2 - y, x2 - x) * 180 / Math.PI).toFixed(0)})`); done.style.strokeDashoffset = L * (1 - prog / N); };
  place();
  const mv = e => { if (!drag) return; const [mx, my] = svgPoint(sv, e); let best = -1, bd = 34;
    for (let k = prog; k <= Math.min(N, prog + 30); k++) { const d = Math.hypot(pts[k][0] - mx, pts[k][1] - my); if (d < bd) { bd = d; best = k; } }
    if (best > prog) { prog = best; place();
      if (stage === 0 && prog >= bagan) { stage = 1; ctx.tone(523); ctx.buzz(10); root.querySelector('#gs').textContent = 'Bagan. Ab hier fehlt der Brief. Was danach kommt, weiß nur er.'; }
      if (stage === 1 && prog >= N - 2) { stage = 2; ctx.tone(659); ctx.buzz(20); root.querySelector('#fog').style.transition = 'opacity 1.2s'; root.querySelector('#fog').style.opacity = .35;
        root.querySelector('#gs').textContent = 'Vientiane, Mitte Februar. „Ich glaube, ich hatte Mitte Februar in Vientiane, Laos, aufgehört“, schreibst du im April. Der Waggon fährt trotzdem mit.'; ctx.win(); } } };
  sv.addEventListener('pointerdown', e => { sv.setPointerCapture(e.pointerId); drag = true; mv(e); });
  sv.addEventListener('pointermove', mv); sv.addEventListener('pointerup', () => drag = false);
  return () => {};
};

/* V · Masala-Tee am Ofen in Deurali */
G.fahnen = (root, ctx) => {
  const Z = [['Schwarztee', '#5B3A26'], ['Milch', '#F4F1E8'], ['Ingwer', '#E3B23B'], ['Kardamom', '#7FA86A'], ['Zucker', '#FFFFFF'], ['Kaffee', '#3A2418', 1], ['Salz', '#DDE3E8', 1], ['Zitrone', '#F2D64B', 1]];
  const ORD = [0, 5, 1, 6, 2, 3, 7, 4];
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 190"><rect width="320" height="190" fill="#4A3A30"/><rect y="0" width="320" height="120" fill="#6B4A30"/><rect x="200" y="24" width="90" height="56" fill="#8FB0C8"/><path d="M245 24 v56 M200 52 h90" stroke="#6B4A30" stroke-width="4"/>
      <g transform="translate(110 150)"><rect x="-56" y="-10" width="112" height="44" fill="#2A2420"/><rect x="-40" y="2" width="30" height="20" fill="#E3782A" class="a-fire"/><path d="M-46 -10 h92" stroke="#1A1614" stroke-width="5"/>
      <path d="M-30 -10 v-30 q0 -6 6 -6 h48 q6 0 6 6 v30z" fill="#9AA0A6"/><path d="M-30 -36 h60" stroke="#7A8086" stroke-width="3"/><ellipse id="brew" cx="0" cy="-36" rx="27" ry="5" fill="#B9C6CC"/>
      <g id="steam" opacity="0">${[-12, 0, 12].map((x, i) => `<circle cx="${x}" cy="-54" r="${4 + i}" fill="#fff" opacity=".5" class="a-steam" style="animation-delay:-${i * .9}s"/>`).join('')}</g></g>
      <g transform="translate(250 150)"><path d="M-20 0 l4 -18 h10 l4 18z M4 0 l4 -18 h10 l4 18z" fill="#B9443A"/><path d="M-22 4 h48" stroke="#2A2420" stroke-width="3"/></g></svg>
    <div class="flagpick" style="flex-wrap:wrap;gap:6px 2px">${ORD.map(i => { const z = Z[i]; return `<button class="fpick" data-c="${i}" style="--fc:${z[1]};flex:0 0 24%"><span style="border-radius:50%;width:34px;height:34px;box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.28),0 4px 8px -4px rgba(0,0,0,.4)"></span>${z[0]}</button>`; }).join('')}</div>
    <p class="gstat" id="gs">Nasse Füße am Ofen. Tipp die fünf Zutaten an, die in den Masala-Tee gehören.</p>`;
  const got = new Set(), $ = s => root.querySelector(s); let done = false;
  root.querySelector('.flagpick').addEventListener('click', e => { const b = e.target.closest('.fpick'); if (!b || b.disabled) return; const c = +b.dataset.c;
    if (Z[c][2]) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); ctx.tone(196, .08); ctx.buzz(30); $('#gs').textContent = { Kaffee: 'Kaffee? Nicht im Chai.', Salz: 'Salz? Lieber nicht.', Zitrone: 'Zitrone? Dann gerinnt die Milch.' }[Z[c][0]]; return; }
    b.disabled = true; got.add(c); ctx.tone(392 + got.size * 66); ctx.buzz(10);
    const col = ['#B9C6CC', '#8A5A3A', '#C9A27A', '#C79A6A', '#C28E5E', '#B8865A'][got.size]; $('#brew').setAttribute('fill', col);
    if (got.size >= 2) $('#steam').setAttribute('opacity', 1);
    $('#gs').textContent = got.size < 5 ? `${Z[c][0]} ist drin. Noch ${5 - got.size}.` : 'Masala-Tee mit Zucker. Gleich geht es ins Bett.';
    if (got.size === 5 && !done) { done = true; ctx.win(); } });
  return () => {};
};

/* VI · Der Taj Mahal im Tageslauf */
G.taj = (root, ctx) => {
  root.innerHTML = `<div class="tajbox">${scene('taj', 'gtaj')}<div class="tajsun"></div></div>
    <input type="range" min="0" max="100" value="5" class="sunslide" aria-label="Tageszeit">
    <div class="tajlab"><span id="tl">Morgens</span><span id="tt" class="small"></span></div>
    <p class="gstat" id="gs">Zieh die Sonne am Regler über den Himmel. Du hast ihn morgens und abends gesehen.</p>`;
  const s = root.querySelector('.sunslide'), box = root.querySelector('.tajbox'), sun = root.querySelector('.tajsun'); const seen = new Set(); let done = false;
  const set = () => { const v = s.value / 100;
    const sky = v < .5 ? mix('#A9BCE0', '#BFE0F2', v * 2) : mix('#BFE0F2', '#F09A6A', (v - .5) * 2);
    const stone = v < .5 ? mix('#DCE6F6', '#FFFFFF', v * 2) : mix('#FFFFFF', '#F6CDB4', (v - .5) * 2);
    box.style.setProperty('--tajsky', sky); box.style.setProperty('--tajstone', stone);
    sun.style.left = (8 + v * 84) + '%'; sun.style.top = (62 - Math.sin(v * Math.PI) * 52) + '%'; sun.style.background = v < .5 ? mix('#FFE9C0', '#FFFBEA', v * 2) : mix('#FFFBEA', '#FFB070', (v - .5) * 2);
    const ph = v < .25 ? 'morgen' : v > .75 ? 'abend' : 'mittag';
    root.querySelector('#tl').textContent = { morgen: 'Morgens', mittag: 'Mittags', abend: 'Abends' }[ph];
    root.querySelector('#tt').textContent = { morgen: 'ein bläuliches Weiß', mittag: 'ein klares, sauberes Weiß', abend: 'ein leicht rötliches Weiß' }[ph];
    if (!seen.has(ph)) { seen.add(ph); ctx.tone({ morgen: 494, mittag: 587, abend: 659 }[ph]); }
    if (!done && seen.has('morgen') && seen.has('abend')) { done = true; root.querySelector('#gs').textContent = 'Morgens und in der Abendsonne, so wie ihr ihn gesehen habt.'; ctx.win(); } };
  s.addEventListener('input', set); set();
  return () => {};
};

/* VII · Vesak-Laternen nachzünden */
G.laternen = (root, ctx) => {
  const C = ['#E3A93B', '#D88A9A', '#8FC1BE', '#E3A93B', '#8FC1BE', '#D88A9A'], T = [523, 587, 659, 698, 784, 880];
  root.innerHTML = `<div class="lgrid">${C.map((c, i) => `<button class="lat" data-i="${i}" style="--lc:${c}" aria-label="Laterne ${i + 1}"><svg viewBox="-24 -20 48 52"><circle r="24" fill="var(--lc)" class="lglow"/><path d="M0 -14 l12 8 v12 l-12 8 l-12 -8 v-12z" fill="var(--lc)"/><path d="M0 -14 v28 M-12 -6 l24 16 M12 -6 l-24 16" stroke="#FFF6DA" stroke-width=".8"/><path d="M-4 14 v10 M0 14 v13 M4 14 v10" stroke="var(--lc)" stroke-width="1.2"/></svg></button>`).join('')}</div>
    <p class="gstat" id="gs">Schau genau hin.</p><div class="center"><button class="btn small" id="lgo">Anfangen</button></div>`;
  const L = [...root.querySelectorAll('.lat')]; let seq = [], inp = 0, round = 0, lock = true, alive = true; const ROUNDS = [3, 4, 5];
  const flash = (i, ms = 420) => { L[i].classList.add('on'); ctx.tone(T[i]); setTimeout(() => L[i].classList.remove('on'), ms); };
  const play = () => { lock = true; root.querySelector('#gs').textContent = `Runde ${round + 1} von 3: schau zu.`; seq.forEach((i, k) => setTimeout(() => alive && flash(i), 600 + k * 620));
    setTimeout(() => { if (!alive) return; lock = false; inp = 0; root.querySelector('#gs').textContent = 'Jetzt du.'; }, 600 + seq.length * 620); };
  const next = () => { seq = []; for (let k = 0; k < ROUNDS[round]; k++) { let n; do n = Math.floor(Math.random() * 6); while (n === seq[k - 1]); seq.push(n); } play(); };
  root.querySelector('#lgo').addEventListener('click', e => { e.target.remove(); next(); });
  root.querySelector('.lgrid').addEventListener('click', e => { const b = e.target.closest('.lat'); if (!b || lock) return; const i = +b.dataset.i; flash(i, 250);
    if (i !== seq[inp]) { lock = true; ctx.buzz(60); root.querySelector('#gs').textContent = 'Fast. Noch einmal.'; setTimeout(play, 900); return; }
    if (++inp === seq.length) { lock = true; round++; ctx.buzz(15);
      if (round === 3) { L.forEach((l, k) => setTimeout(() => l.classList.add('on'), 300 + k * 90)); root.querySelector('#gs').textContent = 'Die ganze Stadt leuchtet.'; ctx.win(); }
      else setTimeout(next, 900); } });
  return () => { alive = false; };
};

/* VIII · Das Pferderennen von Bac Ha */
G.rennen = (root, ctx) => {
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 170"><rect width="320" height="170" fill="#BFE0EA"/><path d="M0 60 L60 30 L120 50 L170 20 L240 50 L320 34 V70 H0z" fill="#8FB08A"/>
      ${range(32).map(i => `<circle cx="${5 + i * 10}" cy="${66 + (i % 2) * 3}" r="3" fill="${['#E7A1A8', '#7FB5AC', '#E3A93B', '#C9443A', '#4E7FB8'][i % 5]}"/>`).join('')}
      <rect y="72" width="320" height="98" fill="#C9A27A"/>${range(3).map(i => `<path d="M0 ${107 + i * 21} H320" stroke="#E8D4B4" stroke-width="1" stroke-dasharray="4 6"/>`).join('')}
      <path d="M296 76 V170" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>
      ${range(4).map(i => `<g id="p${i}"><g class="flipper"><g class="a-gallop"><path d="M-12 -12 q2 -6 10 -6 h8 l5 -6 l4 1 l1 6 l-4 1 l-3 4 v6 l3 8 h-2 l-4 -7 h-10 l-4 7 h-2 l2 -8 q-4 -2 -4 -6z" fill="${['#8B5A3C', '#5B3A26', '#3E2A1E', '#A0522D'][i]}"/><path d="M-2 -18 l-1 -8 h6 l1 8z" fill="${['#4E7FB8', '#C9443A', '#E3A93B', '#7FB5AC'][i]}"/><circle cx="1" cy="-29" r="3" fill="#7a5a40"/></g></g>${i === 0 ? '<g transform="translate(-14 -30)"><path d="M0 0 v-14" stroke="#2A2630" stroke-width="1"/><path d="M0 -14 h12 l-3 4 l3 4 h-12z" fill="#E3A93B"/><text x="1.5" y="-8.6" font-size="5.4" fill="#2A2630" font-family="Playfair Display SC,serif">du</text></g>' : ''}</g>`).join('')}</svg>
    <div class="center" style="margin-top:14px"><button class="btn" id="hop">Hü!</button></div><p class="gstat" id="gs"></p>`;
  const P = range(4).map(i => ({ x: 30, y: 98 + i * 21, v: 0, buck: 0, bucked: 0, done: false, base: [0, 40, 37, 34][i] }));
  const $ = q => root.querySelector(q), gs = $('#gs'), hop = $('#hop');
  let raf, last = performance.now(), fin = [], phase = 'wait', t0 = 0, over = false, taps = 0;
  const say = t => { gs.textContent = t; };
  const dust = x => { const sv = $('svg'), d = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); d.setAttribute('cx', x - 14); d.setAttribute('cy', P[0].y + 5); d.setAttribute('r', 3); d.setAttribute('fill', '#E8D4B4'); d.style.transition = 'all .5s ease-out'; sv.append(d); requestAnimationFrame(() => { d.setAttribute('r', 7); d.setAttribute('cx', x - 24); d.style.opacity = 0; }); setTimeout(() => d.remove(), 520); };
  const go = () => { if (phase !== 'wait') return; phase = 'count'; t0 = performance.now(); hop.textContent = '3'; ctx.tone(440, .08); };
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (phase === 'count') { const k = 3 - Math.floor((now - t0) / 650); if (k > 0) { if (hop.textContent !== String(k)) { hop.textContent = k; ctx.tone(440, .08); } } else { phase = 'run'; hop.textContent = 'Hü!'; say('Los! Tipp, so schnell du kannst!'); ctx.tone(880, .15); ctx.buzz(30); } }
    const lead = Math.max(...P.map(p => p.x));
    P.forEach((p, i) => { if (p.done) return;
      if (phase === 'run') {
        if (!p.buck && !p.bucked && p.x > 90 + i * 25 && Math.random() < (i ? .9 : .5) * dt) { p.buck = .7; p.bucked = 1; if (!i) { say('Dein Pony bockt! Kurz festhalten …'); ctx.tone(220, .1); } }
        if (p.buck) { p.buck = Math.max(0, p.buck - dt); if (!p.buck && !i && !over) say('Weiter, tippen!'); }
        if (i) { const pull = clamp((P[0].x - p.x) * .3, -12, 8); p.v = p.buck ? 0 : p.base + pull + 7 * Math.sin(now / 520 + i * 2); }
        else { if (p.buck) p.v *= Math.pow(.2, dt); p.v *= Math.pow(.965, dt * 60); }
        p.x = Math.min(300, p.x + Math.max(0, p.v) * dt);
        if (p.x >= 296) { p.done = true; fin.push(i); if (!i) end(); else if (!over && fin.length === 1) say('Der Erste ist schon im Ziel. Weiter!'); }
      }
      const g = $('#p' + i), rear = p.buck ? Math.sin(p.buck / .7 * Math.PI) * 24 : 0;
      g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y})`);
      g.querySelector('.flipper').setAttribute('transform', rear ? `rotate(${-rear.toFixed(1)} -10 6)` : '');
      g.querySelector('.a-gallop').style.animationPlayState = (p.v > 6 && !p.buck) ? 'running' : 'paused';
      g.querySelector('.a-gallop').style.animationDuration = p.v > 6 ? `${clamp(18 / p.v, .22, .6).toFixed(2)}s` : ''; });
    if (phase === 'run' && !over) { const place = 1 + P.slice(1).filter(p => p.x > P[0].x).length; const el = $('#plc'); if (el) el.textContent = `Platz ${place}`; }
    if (P.some(p => !p.done) || phase !== 'run') raf = requestAnimationFrame(loop); };
  const end = () => { if (over) return; over = true; const place = fin.indexOf(0) + 1; $('#plc').textContent = place === 1 ? '1. Platz!' : `Platz ${place}`;
    say((place === 1 ? 'Erster Platz! ' : `Platz ${place}. `) + 'Eine einzige Lachnummer, und alle amüsieren sich prächtig.'); ctx.win(); hop.disabled = true; hop.textContent = place === 1 ? '🏆' : 'Im Ziel'; };
  hop.addEventListener('pointerdown', e => { e.preventDefault(); if (phase === 'wait') { go(); return; } if (phase !== 'run' || P[0].buck || over) return; taps++; P[0].v = Math.min(92, P[0].v + 22); ctx.buzz(6); if (taps % 2) dust(P[0].x); });
  hop.textContent = 'Start'; say('Tipp auf „Start“. Nach 3 – 2 – 1 geht es los: dann so schnell wie möglich auf „Hü!“ tippen. Dein Pony trägt das gelbe Fähnchen.');
  $('svg').insertAdjacentHTML('beforeend', '<text id="plc" x="10" y="88" font-family="Playfair Display SC,serif" font-size="9" letter-spacing="1" fill="#5E321E"></text>');
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
};

/* IX · Plankton um Mitternacht */
G.plankton = (root, ctx) => {
  root.innerHTML = `<div class="pbox"><canvas id="pc"></canvas><div class="pcap" id="pc2">Koh Rong Samloem, gegen Mitternacht.</div></div><div class="gbar"><div class="gfill" id="gf" style="background:#7FF6E8"></div></div>`;
  const cv = root.querySelector('#pc'), c = cv.getContext('2d'); let W, H, dpr, raf, dist = 0, done = false, lx = null, ly = null; const sp = [];
  const size = () => { const r = cv.getBoundingClientRect(); dpr = devicePixelRatio || 1; W = cv.width = r.width * dpr; H = cv.height = r.height * dpr; };
  requestAnimationFrame(size);
  const amb = range(70).map(() => ({ x: Math.random(), y: .45 + Math.random() * .55, p: Math.random() * 6 }));
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); [lx, ly] = pos(e); });
  cv.addEventListener('pointerup', () => lx = null);
  cv.addEventListener('pointermove', e => { if (lx == null) return; const [x, y] = pos(e); const d = Math.hypot(x - lx, y - ly); dist += d / dpr;
    for (let k = 0; k < Math.min(8, d / 4); k++) sp.push({ x: lerp(lx, x, Math.random()) + (Math.random() - .5) * 14 * dpr, y: lerp(ly, y, Math.random()) + (Math.random() - .5) * 14 * dpr, vx: (Math.random() - .5) * 1.4 * dpr, vy: (Math.random() - 1) * 1.6 * dpr, l: 1 });
    lx = x; ly = y; if (Math.random() < .1) ctx.tone(900 + Math.random() * 700, .02);
    root.querySelector('#gf').style.width = Math.min(100, dist / 2600 * 100) + '%';
    if (!done && dist > 2600) { done = true; root.querySelector('#pc2').textContent = 'Wie aufgeregte kleine Funken.'; ctx.win(); } });
  let pl = performance.now();
  const loop = t => { const k = Math.min(3, (t - pl) / 16.67); pl = t; if (W) { c.fillStyle = 'rgba(10,22,38,.35)'; c.fillRect(0, 0, W, H);
      const g = c.createLinearGradient(0, 0, 0, H * .42); g.addColorStop(0, '#0E1528'); g.addColorStop(1, '#1C2A48'); c.fillStyle = g; c.fillRect(0, 0, W, H * .42);
      c.fillStyle = '#F6EBC8'; c.beginPath(); c.arc(W * .86, H * .3, 9 * dpr, 0, 7); c.fill();
      amb.forEach(a => { const o = .3 + .3 * Math.sin(t / 600 + a.p); c.fillStyle = `rgba(127,246,232,${o})`; c.beginPath(); c.arc(a.x * W, a.y * H, 1.2 * dpr, 0, 7); c.fill(); });
      for (let i = sp.length - 1; i >= 0; i--) { const s = sp[i]; s.x += s.vx * k; s.y += s.vy * k; s.vy += .03 * dpr * k; s.l -= .018 * k; if (s.l <= 0) { sp.splice(i, 1); continue; }
        c.fillStyle = `rgba(160,255,245,${s.l})`; c.shadowColor = '#7FF6E8'; c.shadowBlur = 8 * dpr; c.beginPath(); c.arc(s.x, s.y, 1.8 * dpr * s.l + .5, 0, 7); c.fill(); c.shadowBlur = 0; } }
    raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
};

export function game(k, root, ctx) { return (G[k] || G.schublade)(root, ctx); }
export const GAME_CSS = `
.gsvg{display:block;width:100%;height:auto;border-radius:10px;box-shadow:0 10px 24px -14px rgba(0,0,0,.5);user-select:none;-webkit-user-select:none}
.gbar{height:8px;border-radius:8px;background:var(--line);margin:12px 6px 0;overflow:hidden}
.gfill{height:100%;width:0;background:var(--c);border-radius:8px;transition:width .2s}
.gstat{text-align:center;font-style:italic;margin:10px 0 0;min-height:2.6em;color:var(--ink2)}
.los{position:relative;aspect-ratio:4/3;border-radius:6px;overflow:hidden;background:#F6E9C9;border:18px solid #C8342C;box-shadow:0 12px 24px -14px rgba(0,0,0,.5)}
.los-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#C8342C}
.los-c{font-family:'Noto Serif CJK SC','Songti SC',serif;font-size:4.2rem;line-height:1}
.los-t{font-family:var(--disp);font-size:1rem;margin-top:6px}.los-t small{font-family:var(--serif);font-style:italic;font-size:.95rem;color:#8a3a2a}
.los canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.kommode{display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#8B5A3C;padding:14px;border-radius:8px;box-shadow:inset 0 0 0 4px #6B3E24,0 14px 24px -16px rgba(0,0,0,.6)}
.lade{position:relative;min-height:72px;background:#B07A4E;border-radius:4px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.15);display:grid;place-items:center;transition:transform .3s,background .3s}
.knauf{width:16px;height:16px;border-radius:50%;background:#E3B23B;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
.lade.auf{background:#F4E9D2;transform:translateY(4px);padding:8px}
.fund{font-style:italic;font-size:.92rem;line-height:1.25;color:var(--ink)}
.flagpick{display:flex;justify-content:center;gap:2px;flex-wrap:nowrap;margin-top:12px}
.fpick{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:var(--disp);font-size:.66rem;letter-spacing:.04em;padding:6px 0;min-width:0;min-height:64px}
.fpick span{width:36px;height:42px;background:var(--fc);border:1px solid rgba(0,0,0,.2);box-shadow:0 4px 8px -4px rgba(0,0,0,.4)}
.fpick:disabled{opacity:.2}.fpick.nope{animation:shake .4s}
.tajbox{position:relative;border-radius:10px;overflow:hidden;box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}
.tajbox svg{display:block;width:100%;height:auto}.gtaj .tajsunfix{display:none}
.tajbox .tajsky{transition:fill .3s}.tajsun{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;box-shadow:0 0 30px 12px rgba(255,240,200,.6);pointer-events:none}
.sunslide{width:100%;margin:16px 0 4px;accent-color:var(--c);height:44px;-webkit-appearance:none;appearance:none;background:transparent}
.sunslide::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#A9BCE0,#FFF3C8,#F09A6A)}
.sunslide::-webkit-slider-thumb{-webkit-appearance:none;width:36px;height:36px;margin-top:-15px;border-radius:50%;background:radial-gradient(circle,#FFF3C8 55%,#F6D98A);box-shadow:0 0 0 2px #E3A93B,0 3px 8px rgba(0,0,0,.3)}
.sunslide::-moz-range-thumb{width:36px;height:36px;border-radius:50%;background:#FFF3C8;border:2px solid #E3A93B}
.tajlab{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--disp);letter-spacing:.08em}.tajlab .small{font-family:var(--serif);font-style:italic;letter-spacing:0}
.lgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:#1A2450;padding:18px 10px;border-radius:12px}
.lat svg{width:100%;height:auto;display:block;opacity:.45;transition:opacity .15s,transform .15s}
.lat .lglow{opacity:0;transition:opacity .15s}.lat.on svg{opacity:1;transform:scale(1.08)}.lat.on .lglow{opacity:.35}
.pbox{position:relative;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#0C2A3A}
.pbox canvas{width:100%;height:100%;display:block;touch-action:none}
.pcap{position:absolute;left:0;right:0;top:12px;text-align:center;color:#CFE9F0;font-style:italic;pointer-events:none}
`;
