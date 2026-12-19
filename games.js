/* ====================================================================
   Pauli-Express · kleine Spiele, eins pro Waggon
   game(key, root, ctx) baut das Spiel in root; ctx.win() lochst das Feld,
   ctx.tone(f) spielt einen Ton, ctx.buzz(ms) vibriert.
   Rückgabe: Aufräumfunktion.
   ==================================================================== */
import { scene, pauli } from './scenes.js';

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
    <circle id="near" r="44" fill="#DDF8FF" opacity="0"/>
    <g id="tt"><g transform="scale(1.2)"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#5E7F4E"/><path d="M-8 -6 l8 -3 l8 3 l0 7 l-8 3 l-8 -3z" fill="#7C9A5E" stroke="#4A633C"/><ellipse cx="20" cy="0" rx="6" ry="4" fill="#8DA66A"/><circle cx="23" cy="-1" r=".9" fill="#222"/><g class="a-fin" style="transform-origin:4px -8px"><path d="M4 -8 q6 -12 16 -14 q-4 8 -12 15z" fill="#8DA66A"/></g><g class="a-fin" style="transform-origin:4px 8px;animation-direction:alternate-reverse"><path d="M4 8 q6 12 16 14 q-4 -8 -12 -15z" fill="#8DA66A"/></g></g></g>
    <g id="me">${pauli(0, 18, .62, false)}<rect x="-5" y="-6" width="10" height="4" rx="2" fill="#2F5D62"/></g>
    <g id="bub"></g></svg>
    <div class="gbar"><div class="gfill" id="gf"></div></div><p class="gstat" id="gs">Leg den Finger ins Wasser.</p>`;
  const svg = root.querySelector('svg'), tt = root.querySelector('#tt'), me = root.querySelector('#me'), near = root.querySelector('#near');
  let mx = 60, my = 150, tx = 0, ty = 0, on = false, got = 0, done = false, raf, t0 = performance.now(), last = t0, lastMin = 0;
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
    me.setAttribute('transform', `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
    near.setAttribute('cx', tx); near.setAttribute('cy', ty);
    const d = Math.hypot(mx - tx, my - ty), close = on && d < 46;
    near.setAttribute('opacity', close ? .22 : 0);
    if (close && !done) { got += dt; const m = Math.floor(got / NEED * 5); if (m > lastMin) { lastMin = m; ctx.tone(520 + m * 80); ctx.buzz(8); } }
    root.querySelector('#gf').style.width = Math.min(100, got / NEED * 100) + '%';
    root.querySelector('#gs').textContent = done ? 'Fünf ganze Minuten.' : got ? `Seite an Seite: ${Math.min(5, Math.floor(got / NEED * 5))} von 5 Minuten` : 'Leg den Finger ins Wasser und schwimm mit.';
    if (!done && got >= NEED) { done = true; ctx.win(); }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
};

/* II · Die Bambusbrücke bauen */
G.bruecke = (root, ctx) => {
  const N = 6, gw = 40, x0 = 40;
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 220">
    <rect width="320" height="220" fill="#CFE3D2"/><circle cx="270" cy="40" r="18" fill="#F6D98A"/>
    <path d="M0 80 q60 -24 110 -6 q50 -20 100 0 q50 -20 110 6 V220 H0z" fill="#9CBFA0"/>
    <rect y="120" width="320" height="100" fill="#B8D58C"/>${range(6).map(i => `<path d="M-10 ${132 + i * 15} q170 -6 340 2" stroke="#8DB46A" stroke-width="1.4" fill="none"/>`).join('')}
    <rect x="0" y="146" width="${x0}" height="8" fill="#C9A45C"/><rect x="${x0 + N * gw}" y="146" width="${320 - x0 - N * gw}" height="8" fill="#C9A45C"/>
    ${range(N + 1).map(i => `<path d="M${x0 + i * gw} 146 v28" stroke="#A9843F" stroke-width="3"/>`).join('')}
    <g id="placed"></g><g id="fall"></g>
    <line id="rope" x1="160" y1="0" x2="160" y2="60" stroke="#7A5A3A" stroke-width="1.2"/>
    <g id="plank"><rect x="-${gw / 2}" y="-4" width="${gw}" height="8" rx="2" fill="#D9B46A" stroke="#A9843F"/></g>
    <rect id="target" x="${x0}" y="144" width="${gw}" height="12" fill="none" stroke="#fff" stroke-dasharray="3 3" stroke-width="1.4"/>
    <g id="walker">${pauli(0, 0, .62)}</g></svg>
    <p class="gstat" id="gs">0 von ${N} Planken liegen.</p>`;
  const $ = s => root.querySelector(s); let k = 0, t0 = performance.now(), raf, px = 160, busy = false, wx = 20;
  const loop = now => {
    const t = (now - t0) / 1000;
    if (!busy) { px = 160 + Math.sin(t * (1.3 + k * .12)) * 125; $('#plank').setAttribute('transform', `translate(${px.toFixed(1)} 64)`); $('#rope').setAttribute('x1', 160); $('#rope').setAttribute('x2', px.toFixed(1)); }
    wx += ((k ? x0 + k * gw - gw / 2 : 20) - wx) * .06; $('#walker').setAttribute('transform', `translate(${wx.toFixed(1)} 146)`);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const tap = () => {
    if (busy || k >= N) return; busy = true;
    const cx = x0 + k * gw + gw / 2, ok = Math.abs(px - cx) < 17;
    const p = $('#plank'); p.style.transition = 'transform .35s cubic-bezier(.5,0,.8,.6)';
    if (ok) { p.setAttribute('transform', `translate(${cx} 150)`); ctx.tone(440 + k * 60); ctx.buzz(10);
      setTimeout(() => { $('#placed').insertAdjacentHTML('beforeend', `<rect x="${cx - gw / 2}" y="146" width="${gw}" height="8" fill="#D9B46A" stroke="#A9843F"/>`); k++;
        $('#target').setAttribute('x', x0 + k * gw); if (k >= N) { $('#target').remove(); $('#gs').textContent = 'Einen Kilometer durch die Reisfelder.'; ctx.win(); } else $('#gs').textContent = `${k} von ${N} Planken liegen.`;
        p.style.transition = ''; busy = false; }, 380); }
    else { p.setAttribute('transform', `translate(${px.toFixed(1)} 240) rotate(40)`); ctx.tone(180); ctx.buzz(40); $('#gs').textContent = 'Plumps, in den Reis. Neue Planke!';
      setTimeout(() => { p.style.transition = ''; busy = false; }, 500); }
  };
  root.querySelector('svg').addEventListener('pointerdown', tap);
  return () => cancelAnimationFrame(raf);
};

/* III · Das Glückspapier freirubbeln */
G.los = (root, ctx) => {
  root.innerHTML = `<div class="los"><div class="los-in">
      <div class="los-c">萬</div><div class="los-t">Weiß wie Porzellan.<br><small>Ein Strand für dich allein,<br>am Ende einer Palmenallee.</small></div></div>
    <canvas id="lc"></canvas></div><p class="gstat" id="gs">Mit dem Finger über das Gold streichen.</p>`;
  const cv = root.querySelector('#lc'), box = root.querySelector('.los'); let done = false, cnt = 0;
  const setup = () => {
    const r = box.getBoundingClientRect(), dpr = devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const g = c.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, '#F3D27A'); g.addColorStop(.45, '#C9A24A'); g.addColorStop(.55, '#EFE6C8'); g.addColorStop(1, '#B7922F');
    c.fillStyle = g; c.fillRect(0, 0, r.width, r.height);
    c.fillStyle = 'rgba(160,110,30,.35)'; c.font = `${r.width * .5}px 'Noto Serif CJK SC',serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', r.width / 2, r.height / 2);
    c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = 34; return c;
  };
  let c = null, lx = null, ly = null;
  requestAnimationFrame(() => c = setup());
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); [lx, ly] = pos(e); });
  cv.addEventListener('pointermove', e => { if (lx == null || !c) return; const [x, y] = pos(e); c.beginPath(); c.moveTo(lx, ly); c.lineTo(x, y); c.stroke(); lx = x; ly = y;
    if (++cnt % 12 === 0 && !done) { ctx.buzz(4); const d = c.getImageData(0, 0, cv.width, cv.height).data; let clear = 0; for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
      const frac = clear / (d.length / 64); if (frac > .5) { done = true; cv.style.transition = 'opacity .8s'; cv.style.opacity = 0; root.querySelector('#gs').textContent = 'Glück gehabt.'; ctx.win(); } } });
  cv.addEventListener('pointerup', () => lx = null);
  return () => {};
};

/* IV · In der Schublade suchen */
G.schublade = (root, ctx) => {
  const items = ['Eine Briefmarke aus Laos, ohne Brief.', 'Sand aus Don Det.', 'Ein Busticket nach Vientiane.', 'Ein einzelner Knopf.', 'Eine Postkarte aus Bagan, nie geschrieben.', 'Ein Zettel: „Vielleicht taucht er irgendwann auf.“'];
  root.innerHTML = `<div class="kommode">${items.map((_, i) => `<button class="lade" data-i="${i}"><span class="knauf"></span></button>`).join('')}</div><p class="gstat" id="gs">Sechs Schubladen. Irgendwo muss er doch sein.</p>`;
  const open = new Set();
  root.querySelector('.kommode').addEventListener('click', e => { const b = e.target.closest('.lade'); if (!b || open.has(b.dataset.i)) return;
    open.add(b.dataset.i); b.classList.add('auf'); b.innerHTML = `<span class="fund">${items[b.dataset.i]}</span>`; ctx.tone(300 + open.size * 50); ctx.buzz(10);
    root.querySelector('#gs').textContent = open.size < items.length ? `${open.size} von ${items.length} Schubladen offen.` : 'Kein Brief. Aber der Waggon fährt trotzdem mit.';
    if (open.size === items.length) ctx.win(); });
  return () => {};
};

/* V · Gebetsfahnen in der richtigen Reihenfolge */
G.fahnen = (root, ctx) => {
  const F = [['#3B6FB6', 'Blau', 'Himmel'], ['#F4F1E8', 'Weiß', 'Luft und Wind'], ['#C2453A', 'Rot', 'Feuer'], ['#3E8B5A', 'Grün', 'Wasser'], ['#E3B23B', 'Gelb', 'Erde']];
  const order = [3, 0, 4, 2, 1];
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 170"><rect width="320" height="170" fill="#BFDCEC"/>
      <path d="M0 120 L60 70 L95 96 L130 60 L160 26 L190 60 L225 96 L260 70 L320 120z" fill="#8C9AB4"/><path d="M130 60 L160 26 L190 60 L176 54 L164 62 L150 52z" fill="#FBF6EC"/>
      <path d="M0 140 q160 -20 320 0 V170 H0z" fill="#5E7A5A"/><path d="M14 34 Q160 74 306 34" stroke="#8a7a68" stroke-width="1" fill="none"/><g id="hung"></g></svg>
    <div class="flagpick">${order.map(i => `<button class="fpick" data-c="${i}" style="--fc:${F[i][0]}" aria-label="${F[i][1]}"><span></span>${F[i][1]}</button>`).join('')}</div>
    <p class="gstat" id="gs">Häng die fünf Farben auf, von links nach rechts. Du kennst die Reihenfolge vom Trek.</p>`;
  let k = 0;
  root.querySelector('.flagpick').addEventListener('click', e => { const b = e.target.closest('.fpick'); if (!b || b.disabled) return; const c = +b.dataset.c;
    if (c === k) { b.disabled = true; const pts = [40, 100, 160, 220, 280]; const x = pts[k], y = 34 + 40 * (1 - Math.pow((x - 160) / 146, 2)) * .5 + 6;
      root.querySelector('#hung').insertAdjacentHTML('beforeend', `<g class="a-flag" style="transform-origin:${x}px ${y.toFixed(0)}px;transform-box:view-box"><rect x="${x - 14}" y="${y.toFixed(0)}" width="28" height="34" fill="${F[c][0]}" stroke="#8a7a68" stroke-width=".6"/></g>`);
      ctx.tone(392 + k * 66); ctx.buzz(10); k++; root.querySelector('#gs').textContent = `${F[c][1]} steht für ${F[c][2]}.` + (k === 5 ? ' Jetzt flattern sie.' : '');
      if (k === 5) ctx.win(); }
    else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); ctx.buzz(40); ctx.tone(170); root.querySelector('#gs').textContent = k === 0 ? 'Fang mit dem Himmel an.' : `Nach ${F[k - 1][1]} kommt etwas anderes.`; } });
  return () => {};
};

/* VI · Der Taj Mahal im Tageslauf */
G.taj = (root, ctx) => {
  root.innerHTML = `<div class="tajbox">${scene('taj', 'gtaj')}<div class="tajsun"></div></div>
    <input type="range" min="0" max="100" value="5" class="sunslide" aria-label="Tageszeit">
    <div class="tajlab"><span id="tl">Morgens</span><span id="tt" class="small"></span></div>
    <p class="gstat" id="gs">Schieb die Sonne über den Himmel. Du hast ihn morgens und abends gesehen.</p>`;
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
  const next = () => { seq = []; for (let k = 0; k < ROUNDS[round]; k++) seq.push(Math.floor(Math.random() * 6)); play(); };
  root.querySelector('#lgo').addEventListener('click', e => { e.target.remove(); next(); });
  root.querySelector('.lgrid').addEventListener('click', e => { const b = e.target.closest('.lat'); if (!b || lock) return; const i = +b.dataset.i; flash(i, 250);
    if (i !== seq[inp]) { lock = true; ctx.buzz(60); root.querySelector('#gs').textContent = 'Fast. Noch einmal.'; setTimeout(play, 900); return; }
    if (++inp === seq.length) { lock = true; round++; ctx.buzz(15);
      if (round === 3) { L.forEach((l, k) => setTimeout(() => l.classList.add('on'), k * 90)); root.querySelector('#gs').textContent = 'Die ganze Stadt leuchtet.'; ctx.win(); }
      else setTimeout(next, 900); } });
  return () => { alive = false; };
};

/* VIII · Das Pferderennen von Bac Ha */
G.rennen = (root, ctx) => {
  root.innerHTML = `<svg class="gsvg" viewBox="0 0 320 170"><rect width="320" height="170" fill="#BFE0EA"/><path d="M0 60 L60 30 L120 50 L170 20 L240 50 L320 34 V70 H0z" fill="#8FB08A"/>
      ${range(32).map(i => `<circle cx="${5 + i * 10}" cy="${66 + (i % 2) * 3}" r="3" fill="${['#E7A1A8', '#7FB5AC', '#E3A93B', '#C9443A', '#4E7FB8'][i % 5]}"/>`).join('')}
      <rect y="72" width="320" height="98" fill="#C9A27A"/>${range(4).map(i => `<path d="M0 ${92 + i * 24} H320" stroke="#E8D4B4" stroke-width="1" stroke-dasharray="4 6"/>`).join('')}
      <path d="M296 76 V170" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>
      ${range(4).map(i => `<g id="p${i}"><g class="flipper"><g class="a-gallop"><path d="M-12 -12 q2 -6 10 -6 h8 l5 -6 l4 1 l1 6 l-4 1 l-3 4 v6 l3 8 h-2 l-4 -7 h-10 l-4 7 h-2 l2 -8 q-4 -2 -4 -6z" fill="${['#8B5A3C', '#C9A27A', '#5B3A26', '#9A6B44'][i]}"/><path d="M-2 -18 l-1 -8 h6 l1 8z" fill="${['#4E7FB8', '#C9443A', '#E3A93B', '#7FB5AC'][i]}"/><circle cx="1" cy="-29" r="3" fill="#7a5a40"/></g></g>${i === 0 ? '<text y="-36" text-anchor="middle" font-size="8" fill="#1F4E5A" font-family="Playfair Display SC,serif">du</text>' : ''}</g>`).join('')}</svg>
    <div class="center"><button class="btn" id="hop">Hü!</button></div><p class="gstat" id="gs">Tippe schnell auf „Hü!“. Dein Pony ist das mit dem blauen Reiter.</p>`;
  const P = range(4).map(i => ({ x: 20, y: 96 + i * 22, dir: 1, v: 0, turn: 0, done: false }));
  let raf, last = performance.now(), fin = [], started = false, over = false;
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now;
    P.forEach((p, i) => { if (p.done) return;
      if (started && Math.random() < (i ? .006 : .004) && !p.turn) { p.turn = 1.1 + Math.random(); if (!i) { root.querySelector('#gs').textContent = 'Falsche Richtung!'; ctx.tone(220); } }
      if (p.turn) { p.turn -= dt; p.dir = -1; if (p.turn <= 0) { p.turn = 0; p.dir = 1; } }
      if (i && started) p.v = 30 + 12 * Math.sin(now / 700 + i);
      p.x = clamp(p.x + p.v * p.dir * dt, 10, 300); if (!i) p.v *= .94;
      if (p.x >= 296) { p.done = true; fin.push(i); if (!i) end(); }
      const g = root.querySelector('#p' + i); g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y})`); g.querySelector('.flipper').setAttribute('transform', p.dir < 0 ? 'scale(-1 1)' : ''); });
    raf = requestAnimationFrame(loop); };
  const end = () => { if (over) return; over = true; const place = fin.indexOf(0) + 1;
    root.querySelector('#gs').textContent = (place === 1 ? 'Erster Platz! ' : `Platz ${place}. `) + 'Eine einzige Lachnummer, und alle amüsieren sich prächtig.'; ctx.win(); root.querySelector('#hop').disabled = true; };
  root.querySelector('#hop').addEventListener('pointerdown', e => { e.preventDefault(); started = true; P[0].v = Math.min(90, P[0].v + 22); ctx.buzz(6); if (P[0].dir > 0 && root.querySelector('#gs').textContent === 'Falsche Richtung!') root.querySelector('#gs').textContent = 'Weiter!'; });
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
  const loop = t => { if (W) { c.fillStyle = 'rgba(10,22,38,.35)'; c.fillRect(0, 0, W, H);
      const g = c.createLinearGradient(0, 0, 0, H * .42); g.addColorStop(0, '#0E1528'); g.addColorStop(1, '#1C2A48'); c.fillStyle = g; c.fillRect(0, 0, W, H * .42);
      c.fillStyle = '#F6EBC8'; c.beginPath(); c.arc(W * .8, H * .14, 10 * dpr, 0, 7); c.fill();
      amb.forEach(a => { const o = .3 + .3 * Math.sin(t / 600 + a.p); c.fillStyle = `rgba(127,246,232,${o})`; c.beginPath(); c.arc(a.x * W, a.y * H, 1.2 * dpr, 0, 7); c.fill(); });
      for (let i = sp.length - 1; i >= 0; i--) { const s = sp[i]; s.x += s.vx; s.y += s.vy; s.vy += .03 * dpr; s.l -= .018; if (s.l <= 0) { sp.splice(i, 1); continue; }
        c.fillStyle = `rgba(160,255,245,${s.l})`; c.shadowColor = '#7FF6E8'; c.shadowBlur = 8 * dpr; c.beginPath(); c.arc(s.x, s.y, 1.8 * dpr * s.l + .5, 0, 7); c.fill(); c.shadowBlur = 0; } }
    raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
};

export function game(k, root, ctx) { return (G[k] || G.schublade)(root, ctx); }
export const GAME_CSS = `
.gsvg{display:block;width:100%;height:auto;border-radius:10px;box-shadow:0 10px 24px -14px rgba(0,0,0,.5);user-select:none;-webkit-user-select:none}
.gbar{height:8px;border-radius:8px;background:rgba(0,0,0,.08);margin:12px 6px 0;overflow:hidden}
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
.flagpick{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:12px}
.fpick{display:flex;flex-direction:column;align-items:center;gap:4px;font-family:var(--disp);font-size:.62rem;letter-spacing:.1em;padding:6px 4px;min-width:54px}
.fpick span{width:36px;height:42px;background:var(--fc);border:1px solid rgba(0,0,0,.2);box-shadow:0 4px 8px -4px rgba(0,0,0,.4)}
.fpick:disabled{opacity:.2}.fpick.nope{animation:shake .4s}
.tajbox{position:relative;border-radius:10px;overflow:hidden;box-shadow:0 10px 24px -14px rgba(0,0,0,.5)}
.tajbox svg{display:block;width:100%;height:auto}.gtaj .tajsunfix{display:none}
.tajbox .tajsky{transition:fill .3s}.tajsun{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;box-shadow:0 0 30px 12px rgba(255,240,200,.6);pointer-events:none}
.sunslide{width:100%;margin:16px 0 4px;accent-color:var(--c);height:30px}
.tajlab{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--disp);letter-spacing:.08em}.tajlab .small{font-family:var(--serif);font-style:italic;letter-spacing:0}
.lgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;background:#1A2450;padding:18px 10px;border-radius:12px}
.lat svg{width:100%;height:auto;display:block;opacity:.45;transition:opacity .15s,transform .15s}
.lat .lglow{opacity:0;transition:opacity .15s}.lat.on svg{opacity:1;transform:scale(1.08)}.lat.on .lglow{opacity:.35}
.pbox{position:relative;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#0C2A3A}
.pbox canvas{width:100%;height:100%;display:block;touch-action:none}
.pcap{position:absolute;left:0;right:0;top:12px;text-align:center;color:#CFE9F0;font-style:italic;pointer-events:none}
`;
