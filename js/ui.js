import { CAP, makeLevel, canPour, pour, isSolved, clone, top, solve, runLen } from './engine.js';

const $ = id => document.getElementById(id);
const SAVE = 'nilesort.v1';

// ---------- language ----------
const STR = {
  ar: {
    title: 'سكة النيل', tagline: 'اسكب، طابق، واملأ كل جرة', play: 'العب', level: 'المرحلة',
    soundOn: 'الصوت مفعّل', soundOff: 'الصوت مقفول', howTitle: 'طريقة اللعب',
    how1: 'دوس على جرة، وبعدين دوس على جرة تانية عشان تسكب فيها.',
    how2: 'تقدر تسكب على نفس اللون، أو في جرة فاضية.',
    how3: 'املأ كل جرة بلون واحد عشان تكسب.',
    how4: 'وقفت؟ استخدم تراجع، أو تلميح، أو ضيف جرة زيادة.',
    gotIt: 'تمام', levelComplete: 'خلصت المرحلة', nextLevel: 'المرحلة اللي بعدها', playAgain: 'العب تاني',
    undo: 'تراجع', hint: 'تلميح', addJar: 'جرة زيادة', restart: 'من الأول',
    move: 'حركة', moves: 'حركات',
    symbolsOn: 'الرموز ظاهرة', symbolsOff: 'الرموز مخفية',
    noHint: 'مفيش تلميح هنا. جرّب تراجع أو جرة زيادة.',
    hintMsg: 'اسكب الجرة المضيئة في التانية'
  },
  en: {
    title: 'Nile Sort', tagline: 'Pour, match, and fill every jar', play: 'Play', level: 'Level',
    soundOn: 'Sound on', soundOff: 'Sound off', howTitle: 'How to play',
    how1: 'Tap a jar, then tap another jar to pour.',
    how2: 'You can pour onto the same colour, or into an empty jar.',
    how3: 'Fill every jar with one colour to win.',
    how4: 'Stuck? Undo, use a hint, or add one extra jar.',
    gotIt: 'Got it', levelComplete: 'Level complete', nextLevel: 'Next level', playAgain: 'Play again',
    undo: 'Undo', hint: 'Hint', addJar: 'Add jar', restart: 'Restart',
    move: 'move', moves: 'moves',
    symbolsOn: 'Symbols on', symbolsOff: 'Symbols off',
    noHint: 'No hint here. Try Undo or Add jar.',
    hintMsg: 'Pour the glowing jar into the other'
  }
};
let lang = 'ar';
const t = k => (STR[lang] && STR[lang][k]) || STR.en[k];
const movesLabel = n => lang === 'ar' ? n + ' ' + (n === 1 ? t('move') : t('moves')) : n + ' ' + (n === 1 ? t('move') : t('moves'));
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  const lb = $('langLbl'); if (lb) lb.textContent = lang === 'ar' ? 'EN' : 'ع';
  const g = $('gLevel'); if (g) g.textContent = t('level') + ' ' + level;
  const m = $('gMoves'); if (m) m.textContent = movesLabel(moves);
}
// Egyptian palette: lapis, gold, turquoise, carnelian, papyrus, amethyst, rose, ochre, alabaster, sky, clay, basalt
const COLORS = ['#2f63d6', '#f2b632', '#1fb5a5', '#d6402c', '#76b84a', '#8a4fc7', '#ee7fa8', '#f0872a', '#f1e6cc', '#62c3ee', '#9a5a2c', '#4a3f3a'];
const SYM = [
  '<circle cx="12" cy="12" r="6"/>',
  '<path d="M12 3l9 17H3z"/>',
  '<path d="M12 3l3 6 6 1-4.5 4.2L18 21l-6-3-6 3 1.5-6.8L3 10l6-1z"/>',
  '<path d="M12 3l9 9-9 9-9-9z"/>',
  '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  '<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="5" fill="none"/>',
  '<path d="M4 9c3-4 5 4 8 0s5 4 8 0M4 16c3-4 5 4 8 0s5 4 8 0" stroke="currentColor" stroke-width="3" fill="none"/>',
  '<path d="M12 3c4 4 6 8 0 18C6 11 8 7 12 3z"/>',
  '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zm0 6a3 3 0 110 6 3 3 0 010-6z" fill-rule="evenodd"/>',
  '<path d="M3 19L12 4l9 15zM9 19v-6h6v6z" fill-rule="evenodd"/>',
  '<path d="M12 3v7M12 14v7M3 12h7M14 12h7" stroke="currentColor" stroke-width="4" fill="none"/>',
  '<path d="M5 12c0-4 3-7 7-7v7h7c0 4-3 7-7 7z"/>'
];
const sym = c => `<svg viewBox="0 0 24 24" fill="currentColor">${SYM[c]}</svg>`;

let save = { level: 1, best: {}, sound: true, symbols: false, lang: 'ar' };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) {} };

let level = save.level, L = null, tubes = [], history = [], moves = 0, sel = -1, busy = false, extraLeft = 1, hintTimer = 0;

// ---------- sound ----------
let actx = null;
function tone(f, d, type = 'sine', vol = 0.12, when = 0, slide = 0) {
  if (!save.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime + when, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) {}
}
const sfx = {
  pick: () => tone(520, 0.08, 'triangle', 0.1),
  pour: n => { for (let i = 0; i < 5; i++) tone(380 + i * 55 + Math.random() * 30, 0.1, 'sine', 0.07, i * 0.07, 300 + i * 40); },
  bad: () => tone(160, 0.18, 'square', 0.06),
  done: () => { tone(660, 0.14, 'triangle', 0.1); tone(880, 0.2, 'triangle', 0.1, 0.1); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, i * 0.12))
};

function toast(msg) { const n = $('toast'); n.textContent = msg; n.classList.add('show'); clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('show'), 1500); }
function screen(id) { for (const s of ['sHome', 'sGame']) $(s).classList.toggle('show', s === id); }

// ---------- level ----------
function startLevel(n, fresh = true) {
  level = n; save.level = Math.max(save.level, n); persist();
  L = makeLevel(n);
  tubes = clone(L.tubes); history = []; moves = 0; sel = -1; busy = false; extraLeft = 1;
  $('win').classList.remove('show');
  $('gLevel').textContent = t('level') + ' ' + n;
  screen('sGame');
  requestAnimationFrame(() => render());
}
function restart() { tubes = clone(L.tubes); history = []; moves = 0; sel = -1; busy = false; extraLeft = L.tubes.length > tubes.length ? 0 : 1; render(); }

// ---------- render ----------
function layout() {
  const bd = $('board'), W = bd.clientWidth - 20, H = bd.clientHeight - 16, n = tubes.length;
  const rowsN = n <= 5 ? 1 : n <= 10 ? 2 : 3;
  const per = Math.ceil(n / rowsN);
  const gap = 12;
  let tw = Math.min(64, Math.floor((W - gap * (per - 1)) / per));
  const rowgap = rowsN === 1 ? 0 : 24;
  const sh = Math.max(24, Math.min(46, Math.floor(((H - rowgap * (rowsN - 1)) / rowsN - 40) / CAP)));
  return { rowsN, per, tw, sh, gap, rowgap };
}
function segHTML(c, i, len) {
  return `<div class="seg${i === len - 1 ? ' surf' : ''}" style="--c:${COLORS[c]}" data-c="${c}">${sym(c)}</div>`;
}
function render() {
  const bd = $('board'), lay = layout();
  bd.classList.toggle('symbols', !!save.symbols);
  bd.style.setProperty('--tw', lay.tw + 'px'); bd.style.setProperty('--sh', lay.sh + 'px');
  bd.style.setProperty('--gap', lay.gap + 'px'); bd.style.setProperty('--rowgap', lay.rowgap + 'px');
  bd.innerHTML = '';
  let idx = 0;
  for (let r = 0; r < lay.rowsN; r++) {
    const row = document.createElement('div'); row.className = 'row';
    for (let k = 0; k < lay.per && idx < tubes.length; k++, idx++) {
      const id = idx, t = tubes[id], el = document.createElement('div');
      el.className = 'tube' + (id === sel ? ' sel' : '') + (t.length === CAP && runLen(t) === CAP ? ' done' : '');
      el.dataset.i = id; el.style.setProperty('--tw', lay.tw + 'px'); el.style.setProperty('--sh', lay.sh + 'px');
      el.innerHTML = t.map((c, i) => segHTML(c, i, t.length)).join('');
      el.onclick = () => tap(id);
      row.appendChild(el);
    }
    bd.appendChild(row);
  }
  $('gMoves').textContent = movesLabel(moves);
  $('tUndo').disabled = !history.length;
  $('tTube').disabled = extraLeft < 1;
  $('tubeLeft').textContent = extraLeft;
  $('tubeLeft').style.display = extraLeft > 0 ? '' : 'none';
  $('btnSymbols').classList.toggle('on', !!save.symbols);
}
const tubeEl = i => $('board').querySelector(`.tube[data-i="${i}"]`);

// ---------- play ----------
function tap(i) {
  if (busy) return;
  clearHint();
  if (sel < 0) {
    if (!tubes[i].length) return;
    sel = i; sfx.pick(); render(); return;
  }
  if (sel === i) { sel = -1; render(); return; }
  const a = sel;
  if (!canPour(tubes, a, i)) {
    // switch selection if the new jar has liquid, otherwise shake
    if (tubes[i].length) { sel = i; sfx.pick(); render(); } else { sfx.bad(); sel = -1; render(); }
    return;
  }
  sel = -1; doPour(a, i);
}
async function doPour(a, b, record = true) {
  busy = true;
  const n = canPour(tubes, a, b), c = top(tubes[a]);
  if (record) history.push(clone(tubes));
  await animatePour(a, b, n, c);
  pour(tubes, a, b); moves++;
  render();
  const t = tubes[b];
  if (t.length === CAP && runLen(t) === CAP) { sfx.done(); sparkle(b); }
  busy = false;
  if (isSolved(tubes)) win();
}
function animatePour(a, b, n, c) {
  return new Promise(res => {
    const ea = tubeEl(a), eb = tubeEl(b);
    if (!ea || !eb) return res();
    sfx.pour(n);
    const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect(), fx = $('board').getBoundingClientRect();
    const dir = rb.left + rb.width / 2 > ra.left + ra.width / 2 ? 1 : -1;
    const tw = ra.width;
    const dx = (rb.left + rb.width / 2) - (ra.left + ra.width / 2) - dir * tw * 0.95;
    const dy = (rb.top - ra.top) - ra.height * 0.14 - tw * 0.1;
    ea.classList.remove('sel'); ea.classList.add('moving');
    ea.style.transition = 'transform .28s ease';
    ea.style.transform = `translate(${dx}px, ${dy}px) rotate(${dir * 58}deg)`;
    setTimeout(() => {
      // stream
      const st = document.createElement('div'); st.className = 'stream';
      const sx = rb.left + rb.width / 2 - fx.left - 3.5, sy = rb.top - fx.top - 8;
      const lvl = tubes[b].length, sh = parseFloat(getComputedStyle(eb).getPropertyValue('--sh'));
      const surfaceY = rb.bottom - fx.top - 8 - lvl * sh;
      st.style.cssText = `left:${sx}px;top:${sy}px;height:${Math.max(10, surfaceY - sy)}px;background:${COLORS[c]};box-shadow:inset 2px 0 0 rgba(255,255,255,.45)`;
      st.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 140, fill: 'forwards' });
      $('board').appendChild(st);
      // drain source, fill target
      const segs = [...ea.querySelectorAll('.seg')].slice(-n); segs.forEach(s => s.classList.add('gone'));
      for (let k = 0; k < n; k++) {
        const d = document.createElement('div'); d.className = 'seg grow'; d.style.setProperty('--c', COLORS[c]); d.innerHTML = sym(c);
        eb.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('grow')));
      }
      setTimeout(() => {
        st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
        ea.style.transition = 'transform .24s ease'; ea.style.transform = '';
        setTimeout(() => { st.remove(); res(); }, 250);
      }, 300);
    }, 280);
  });
}
function undo() {
  if (busy || !history.length) return;
  tubes = history.pop(); moves = Math.max(0, moves - 1); sel = -1; clearHint(); sfx.pick(); render();
}
function addTube() {
  if (busy || extraLeft < 1) return;
  history.push(clone(tubes)); tubes.push([]); extraLeft--; sel = -1; sfx.pick(); render();
}
function hint() {
  if (busy) return;
  const sol = solve(tubes, 200000);
  sel = -1; render();
  if (!sol || !sol.length) { toast(t('noHint')); return; }
  const [a, b] = sol[0];
  tubeEl(a).classList.add('hint'); tubeEl(b).classList.add('hint');
  hintTimer = setTimeout(clearHint, 2200);
  toast(t('hintMsg'));
}
function clearHint() { clearTimeout(hintTimer); document.querySelectorAll('.tube.hint').forEach(e => e.classList.remove('hint')); }

// ---------- effects ----------
function sparkle(i) {
  const el = tubeEl(i); if (!el) return; const r = el.getBoundingClientRect(), f = $('fx').getBoundingClientRect();
  confetti(r.left + r.width / 2 - f.left, r.top - f.top + 10, 14, 70);
}
function confetti(x, y, n, spread) {
  const fx = $('fx'), cols = ['#f2c25a', '#fff1bd', '#62c3ee', '#ee7fa8', '#76b84a'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'); p.className = 'conf'; p.style.background = cols[i % cols.length];
    p.style.left = x + 'px'; p.style.top = y + 'px'; fx.appendChild(p);
    const ang = Math.random() * Math.PI * 2, d = spread * (0.4 + Math.random());
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d + 60}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
}
function win() {
  sfx.win();
  const f = $('fx').getBoundingClientRect();
  for (let k = 0; k < 6; k++) setTimeout(() => confetti(f.width * (0.15 + Math.random() * 0.7), f.height * 0.3, 26, 160), k * 120);
  const par = L.colors * 3 + 4;
  const stars = moves <= par ? 3 : moves <= par * 1.6 ? 2 : 1;
  const prev = save.best[level] || 0; if (stars > prev) save.best[level] = stars;
  save.level = Math.max(save.level, level + 1); persist();
  $('stars').innerHTML = [1, 2, 3].map(s => `<svg viewBox="0 0 24 24" style="color:${s <= stars ? '#f2c25a' : 'rgba(255,255,255,.3)'};filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))"><path fill="currentColor" d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.5l-6 3.4 1.3-6.7-5-4.7 6.8-.8z"/></svg>`).join('');
  $('winSub').textContent = movesLabel(moves);
  setTimeout(() => $('win').classList.add('show'), 700);
}

// ---------- wiring ----------
function home() { applyLang(); screen('sHome'); $('playLvl').textContent = t('level') + ' ' + save.level; $('soundLbl').textContent = save.sound ? t('soundOn') : t('soundOff'); }
$('btnPlay').onclick = () => startLevel(save.level);
$('btnHome').onclick = home;
$('btnSound').onclick = () => { save.sound = !save.sound; persist(); home(); if (save.sound) sfx.pick(); };
$('btnHow').onclick = () => $('how').classList.add('show');
$('btnHowOk').onclick = () => $('how').classList.remove('show');
$('btnNext').onclick = () => startLevel(level + 1);
$('btnReplay').onclick = () => { $('win').classList.remove('show'); restart(); };
$('tUndo').onclick = undo; $('tHint').onclick = hint; $('tTube').onclick = addTube; $('tReset').onclick = restart;
$('btnSymbols').onclick = () => { save.symbols = !save.symbols; persist(); render(); toast(save.symbols ? t('symbolsOn') : t('symbolsOff')); };
$('btnLang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; save.lang = lang; persist(); home(); };
addEventListener('resize', () => { if ($('sGame').classList.contains('show') && !busy) render(); });
window.__ns = { startLevel, get tubes() { return tubes; }, get L() { return L; }, doPour: (a, b) => doPour(a, b), solve, save };
if (save.lang === 'en' || save.lang === 'ar') lang = save.lang;
home();
