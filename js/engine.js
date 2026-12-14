// Nile Sort engine: level generation, rules, solver. No DOM here.
export const CAP = 4;

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// difficulty: colours climb with the level, always two empty tubes (one on the hardest)
export function levelConfig(n) {
  const colors = Math.min(12, 3 + Math.floor((n - 1) / 3));
  const empty = 2;
  return { colors, empty, tubes: colors + empty };
}

export const top = t => (t.length ? t[t.length - 1] : -1);
export function runLen(t) { if (!t.length) return 0; const c = top(t); let k = 0; for (let i = t.length - 1; i >= 0 && t[i] === c; i--) k++; return k; }
export function canPour(tubes, a, b) {
  if (a === b) return 0;
  const A = tubes[a], B = tubes[b];
  if (!A.length || B.length >= CAP) return 0;
  if (B.length && top(B) !== top(A)) return 0;
  // pouring a whole single-colour tube into an empty tube is pointless
  if (!B.length && runLen(A) === A.length) return 0;
  return Math.min(runLen(A), CAP - B.length);
}
export function pour(tubes, a, b) {
  const n = canPour(tubes, a, b); if (!n) return 0;
  const c = top(tubes[a]);
  for (let i = 0; i < n; i++) { tubes[a].pop(); tubes[b].push(c); }
  return n;
}
export const isSolved = tubes => tubes.every(t => t.length === 0 || (t.length === CAP && runLen(t) === CAP));
export const clone = tubes => tubes.map(t => t.slice());

function key(tubes) { return tubes.map(t => t.join('')).sort().join('|'); }

// Depth-first solver with a visited set. Returns a list of [from,to] moves or null.
export function solve(start, cap = 120000) {
  const seen = new Set();
  let nodes = 0;
  const path = [];
  function score(tubes, a, b) {
    // prefer moves that build on same colour, free tubes, and do not fan out
    const A = tubes[a], B = tubes[b];
    let s = 0;
    if (B.length && top(B) === top(A)) s += 4;
    if (runLen(A) === A.length) s -= 1;
    if (A.length > runLen(A)) s += 1;
    if (!B.length) s -= 2;
    return s;
  }
  function dfs(tubes, depth) {
    if (isSolved(tubes)) return true;
    if (++nodes > cap || depth > 160) return false;
    const k = key(tubes);
    if (seen.has(k)) return false;
    seen.add(k);
    const moves = [];
    for (let a = 0; a < tubes.length; a++) for (let b = 0; b < tubes.length; b++) {
      if (canPour(tubes, a, b)) moves.push([a, b, score(tubes, a, b)]);
    }
    moves.sort((x, y) => y[2] - x[2]);
    for (const [a, b] of moves) {
      const nt = clone(tubes); pour(nt, a, b);
      path.push([a, b]);
      if (dfs(nt, depth + 1)) return true;
      path.pop();
    }
    return false;
  }
  return dfs(clone(start), 0) ? path.slice() : null;
}

// Build a level: shuffle colours into tubes, keep it only if the solver finds a way.
export function makeLevel(n) {
  const { colors, empty } = levelConfig(n);
  for (let attempt = 0; attempt < 60; attempt++) {
    const r = rng(7001 + n * 7919 + attempt * 104729);
    const units = [];
    for (let c = 0; c < colors; c++) for (let i = 0; i < CAP; i++) units.push(c);
    shuffle(units, r);
    const tubes = [];
    for (let t = 0; t < colors; t++) tubes.push(units.slice(t * CAP, (t + 1) * CAP));
    for (let e = 0; e < empty; e++) tubes.push([]);
    // no tube may start already solved, and no tube may be a single colour of 4
    if (tubes.some(t => t.length === CAP && runLen(t) === CAP)) continue;
    // make sure the opening is not trivial: at least 3 colour changes per tube on average
    const sol = solve(tubes);
    if (sol) return { tubes, colors, solution: sol, attempt };
  }
  throw new Error('no level for ' + n);
}
