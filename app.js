/* ====================================================================
   Pauli-Express – deine Reisebriefe 2016/17.
   Inhalte liegen verschlüsselt in data/briefe.txt und werden mit der
   Antwort der Fahrkartenkontrolle entschlüsselt.
   ==================================================================== */
import { scene, SCENE_CSS } from './scenes.js';
import { paperHtml, drawDrawings, gewitter } from './papers.js';
import { game, GAME_CSS } from './games.js';

const SALT = 'paulina-express-2016-17', ITER = 150000;
const KEY = 'paulina-express-v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
$('#scenecss').textContent = SCENE_CSS + GAME_CSS;

/* ---------- Zustand ---------- */
let S = { a: null, read: {}, won: {}, pos: {}, sv: {}, intro: false, sound: true, theme: 'auto', tab: 'zug', mode: 'lese', last: null };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
S.won = S.won || {}; S.pos = S.pos || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let D = null;

/* ---------- Thema ---------- */
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name=theme-color]').content = dark ? '#141A26' : '#1F4E5A';
}
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* ---------- Krypto ---------- */
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z]/g, '').replace(/y/g, 'i').replace(/ie$/, 'i').replace(/(.)\1+/g, '$1');
async function deriveKey(ans) {
  const te = new TextEncoder();
  const mat = await crypto.subtle.importKey('raw', te.encode(ans), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode(SALT), iterations: ITER, hash: 'SHA-256' }, mat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}
async function fetchBin(path) {
  const r = await fetch(path); if (!r.ok) throw new Error('fetch');
  const b = atob((await r.text()).trim()); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer;
}

/* ---------- Ton ---------- */
let AC = null;
function ac() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
function whistle() {
  if (!S.sound) return; const c = ac(), t = c.currentTime;
  [[587, 0], [740, 0], [880, .04]].forEach(([fr, d]) => {
    const o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain();
    o.type = 'triangle'; o.frequency.value = fr; v.frequency.value = 6; vg.gain.value = 6; v.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.06, t + d + .08); g.gain.setValueAtTime(.06, t + .7); g.gain.exponentialRampToValueAtTime(.0001, t + 1.3);
    o.connect(g).connect(c.destination); o.start(t + d); v.start(t + d); o.stop(t + 1.4); v.stop(t + 1.4);
  });
}
function thunk() {
  if (!S.sound) return; const c = ac(), t = c.currentTime;
  const len = c.sampleRate * .12, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  fl.type = 'lowpass'; fl.frequency.value = 900; g.gain.value = .5; s.buffer = b; s.connect(fl).connect(g).connect(c.destination); s.start(t);
  const o = c.createOscillator(), og = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + .15);
  og.gain.setValueAtTime(.3, t); og.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(og).connect(c.destination); o.start(t); o.stop(t + .2);
}
function chime() {
  if (!S.sound) return; const c = ac(), t = c.currentTime;
  [1046, 1318, 1568].forEach((fr, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t + i * .07); g.gain.linearRampToValueAtTime(.05, t + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.0001, t + i * .07 + .6);
    o.connect(g).connect(c.destination); o.start(t + i * .07); o.stop(t + i * .07 + .7); });
}
function tone(fr, vol = .06) {
  if (!S.sound) return; const c = ac(), t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + .5);
}
function chug() {
  if (!S.sound) return; const c = ac(), t = c.currentTime;
  for (let k = 0; k < 4; k++) { const len = c.sampleRate * .07, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); fl.type = 'bandpass'; fl.frequency.value = 500; g.gain.value = .12 * (k % 2 ? .6 : 1);
    s.buffer = b; s.connect(fl).connect(g).connect(c.destination); s.start(t + k * .11); }
}
const buzz = ms => { try { navigator.vibrate?.(ms); } catch (e) {} };
function sndIcon() {
  $('#sndico').innerHTML = S.sound ? '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/>' : '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>';
}

/* ---------- Hilfen ---------- */
const L = id => D.letters.find(l => l.id === id);
const readable = () => D.letters.filter(l => !l.verschollen);
const svList = () => D.letters.flatMap(l => (l.souvenirs || []).map((s, k) => ({ ...s, id: `${l.id}-${k}`, l })));
const PAPER = { b1: 'praege', b2: 'graublau', b3: 'gluecks', b5: 'rosa' };
const SHORT = { b1: 'Schildkröte', b2: 'Bambusbrücke', b3: 'Porzellanstrand', b4: 'Fahrplan', b5: 'Masala-Tee', b6: 'Taj Mahal', b7: 'Laternen', b8: 'Pferderennen', b9: 'Plankton' };
const MARKE = { b1: 'Indonesien', b2: 'Thailand', b3: 'Myanmar', b4: 'Laos', b5: 'Nepal', b6: 'Indien', b7: 'Sri Lanka', b8: 'Vietnam', b9: 'Kambodscha' };
const YEAR = { b1: '2016', b2: '2016', b3: '2017', b4: '2017', b5: '2017', b6: '2017', b7: '2017', b8: '2017', b9: '2017' };
function toast(t, h = '') {
  let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.append(el); }
  el.innerHTML = (h ? `<span class="caps">${esc(h)}</span>` : '') + esc(t); el.classList.add('on');
  el.onclick = () => el.classList.remove('on'); el.classList.toggle('top', !!$('#abteil.open'));
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 3000 + 40 * (t.length + h.length));
}
const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6"/></svg>',
  brief: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3 7l9 7 9-7"/></svg>',
  loc: '<svg viewBox="0 0 28 18"><rect x="2" y="3" width="20" height="10" rx="2" fill="#FBF4E4"/><rect x="20" y="1" width="5" height="12" rx="1" fill="#FBF4E4"/><circle cx="7" cy="15" r="2.4" fill="#2A2630"/><circle cx="17" cy="15" r="2.4" fill="#2A2630"/><rect x="5" y="5" width="5" height="4" fill="#E3A93B"/><rect x="12" y="5" width="5" height="4" fill="#E3A93B"/></svg>',
};
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const film = (src, k, a, b) => `<div class="film"><div class="fr">${scene(k)}${RM() ? '' : `<video src="${src}" autoplay muted playsinline preload="auto" onplaying="this.classList.add('on')" onended="this.classList.remove('on')" onerror="this.remove()"></video>`}</div><div class="cap"><span>${esc(a)}</span><span>${esc(b)}</span></div></div>`;

/* ---------- Kontrolle ---------- */
async function tryUnlock(ans, silent) {
  const a = norm(ans || ''); if (!a) return false;
  try {
    const key = await deriveKey(a); const buf = await fetchBin('data/briefe.txt');
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
    D = JSON.parse(new TextDecoder().decode(plain)); S.a = a; save(); return true;
  } catch (e) { if (!silent) console.warn(e); return false; }
}
if (navigator.standalone) document.documentElement.classList.add('standalone');
let gateFails = 0;
async function gateGo() {
  const btn = $('#go'); btn.disabled = true; $('#hint').textContent = ''; btn.textContent = 'Wird gelocht …';
  const ok = await tryUnlock($('#ans').value); btn.disabled = false; btn.textContent = 'Fahrkarte lochen';
  if (!ok) { $('#ticket').classList.remove('shake'); void $('#ticket').offsetWidth; $('#ticket').classList.add('shake'); buzz(80);
    gateFails++; $('#hint').textContent = ['Leider nein. Kleiner Tipp: Der Name fängt mit F an.', 'Fast. Er hat sechs Buchstaben: F _ _ _ _ y.', 'Noch ein Tipp: Fre… und dann ein Spitzname.'][Math.min(2, gateFails - 1)]; return; }
  $('#punch').classList.add('on'); thunk(); buzz(30); setTimeout(() => $('#gate').classList.add('leaving'), 420); setTimeout(start, 820);
}
$('#go').addEventListener('click', gateGo);
const cyFix = () => { const c = $('#ticket .cut'); if (c) $('#ticket').style.setProperty('--cy', (c.offsetTop + 1) + 'px'); }; cyFix(); addEventListener('resize', cyFix); document.fonts?.ready.then(cyFix);
$('#ans').addEventListener('keydown', e => { if (e.key === 'Enter') gateGo(); });

/* ---------- Start ---------- */
function start(resume) {
  $('#gate').classList.add('hidden');
  if (!S.intro) showIntro(0); else openApp(resume);
  navigator.serviceWorker?.controller?.postMessage({ type: 'prefetch' });
}
function showIntro(step) {
  const el = $('#intro'); el.classList.remove('hidden');
  const W = D.widmung, P = D.prolog, hasW = W.text && !W.text.includes('PLATZHALTER');
  if (step === 0 && !hasW) step = 1;
  if (step === 0) {
    el.innerHTML = `<div><div class="paperbox air" style="padding:34px 26px 28px"><div class="caps center" style="color:var(--red)">Luftpost</div>
      <h3 style="font-size:1.5rem;margin:12px 0 14px">${esc(W.titel)}</h3><p>${esc(W.text)}</p><p style="text-align:right;font-style:italic;margin-top:12px">${esc(W.gruss)}</p>
      <div class="center" style="margin-top:22px"><button class="btn" data-act="intro1">Weiter</button></div></div></div>`;
  } else {
    el.innerHTML = `<div>${film('film/prolog.mp4', 'abfahrt', 'Prolog', 'Berlin 2016')}
      <div class="paperbox" style="margin-top:22px"><div class="caps center" style="color:var(--ink3)">Prolog</div><h3 style="font-size:1.4rem">${esc(P.titel)}</h3><p>${esc(P.text)}</p>
      <div class="introgo"><button class="btn" data-act="board">Einsteigen</button></div></div></div>`;
  }
}
function openApp(resume) {
  $('#intro').classList.add('hidden'); $('#intro').innerHTML = ''; $('#app').classList.remove('hidden'); $('#tabs').classList.remove('hidden');
  sndIcon(); render(); easterEggs();
  const lid = S.last, lt = lid && L(lid);
  if (resume && lt && !S.read[lid] && (S.cur?.[lid] ?? S.pos[lid] ?? 0) > 0) { requestAnimationFrame(() => $(`.wg[data-open="${lid}"]`)?.scrollIntoView({ block: 'center' })); setTimeout(() => { openLetter(lid, { quiet: true }); toast(`Hier warst du stehen geblieben.`, `Waggon ${lt.nr}`); }, 500); }
}

/* ---------- Ansichten ---------- */
let IO = null;
function render() {
  $$('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === S.tab));
  const m = $('#main');
  m.innerHTML = ({ zug: vZug, karte: vKarte, koffer: vKoffer, suche: vSuche })[S.tab]();
  if (S.tab === 'karte') drawMap();
  if (S.tab === 'suche') { const i = $('#q'); i.value = S.q || ''; i.addEventListener('input', () => { S.q = i.value; doSearch(); }); doSearch(); }
  pauseOffscreen(m);
}
function pauseOffscreen(root) {
  IO?.disconnect(); if (!('IntersectionObserver' in window)) return;
  IO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('paused', !e.isIntersecting)), { rootMargin: '80px' });
  $$('.win, .film .fr', root).forEach(w => IO.observe(w));
}
function fahrkarte() {
  const n = Object.keys(S.won).filter(k => L(k)).length;
  return `<div class="fk" id="fk"><div class="hd"><b>Deine Fahrkarte</b><span class="caps" style="color:#8C8172">${n} von 9 gelocht</span></div>
    <div class="grid">${D.letters.map(l => `<button class="f ${S.won[l.id] ? 'on' : ''} ${freshWin === l.id ? 'new' : ''}" style="--c:${l.farbe}" data-field="${l.id}"><span class="n">${l.nr}</span><span class="hole"></span><span class="w">${esc(SHORT[l.id])}</span></button>`).join('')}</div>
    <p class="foot">${n === 9 ? 'Alle Felder gelocht. Gute Reise!' : 'Jeder Waggon hat ein kleines Spiel. Wer es schafft, locht ein Feld.'}</p></div>`;
}
function vZug() {
  const nxt = D.letters.find(l => !l.verschollen && !S.read[l.id]);
  let h = `<div class="view"><div class="hero">
    <h2>Der Pauli&#8209;Express</h2><p>Deine Briefe an mich<br>Oktober 2016 bis August 2017</p>
    ${nxt ? `<div class="center" style="margin-top:14px"><button class="btn" data-open="${nxt.id}">${S.pos[nxt.id] != null ? 'Weiter in' : 'Einsteigen in'} Waggon ${nxt.nr} ›</button></div>` : ''}</div>
    ${fahrkarte()}
    <details class="paperbox air prolog"><summary><h3>${esc(D.prolog.titel)}</h3><span class="small">Der Prolog, noch einmal</span></summary><div class="frame" style="margin:12px 0">${scene('abfahrt')}</div><p>${esc(D.prolog.text)}</p></details>`;
  D.letters.forEach(l => {
    const pos = S.pos[l.id], started = pos != null && !S.read[l.id];
    h += `<div class="coupling"><i></i></div>
    <button class="wg ${l.verschollen ? 'lost' : ''}" style="--c:${l.farbe}" data-open="${l.id}" aria-label="Waggon ${l.nr}: ${esc(l.titel)}">
      <div class="stripe a"></div><div class="stripe b"></div>
      <div class="badges">${S.won[l.id] ? '<span class="badge">gelocht</span>' : ''}${S.read[l.id] ? '<span class="badge t">gelesen</span>' : ''}</div>
      <div class="win">${scene(l.szene)}</div>
      <div class="txt"><div><div class="num">Waggon ${l.nr}</div><h3>${esc(l.titel)}</h3><div class="sub">${esc(l.land)} · ${esc(l.datum)}</div></div><span class="go">${started ? 'Weiter' : S.read[l.id] ? 'Nochmal' : 'Einsteigen'}</span></div>
      <div class="wheels"><span><i></i><i></i></span><span><i></i><i></i></span></div></button>`;
    if (D.halte[l.id]) { const H = D.halte[l.id]; h += `<div class="coupling"><i></i></div><div class="halt"><span class="caps">${esc(H.datum)}</span><b>${esc(H.titel)}</b><p>${esc(H.text)}</p></div>`; }
  });
  const E = D.epilog;
  h += `<div class="coupling"><i></i></div><i class="prellbock" aria-hidden="true"></i><div class="paperbox air endst"><h3>${esc(E.titel)}</h3><div class="ort">${esc(E.ort)}</div><p>${esc(E.text)}</p></div>
    <p class="small center" style="margin-bottom:24px"><button class="linkish" data-act="about">Über diese Abschriften und Quellen</button></p></div>`;
  return h;
}

/* ---------- Abteil: die geführte Reise ---------- */
let curL = null, curStep = 0, cleanup = null, dir = 1;
const steps = l => { const s = [{ t: 'titel' }]; l.kapitel.forEach((k, i) => { s.push({ t: 'station', i }); if (i === l.spiel.nach) s.push({ t: 'spiel' }); }); s.push({ t: 'ende' }); return s; };
const gameStep = l => steps(l).findIndex(s => s.t === 'spiel');
let peek = false;
function openLetter(id, opts = {}) {
  curL = L(id); S.last = id; peek = !!opts.peek;
  const st = steps(curL);
  curStep = opts.step != null ? opts.step : (S.read[id] ? 0 : Math.min(S.cur?.[id] ?? S.pos[id] ?? 0, st.length - 1));
  save();
  const ab = $('#abteil'); renderAbteil(); ab.classList.add('open'); ab.setAttribute('aria-hidden', 'false'); ab.scrollTop = 0;
  setTimeout(() => { if (ab.classList.contains('open')) { $('#app').classList.add('behind'); $$('#app video').forEach(v => v.pause()); } }, 480);
  document.body.style.overflow = 'hidden'; if (!opts.quiet) chug();
  if (!history.state?.ab) history.pushState({ ab: 1 }, '');
  if (opts.full) setTimeout(() => openFull(opts.page, opts.q), 350);
}
function closeLetter(pop) {
  if (!pop && history.state?.ab) { history.back(); return; }
  cleanup?.(); cleanup = null;
  const ab = $('#abteil'); ab.classList.remove('open'); ab.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; $('#app').classList.remove('behind');
  const id = curL?.id, fw = freshWin; freshWin = null; closing = false;
  setTimeout(() => { if (!ab.classList.contains('open')) { $('#abinner').innerHTML = ''; } }, 480);
  if (S.tab === 'zug' && fw) { render(); requestAnimationFrame(() => $('.fk')?.scrollIntoView({ block: 'center' })); setTimeout(thunk, 600); endst = false; return; }
  render();
  if (S.tab === 'zug' && id) { const es = endst; requestAnimationFrame(() => (es ? $('.endst') : $(`.wg[data-open="${id}"]`))?.scrollIntoView({ block: es ? 'start' : 'center' })); if (es) setTimeout(() => $('.endst')?.scrollIntoView({ block: 'start', behavior: RM() ? 'auto' : 'smooth' }), 350); } endst = false;
}
function renderAbteil() {
  const l = curL, st = steps(l), n = st.length;
  $('#abinner').innerHTML = `<div style="--c:${l.farbe};--on:${onC(l.farbe)}">
    <div class="abbar"><div class="row"><button class="backbtn" data-act="close">${ICON.back}Zum Zug</button><div class="mid">Waggon ${l.nr}</div>
      ${l.verschollen ? '<span style="width:84px"></span>' : `<button class="briefbtn" data-act="full">${ICON.brief}Brief</button>`}</div>
      <div class="rail">${st.map((s, i) => `<button data-step="${i}" style="left:${(i / (n - 1) * 100).toFixed(2)}%" aria-label="${s.t === 'station' ? esc(l.kapitel[s.i].ort) : { titel: 'Anfang', spiel: 'Spiel', ende: 'Ende' }[s.t]}"></button>`).join('')}<span class="loc"></span></div></div>
    <div class="stage" id="stage"></div></div>`;
  $('.rail .loc').innerHTML = ICON.loc;
  showStep(curStep, 0);
  const stg = $('#stage'); let sx = null, sy = 0;
  stg.addEventListener('touchstart', e => { if (e.target.closest('.nogesture,canvas,svg.gsvg,input,.los') || e.touches[0].clientX < 28 || e.touches[0].clientX > innerWidth - 28) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stg.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 60) go(curStep + (dx < 0 ? 1 : -1)); }, { passive: true });
}
function go(i) {
  const n = steps(curL).length; if (i < 0 || i >= n || i === curStep) return;
  dir = i > curStep ? 1 : -1; curStep = i; peek = false; showStep(i, dir); if (dir > 0) chug();
  $('#abteil').scrollTo({ top: 0, behavior: 'auto' });
}
function showStep(i, d) {
  cleanup?.(); cleanup = null;
  const l = curL, st = steps(l), s = st[i], n = st.length;
  if (!peek && !S.read[l.id]) { S.pos[l.id] = Math.max(S.pos[l.id] || 0, i); S.cur = S.cur || {}; S.cur[l.id] = i; }
  if (!peek && s.t === 'ende' && !S.read[l.id]) { S.read[l.id] = Date.now(); l._fresh = true; }
  save();
  const reach = S.read[l.id] ? 1e9 : Math.max(S.pos[l.id] ?? 0, peek ? -1 : i);
  $$('.rail button').forEach((b, k) => { b.classList.toggle('cur', k === i); b.classList.toggle('done', k < i && k <= reach); });
  $('.rail .loc').style.left = (i / (n - 1) * 100) + '%';
  const stg = $('#stage');
  stg.innerHTML = `<div class="step ${d < 0 ? 'back' : ''}">${stepHtml(l, s, i, n)}</div>`;
  if (s.t === 'spiel') startGame(l);
  if (s.t === 'ende') { drawMap($('#minimap'), l); if (l._fresh) { l._fresh = false; setTimeout(() => { thunk(); buzz([20, 40, 20]); }, 400); } }
  drawDrawings(stg);
}
function navrow(i, n, label) {
  return `<div class="navrow">${i > 0 ? `<button class="prev" data-step="${i - 1}" aria-label="Zurück">${ICON.prev}</button>` : '<span></span>'}
    <button class="btn" data-step="${i + 1}">${esc(label)} ›</button></div>`;
}
function stepHtml(l, s, i, n) {
  if (s.t === 'titel') {
    return `${film(`film/${l.id}.mp4`, l.szene, 'Waggon ' + l.nr, MARKE[l.id] + ' ' + YEAR[l.id])}
      <div class="ttl"><div class="caps">Waggon ${l.nr}</div><h2>${esc(l.titel)}</h2><div class="sub">${esc(l.land)} · ${esc(l.datum)}</div></div>
      <p class="lead">${esc(l.intro)}</p>
      ${l.verschollen ? '' : `<div class="facts"><b>Geschrieben</b>${esc(l.schreibort)}<br><b style="margin-top:6px">Auf</b>${esc(l.papier)}</div>`}
      ${navrow(i, n, 'Abfahrt')}<p class="swipehint">Du kannst auch nach links wischen.</p>${briefHint(l)}`;
  }
  if (s.t === 'station') {
    const k = l.kapitel[s.i], nxt = steps(l)[i + 1].t;
    return `<div class="sign"><span>${esc(k.ort)}</span></div>
      <div class="frame">${scene(k.szene)}</div>
      <p class="tell">${esc(k.text)}</p>
      ${k.zitat ? `<blockquote class="scrap p-${PAPER[l.id] || 'weiss'}"><span class="qm">„</span>${esc(k.zitat)}<span class="qm">“</span><span class="from">aus Brief ${l.nr}</span></blockquote>` : ''}
      ${k.zeichnung ? `<div class="scrapdraw">${gewitter()}</div>` : ''}
      ${navrow(i, n, nxt === 'spiel' ? 'Zum Spiel' : nxt === 'ende' ? 'Zum Ende der Strecke' : 'Weiterfahren')}`;
  }
  if (s.t === 'spiel') {
    const g = l.spiel, won = S.won[l.id];
    return `<div class="gamehead"><div class="caps" style="color:var(--c);filter:brightness(.8)">Spiel · ${esc(l.kapitel[g.nach].ort)}</div><h3>${esc(g.titel)}</h3><p>${esc(g.hilfe)}</p></div>
      <div class="gamecard nogesture" id="game"></div><div id="wonbox">${won ? wonHtml(l) : ''}</div>
      <div class="navrow">${`<button class="prev" data-step="${i - 1}" aria-label="Zurück">${ICON.prev}</button>`}<button class="btn ${won ? '' : 'ghost'}" data-step="${i + 1}" id="gamenext">${won ? 'Weiter ›' : 'Überspringen ›'}</button></div>`;
  }
  // Ende
  const nx = D.letters[D.letters.indexOf(l) + 1];
  let h = `<div class="ttl"><div class="caps">Waggon ${l.nr} · Ende der Strecke</div><h2>${esc(l.titel)}</h2></div>
    <div class="stamped"><div class="pst" style="--c:${l.farbe}"><div class="in">${scene(l.szene)}<div class="lab"><span>${l.nr}</span><span>${MARKE[l.id]}</span></div></div>${l.verschollen ? '<div class="pmark lost">Unzustellbar · Vientiane?</div>' : pmark(l)}</div>
    ${S.read[l.id] ? '<p class="small" style="margin:10px 0 0">Die Briefmarke klebt jetzt im Koffer.</p>' : ''}</div>`;
  if (!l.verschollen) {
    h += `<div class="endblock"><button class="bigopen" data-act="full" id="fullbtn">${ICON.brief.replace('<svg', '<svg style="color:var(--tinte)"')}<div><b>Den ganzen Brief lesen</b><span>${seiten(l)}, Wort für Wort abgeschrieben</span></div></button>
      <div id="full"></div></div>`;
  } else h += `<div class="paperbox center" style="margin:16px 0"><p style="font-style:italic">Falls er doch noch auftaucht, bekommt er hier seinen Platz.</p></div>`;
  if (l.damals.length) h += `<div class="endblock"><h4>Damals</h4><div class="damals">${l.damals.map(d => `<div class="dcard"><h5>${esc(d.t)}</h5><p>${esc(d.x)}</p></div>`).join('')}</div></div>`;
  h += `<div class="endblock"><h4>Die Strecke</h4><div class="mapwrap" id="minimap" style="min-height:200px"></div></div>
    <div class="navrow"><button class="prev" data-step="${i - 1}" aria-label="Zurück">${ICON.prev}</button>
    ${nx ? `<button class="btn" data-open="${nx.id}">Nächster Waggon · ${nx.nr} ›</button>` : `<button class="btn" data-act="close" data-endst="1">Zur Endstation ›</button>`}</div>`;
  return h;
}
const DSHORT = s => { const m = String(s).match(/(\d{1,2})\.\s*([A-Za-zäöüÄÖÜ]+)\s*(\d{4})/); if (!m) return ''; const mm = { Januar: 1, Februar: 2, März: 3, April: 4, Mai: 5, Juni: 6, Juli: 7, August: 8, September: 9, Oktober: 10, November: 11, Dezember: 12 }[m[2]]; return mm ? `${m[1]}.${mm}.${m[3].slice(2)}` : ''; };
const pmark = l => { const t = `${MARKE[l.id]} · ${DSHORT(l.datum) || YEAR[l.id]} ·`.toUpperCase(); return `<svg class="pmark" viewBox="0 0 74 74" aria-hidden="true"><defs><path id="pm-${l.id}" d="M37 37 m-27 0 a27 27 0 1 1 54 0 a27 27 0 1 1 -54 0"/></defs><circle cx="37" cy="37" r="34" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="37" cy="37" r="20" fill="none" stroke="currentColor" stroke-width="1.2"/><text font-family="Playfair Display SC,serif" font-size="6.4" letter-spacing="1.1" fill="currentColor"><textPath href="#pm-${l.id}">${esc(t)}</textPath></text><path d="M24 33 q6.5 -4 13 0 t13 0 M24 38 q6.5 -4 13 0 t13 0 M24 43 q6.5 -4 13 0 t13 0" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`; };
const onC = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; const Lm = .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); return (1.05 / (Lm + .05)) < 3.2 ? '#2A2630' : '#FBF4E4'; };
const seiten = l => { const n = l.pages.filter(p => /^Seite/.test(p.label)).length; return n === 1 ? '1 Seite' : n + ' Seiten'; };
const briefHint = l => l.verschollen ? '' : `<button class="envhint" data-act="full" aria-label="Den ganzen Brief ${l.nr} lesen">
  <span class="ev"><span class="evpaper"><i></i><i></i><i></i></span><span class="evflap"></span><span class="evstamp" style="--c:${l.farbe}">${l.nr}</span></span>
  <span class="evtxt"><b>Den ganzen Brief lesen</b><span>Brief ${l.nr} · ${seiten(l)}, Wort für Wort abgeschrieben</span></span></button>`;
const wonHtml = l => `<div class="won" style="--c:${l.farbe}"><span class="hole"></span><div><b>Feld ${l.nr} gelocht</b><span style="font-style:italic">${esc(SHORT[l.id])}. Du siehst es auf deiner Fahrkarte vorn im Zug.</span></div></div>`;
function startGame(l) {
  const root = $('#game');
  cleanup = game(l.spiel.k, root, {
    tone, buzz,
    win: () => {
      const fresh = !S.won[l.id]; S.won[l.id] = S.won[l.id] || Date.now(); if (fresh) freshWin = l.id; save();
      $('#wonbox').innerHTML = wonHtml(l); const b = $('#gamenext'); b.classList.remove('ghost'); b.textContent = 'Weiter ›';
      if (fresh) { setTimeout(() => { thunk(); buzz([20, 40, 20]); chime(); }, 200); }
    },
  });
}
function openFull(page, q) {
  const st = steps(curL);
  if (curStep !== st.length - 1 && !$('#lesen')) {
    $('#lesen')?.remove(); const o = document.createElement('div'); o.id = 'lesen'; o.style.setProperty('--c', curL.farbe); o.style.setProperty('--on', onC(curL.farbe));
    o.innerHTML = `<div class="abbar"><div class="row" style="padding-bottom:10px"><button class="backbtn" data-act="lclose">${ICON.back}Zurück</button><div class="mid">Brief ${curL.nr}</div><span style="width:40px"></span></div></div>
      <div class="inner" style="padding:16px 16px calc(40px + var(--safe-b))"><div class="endblock"><button class="bigopen" id="fullbtn" style="pointer-events:none">${ICON.brief.replace('<svg', '<svg style="color:var(--tinte)"')}<div><b>Der ganze Brief</b><span>${seiten(curL)}, Wort für Wort abgeschrieben</span></div></button><div id="full"></div></div></div>`;
    document.body.append(o); requestAnimationFrame(() => o.classList.add('on')); history.pushState({ ab: 1, lesen: 1 }, '');
    setTimeout(() => openFull(page, q), RM() ? 0 : 420); return;
  }
  const box = $('#lesen #full') || $('#full'); if (!box) return;
  if (!box.innerHTML) {
    box.innerHTML = `<div class="modes"><button class="chip" data-mode="lese" aria-pressed="${S.mode === 'lese'}">Lesefassung</button><button class="chip" data-mode="genau" aria-pressed="${S.mode === 'genau'}">Wie geschrieben</button></div>
      <div class="papers ${S.mode === 'lese' ? 'lese' : ''}">${curL.pages.map(paperHtml).join('')}</div>`;
    drawDrawings(box); markSv();
    $('#fullbtn').querySelector('b').textContent = 'Der ganze Brief';
    const nx = D.letters[D.letters.indexOf(curL) + 1];
    box.insertAdjacentHTML('beforeend', box.closest('#lesen') ? `<div class="center" style="margin-top:18px"><button class="btn" data-act="lclose">Zurück zur Reise</button></div>` : `<div class="center" style="margin-top:18px">${nx ? `<button class="btn" data-open="${nx.id}">Nächster Waggon · ${nx.nr} ›</button>` : `<button class="btn" data-act="close" data-endst="1">Zur Endstation ›</button>`}</div>`);
  }
  $$('del.gu', box).forEach(d => { d.title = 'durchgestrichen, nicht mehr lesbar'; d.setAttribute('aria-label', 'unleserlich'); });
  let tgt = page != null ? $(`#pg-${page}`) : box;
  if (q && page != null && tgt) { const w = document.createTreeWalker(tgt, NodeFilter.SHOW_TEXT); let nd; const lq = q.toLowerCase();
    while ((nd = w.nextNode())) { const ix = nd.data.toLowerCase().indexOf(lq); if (ix >= 0 && !nd.parentElement.closest('del,.n')) { const r = document.createRange(); r.setStart(nd, ix); r.setEnd(nd, ix + q.length); const m = document.createElement('mark'); m.className = 'hit'; r.surroundContents(m); tgt = m; break; } } }
  if (tgt === box && box.closest('#lesen')) return;
  setTimeout(() => tgt.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: tgt.tagName === 'MARK' ? 'center' : 'start' }), 80);
}
function closeLesen(pop) { const o = $('#lesen'); if (!o) return; if (!pop && history.state?.lesen) { history.back(); return; } o.classList.remove('on'); setTimeout(() => o.remove(), RM() ? 0 : 300); }
function markSv() { $$('button.sv').forEach(b => b.classList.toggle('got', !!S.sv[b.dataset.sv])); }
function getSv(id) {
  const sv = svList().find(s => s.id === id); if (!sv) return;
  const fresh = !S.sv[id]; S.sv[id] = Date.now(); save(); markSv();
  if (fresh) chime(); buzz(15); toast(sv.x, (fresh ? 'Fundstück · ' : '') + sv.w);
}

/* ---------- Karte ---------- */
let GEO = null;
async function geo() {
  if (GEO) return GEO;
  const [d3, topo, world] = await Promise.all([
    import('https://cdn.jsdelivr.net/npm/d3-geo@3/+esm'),
    import('https://cdn.jsdelivr.net/npm/topojson-client@3/+esm'),
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json').then(r => r.json())]);
  GEO = { d3, land: topo.feature(world, world.objects.land), borders: topo.mesh(world, world.objects.countries, (a, b) => a !== b) };
  return GEO;
}
let mapSel = null;
function vKarte() {
  return `<div class="view"><div class="chips" id="mchips"><button class="chip" data-map="" aria-pressed="${!mapSel}">Ganze Reise</button>${D.letters.map(l => `<button class="chip" style="--c:${l.farbe}" data-map="${l.id}" aria-pressed="${mapSel === l.id}">${l.nr} · ${esc(l.land)}</button>`).join('')}</div>
    <div class="mapwrap" id="bigmap" style="min-height:300px"></div>
    <p class="small center" style="margin:12px 0 20px">Durchgezogen: gelesene Waggons. Gepunktet: noch vor dir. Punkte antippen.</p></div>`;
}
async function drawMap(box = $('#bigmap'), only = mapSel ? L(mapSel) : null) {
  if (!box) return;
  box.innerHTML = `<p class="small center" style="padding:90px 0">Karte wird gezeichnet …</p>`;
  let G; try { G = await geo(); } catch (e) { box.innerHTML = `<p class="small center" style="padding:60px 20px">Die Karte braucht beim ersten Mal eine Internetverbindung.</p>`; return; }
  const { d3 } = G, W = 400, letters = only ? [only] : D.letters;
  const pts = letters.flatMap(l => l.stops.map(s => [s.lon, s.lat])), ext = { type: 'MultiPoint', coordinates: pts };
  const H = only ? 320 : 520;
  const proj = d3.geoMercator().fitExtent([[48, 40], [W - 48, H - 40]], ext);
  if (only && only.stops.length < 3) proj.scale(Math.min(proj.scale(), 2400)).center(d3.geoCentroid(ext)).translate([W / 2, H / 2]);
  const path = d3.geoPath(proj), grat = d3.geoGraticule().step([5, 5])();
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Karte der Reise"><rect width="${W}" height="${H}" class="sea"/><path d="${path(grat)}" class="grat"/><path d="${path(G.land)}" class="land"/><path d="${path(G.borders)}" class="border"/>`;
  let prev = null;
  D.letters.forEach(l => {
    if (only && l !== only) { prev = l.stops[l.stops.length - 1]; return; }
    const seq = (prev && !only ? [prev] : []).concat(l.stops);
    s += `<path d="${path({ type: 'LineString', coordinates: seq.map(p => [p.lon, p.lat]) })}" class="route ${S.read[l.id] || only ? '' : 'unread'}" stroke="${l.farbe}"/>`;
    prev = l.stops[l.stops.length - 1];
  });
  const seen = new Set(), boxes = [], big = ['Jakarta', 'Bangkok', 'Yangon', 'Kathmandu', 'Delhi', 'Kolkata', 'Colombo', 'Hanoi', 'Saigon', 'Pai', 'Phnom Penh', 'Bangalore', 'Vientiane', 'Jaisalmer'];
  const dots = letters.flatMap(l => l.stops.map(p => proj([p.lon, p.lat])));
  dots.forEach(([x, y]) => boxes.push([x - 5, y - 5, x + 5, y + 5]));
  let labels = ''; const legend = [];
  letters.forEach(l => l.stops.forEach((p, i) => {
    const [x, y] = proj([p.lon, p.lat]);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${only ? 5.5 : 4.2}" fill="${l.farbe}" class="stopdot"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="transparent" data-stop="${l.id}|${i}" style="cursor:pointer"/>`;
    if ((only || !seen.has(p.n)) && (only || big.includes(p.n))) { const w = p.n.length * 6.2 + 4;
      const cand = [[x + 7, y + 3.5], [x - 7 - w, y + 3.5], [x - w / 2, y - 9], [x - w / 2, y + 15]];
      const fit = cand.map(([lx, ly]) => [lx, ly, [lx, ly - 11.5, lx + w, ly + .5]]).find(([lx, ly, bx]) => bx[0] > 2 && bx[2] < W - 2 && bx[1] > 2 && bx[3] < H - 2 && !boxes.some(b => !(bx[2] < b[0] || bx[0] > b[2] || bx[3] < b[1] || bx[1] > b[3])));
      if (fit) { boxes.push(fit[2]); labels += `<text x="${fit[0].toFixed(1)}" y="${fit[1].toFixed(1)}" class="maplabel">${esc(p.n)}</text>`; seen.add(p.n); }
      else if (only && !legend.includes(p.n)) legend.push(p.n); }
  }));
  s += labels + `</svg>`; box.innerHTML = s + (legend.length ? `<p class="small" style="margin:6px 4px 0;color:var(--ink3)">Außerdem auf der Strecke: ${legend.map(esc).join(' · ')}</p>` : '');
  box.onclick = e => { let c = e.target.closest('[data-stop]'); $('.maptip', box)?.remove(); if (!c) return;
    { const sv = box.querySelector('svg'), pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(sv.getScreenCTM().inverse()); let bd = 1e9;
      $$('[data-stop]', box).forEach(el => { const d = (el.cx.baseVal.value - q.x) ** 2 + (el.cy.baseVal.value - q.y) ** 2; if (d < bd) { bd = d; c = el; } }); }
    const [id, i] = c.dataset.stop.split('|'), l = L(id), p = l.stops[i];
    box.insertAdjacentHTML('beforeend', `<div class="maptip"><div><span class="caps" style="color:var(--saffron)">Waggon ${l.nr}</span><br>${esc(p.n)}</div>${box.id === 'bigmap' ? `<button class="btn warm" data-open="${l.id}">Einsteigen</button>` : ''}</div>`); };
}

/* ---------- Koffer ---------- */
function vKoffer() {
  const all = svList(), got = all.filter(s => S.sv[s.id]);
  return `<div class="view">
    <div class="sectionh" style="margin-top:22px">Fundstücke · ${got.length} von ${all.length}</div>
    <p class="small center" style="margin:0 0 6px">Im ganzen Brief sind manche Wörter mit einem kleinen ✦ markiert. Antippen, und sie wandern als Aufkleber in den Koffer.</p>
    <div class="suitcase"><div class="tag">P. · Berlin</div><i class="lock l"></i><i class="lock r"></i><div class="strap l"></div><div class="strap r"></div><div class="stickers">
      ${all.map((s, i) => S.sv[s.id] ? `<button class="stk s${i % 4}" style="--c:${s.l.farbe};transform:rotate(${((i * 37) % 13) - 6}deg)" data-svshow="${s.id}">${esc(s.w)}<small>Waggon ${s.l.nr}</small></button>` : `<button class="stk empty" data-act="emptysv" data-nr="${s.l.nr}">✦<small>${s.l.nr}</small></button>`).join('')}
    </div></div>
    <div class="sectionh">Briefmarken · ${D.letters.filter(l => S.read[l.id]).length} von ${D.letters.length}</div>
    <p class="small center" style="margin:0">Für jeden Waggon, den du bis zum Ende fährst, eine.</p>
    <div class="stamps">${D.letters.map(l => `<button class="pstamp ${S.read[l.id] ? '' : 'off'}" style="--c:${l.farbe}" data-open="${l.id}" aria-label="Briefmarke ${l.nr}"><div class="in">${scene(l.szene)}<div class="lab"><span>${l.nr}</span><span>${MARKE[l.id]}</span></div></div></button>`).join('')}</div>
    <div style="height:24px"></div></div>`;
}

/* ---------- Suche ---------- */
let TXT = null;
function vSuche() { return `<div class="view"><div class="search"><input id="q" type="search" placeholder="Ort, Name, Wort …" aria-label="In den Briefen suchen" enterkeyhint="search"></div><ul class="res" id="res"></ul></div>`; }
function plainIndex() {
  if (TXT) return TXT; const d = document.createElement('div'); TXT = [];
  readable().forEach(l => l.pages.forEach((p, i) => { d.innerHTML = p.html; $$('del,.n', d).forEach(x => x.remove()); TXT.push({ l, i, t: d.textContent.replace(/\s+/g, ' ') }); }));
  return TXT;
}
function doSearch() {
  const q = (S.q || '').trim(), out = $('#res'); if (!out) return;
  if (q.length < 2) { out.innerHTML = `<li class="small center" style="padding:30px 0">Zum Beispiel: <button class="linkish" data-qs="Tee">Tee</button>, <button class="linkish" data-qs="Mama">Mama</button>, <button class="linkish" data-qs="Scooter">Scooter</button>, <button class="linkish" data-qs="Regen">Regen</button></li>`; return; }
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); const hits = [];
  plainIndex().forEach(e => { let m; re.lastIndex = 0; while ((m = re.exec(e.t)) && hits.length < 80) hits.push({ ...e, at: m.index, len: m[0].length }); });
  out.innerHTML = hits.length ? `<li class="caps" style="color:var(--ink3);padding:6px 4px">${hits.length}${hits.length === 80 ? '+' : ''} Treffer</li>` + hits.map(h => {
    const a = Math.max(0, h.at - 60), b = Math.min(h.t.length, h.at + h.len + 80);
    return `<li><button data-open="${h.l.id}" data-page="${h.i}"><span class="caps">Waggon ${h.l.nr} · ${esc(h.l.pages[h.i].label)}</span><br>${a ? '… ' : ''}${esc(h.t.slice(a, h.at))}<mark>${esc(h.t.substr(h.at, h.len))}</mark>${esc(h.t.slice(h.at + h.len, b))}${b < h.t.length ? ' …' : ''}</button></li>`;
  }).join('') : `<li class="center" style="padding:10px 0"><svg class="fundbuero" viewBox="0 0 220 120" aria-hidden="true"><path d="M10 60 q30 -50 60 -30" fill="none" stroke="#8C8172" stroke-width="1.4"/><path d="M70 20 h120 a10 10 0 0 1 10 10 v60 a10 10 0 0 1 -10 10 h-120 l-24 -40z" fill="#F3E7CF" stroke="#9C5B3B" stroke-width="1.6"/><circle cx="66" cy="60" r="5" fill="none" stroke="#9C5B3B" stroke-width="1.6"/><text x="136" y="50" text-anchor="middle" font-family="Playfair Display SC,serif" font-size="12" letter-spacing="2" fill="#5E321E">FUNDBÜRO</text><text x="136" y="72" text-anchor="middle" font-family="Cormorant Garamond,serif" font-style="italic" font-size="12" fill="#5E321E">leider nichts gefunden</text></svg><p class="small" style="margin:0">Versuch es mit einem Ort oder einem Namen: <button class="linkish" data-qs="Tee">Tee</button>, <button class="linkish" data-qs="Mama">Mama</button>, <button class="linkish" data-qs="Regen">Regen</button>.</p></li>`;
}

/* ---------- Overlays ---------- */
function sheet(html) {
  const o = document.createElement('div'); o.id = 'ov'; o.innerHTML = `<div class="panel">${html}</div>`;
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-act="ovclose"]')) closeOv(); });
  document.body.append(o); history.pushState({ ...(history.state || {}), ov: 1 }, '');
}
function settings() {
  sheet(`<h3>Einstellungen</h3>
    <div class="setrow"><span>Ton</span><button class="chip" data-act="sound" aria-pressed="${S.sound}">${S.sound ? 'An' : 'Aus'}</button></div>
    <div class="setrow"><span>Darstellung</span><span style="display:flex;gap:6px">${[['auto', 'Auto'], ['light', 'Tag'], ['dark', 'Nachtzug']].map(([k, t]) => `<button class="chip" data-theme="${k}" aria-pressed="${S.theme === k}">${t}</button>`).join('')}</span></div>
    <div class="setrow"><span>Briefe zeigen</span><span style="display:flex;gap:6px"><button class="chip" data-mode="lese" aria-pressed="${S.mode === 'lese'}">Lesefassung</button><button class="chip" data-mode="genau" aria-pressed="${S.mode === 'genau'}">Wie geschrieben</button></span></div>
    <div class="setrow"><span>Prolog noch einmal</span><button class="chip" data-act="replay">Abspielen</button></div>
    <div class="setrow"><span>Über die Abschriften</span><button class="chip" data-act="about">Lesen</button></div>
    <div class="setrow"><span>Von vorn beginnen<br><span class="small">Löscht Fahrkarte, Briefmarken, Fundstücke und Lesestand</span></span><button class="chip" data-act="reset">Zurücksetzen</button></div>
    <p class="small center" style="margin-top:18px">Zum Home-Bildschirm: im Browser auf „Teilen“ und dann „Zum Home-Bildschirm“.</p>
    <div class="center" style="margin-top:10px"><button class="btn ghost" data-act="ovclose">Schließen</button></div>`);
}
function about() {
  $('#ov')?.remove();
  sheet(`<h3>Über die Abschriften</h3>
    <p>Alle deine Briefe sind Wort für Wort abgeschrieben, mit deiner eigenen Rechtschreibung. In der <b>Lesefassung</b> sind Streichungen und Anmerkungen ausgeblendet. Unter <b>Wie geschrieben</b> erscheinen sie wieder: <del>Gestrichenes</del>, über der Zeile Eingefügtes, <span style="border-bottom:1.5px dotted var(--ink3)">unsicher Gelesenes</span> und [Anmerkungen]. Ein grauer Balken ▬ steht für ein durchgestrichenes Wort, das nicht mehr zu entziffern ist.</p>
    <p>Die Zitate in den Stationen stehen genau so in deinen Briefen. Daten, die nicht auf den Briefen stehen, sind aus dem Inhalt erschlossen. Die Briefpapiere und Umschläge sind den Originalen nachempfunden, die Anschrift ist weggelassen.</p>
    <p class="caps" style="margin:18px 0 6px;color:var(--ink3)">Quellen zu „Damals“</p>
    <ul style="padding-left:18px;font-size:.98rem;margin:0">${D.quellen.map(([t, u]) => `<li style="margin-bottom:6px"><a href="${esc(u)}" target="_blank" rel="noopener" style="color:var(--ink2)">${esc(t)}</a></li>`).join('')}</ul>
    <div class="center" style="margin-top:16px"><button class="btn ghost" data-act="ovclose">Schließen</button></div>`);
}

/* ---------- Ostereier ---------- */
function easterEggs() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if (m === 1 && day === 4) setTimeout(() => { toast(`Alles Gute zum Geburtstag, Pauli! Heute vor ${d.getFullYear() - 2017} Jahren hast du dir auf einer Insel selbst das „beste Geschenk“ gemacht.`, '4. Januar'); confetti(); }, 900);
  if (m === 12 && day >= 24 && day <= 26) snow();
}
function fx(n, make, step, dur) {
  if (RM()) return;
  const c = document.createElement('canvas'); c.className = 'snow'; document.body.append(c); const x = c.getContext('2d'), dpr = devicePixelRatio || 1;
  const W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr; c.style.width = '100%'; c.style.height = '100%';
  const P = Array.from({ length: n }, () => make(W, H, dpr)); let last = performance.now(), t0 = last;
  (function f(now) { const dt = Math.min(.05, (now - last) / 1000), el = (now - t0) / 1000; last = now; x.clearRect(0, 0, W, H);
    let alive = 0; P.forEach(p => { if (p.dead) return; step(p, dt, el, W, H, dpr, x, el > dur); if (!p.dead) alive++; });
    if (alive) requestAnimationFrame(f); else c.remove(); })(last);
}
function confetti() {
  const cols = ['#E3A93B', '#E7A1A8', '#1F4E5A', '#B5412F', '#8FC1BE'];
  fx(120, (W, H) => ({ x: Math.random() * W, y: -Math.random() * H, v: 120 + Math.random() * 180, c: cols[Math.random() * 5 | 0], a: Math.random() * 6 }),
    (p, dt, el, W, H, d, x) => { p.y += p.v * d * dt; p.a += 3 * dt; if (p.y > H + 20 * d) { p.dead = true; return; }
      x.save(); x.translate(p.x + Math.sin(p.a) * 20 * d, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-5 * d, -3 * d, 10 * d, 6 * d); x.restore(); }, 0);
}
function snow() {
  fx(60, (W, H) => ({ x: Math.random() * W, y: Math.random() * H, v: 18 + Math.random() * 48, r: 1 + Math.random() * 2 }),
    (p, dt, el, W, H, d, x, done) => { p.y += p.v * d * dt; p.x += Math.sin(el * 1.5 + p.y / (40 * d)) * 18 * d * dt;
      if (p.y > H + 4 * d) { if (done) { p.dead = true; return; } p.y = -4 * d; }
      x.fillStyle = 'rgba(255,250,240,.8)'; x.beginPath(); x.arc(p.x, p.y, p.r * d, 0, 7); x.fill(); }, 25);
}

/* ---------- Klicks ---------- */
document.addEventListener('click', e => {
  const tt = e.target.closest('[data-turn]'); if (tt) { $(`#pg-${tt.dataset.turn}`)?.classList.toggle('on'); buzz(10); return; }
  const t = e.target.closest('[data-tab],[data-open],[data-act],[data-step],button[data-mode],button[data-theme],[data-map],[data-sv],[data-svshow],[data-qs],[data-field]');
  if (!t) return;
  const ds = t.dataset;
  if (ds.tab) { S.tab = ds.tab; save(); render(); scrollTo(0, 0); return; }
  if (ds.open) { $('#ov')?.remove(); if ($('#abteil.open')) { cleanup?.(); cleanup = null; } openLetter(ds.open, ds.page != null ? { full: true, page: +ds.page, q: (S.q || '').trim() } : {}); return; }
  if (ds.step != null) { const k = +ds.step; if (t.closest('.rail') && curL && !S.read[curL.id] && k > (S.pos[curL.id] || 0) + 1) { toast('Erst die Stationen davor, dann geht es weiter.'); buzz(20); return; } go(k); return; }
  if (ds.field) { const l = L(ds.field); buzz(8); openLetter(l.id, { step: gameStep(l), peek: true }); return; }
  if (ds.mode) { S.mode = ds.mode; save(); $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === S.mode)); $('.papers')?.classList.toggle('lese', S.mode === 'lese'); return; }
  if (ds.theme) { S.theme = ds.theme; save(); applyTheme(); $$('[data-theme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === S.theme)); return; }
  if (ds.map != null && t.classList.contains('chip')) { mapSel = ds.map || null; $$('#mchips .chip').forEach(b => b.setAttribute('aria-pressed', (b.dataset.map || null) === mapSel)); drawMap(); return; }
  if (ds.sv) { getSv(ds.sv); return; }
  if (ds.svshow) { const s = svList().find(x => x.id === ds.svshow); toast(s.x, s.w); return; }
  if (ds.qs) { S.q = ds.qs; $('#q').value = S.q; doSearch(); return; }
  const a = ds.act;
  if (a === 'emptysv') { toast(`Dieses Fundstück steckt noch in Brief ${t.dataset.nr}. Im ganzen Brief sind manche Wörter mit ✦ markiert: antippen.`, 'Noch nicht gefunden'); return; }
  if (a === 'lclose') closeLesen();
  else if (a === 'close') { if (closing) return; closing = true; setTimeout(() => closing = false, 700); endst = !!t.dataset.endst; if (history.state?.ab) { history.go(history.state.lesen ? -2 : -1); } else { closeLesen(true); closeLetter(true); } }
  else if (a === 'full') openFull();
  else if (a === 'settings') settings();
  else if (a === 'about') about();
  else if (a === 'sound') { S.sound = !S.sound; save(); sndIcon(); if (t.classList.contains('chip')) { t.setAttribute('aria-pressed', S.sound); t.textContent = S.sound ? 'An' : 'Aus'; } if (S.sound) chime(); }
  else if (a === 'intro1') showIntro(1);
  else if (a === 'board') { S.intro = true; save(); whistle(); buzz(40); $('#intro').classList.add('leaving'); setTimeout(() => { $('#intro').classList.remove('leaving'); openApp(); $('#app').classList.add('fadein'); setTimeout(() => $('#app').classList.remove('fadein'), 600); }, RM() ? 0 : 330); }
  else if (a === 'reset') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Wirklich? Nochmal tippen'; t.style.background = 'var(--red)'; t.style.color = '#FBF4E4'; t.style.borderColor = 'var(--red)'; return; } resetAll(); }
  else if (a === 'replay') { $('#ov')?.remove(); $('#app').classList.add('hidden'); $('#tabs').classList.add('hidden'); showIntro(0); }
});
function closeOv(pop) { const o = $('#ov'); if (!o) return; if (!pop && history.state?.ov) { history.back(); return; } o.remove(); }
window.addEventListener('popstate', () => { if (!history.state?.ov) closeOv(true); if (!history.state?.lesen) closeLesen(true); if (!history.state?.ab && $('#abteil.open')) closeLetter(true); });
let endst = false, closing = false, freshWin = null;
if (history.state?.ab || history.state?.ov) history.replaceState(null, '');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#ov')) closeOv(); else if ($('#lesen')) closeLesen(); else if ($('#abteil.open')) closeLetter(); }
  if ($('#abteil.open') && !$('#lesen') && !e.target.closest('input')) { if (e.key === 'ArrowRight') go(curStep + 1); if (e.key === 'ArrowLeft') go(curStep - 1); }
});

/* ---------- Zurücksetzen ---------- */
function resetAll() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  caches?.keys?.().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
  location.replace(location.pathname);
}
addEventListener('hashchange', () => { if (location.hash === '#reset') resetAll(); });
if (location.hash === '#reset') { try { localStorage.removeItem(KEY); } catch (e) {} history.replaceState(null, '', location.pathname); S = { a: null, read: {}, won: {}, pos: {}, sv: {}, intro: false, sound: true, theme: 'auto', tab: 'zug', mode: 'lese', last: null }; }

/* ---------- Los ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
(async () => {
  if (S.a && await tryUnlock(S.a, true)) { $('#gate').classList.add('hidden'); start(true); }
  else setTimeout(() => $('#ans').focus(), 300);
})();
window.__pe = { go: i => go(i), open: id => openLetter(id), S: () => S };
