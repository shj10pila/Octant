const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'Octant.html'), 'utf8');
const cut = (a, b) => { const i = html.indexOf(a); return html.slice(i, html.indexOf(b, i)); };
const { solveRun, rot, mean } = new Function(cut('const mean=a=>', 'function splitHalf') + ';return{solveRun,rot,mean}')();
const gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random());
const rad = Math.PI / 180, AMP = [360, 570, 780], N = +process.argv[2] || 500;
const hand = (h, v) => rot({ x: v.x * (v.x >= 0 ? h.R : h.L), y: v.y * (v.y >= 0 ? h.D : h.U) }, h.rot);
function flicks(h, offset) {
  const out = [];
  for (let round = 1; round <= 16; round++) for (let dir = 0; dir < 8; dir++) {
    const a = (dir * 45 + (Math.random() - .5) * 12) * rad, L = AMP[(dir + round) % 3], T = { x: Math.cos(a) * L, y: Math.sin(a) * L };
    const E = hand(h, T), k = .95 * Math.exp(gauss() * .11), F = rot({ x: E.x * k, y: E.y * k }, gauss() * 3.9);
    const d = Math.atan2(F.y, F.x) - a, angErr = Math.atan2(Math.sin(d), Math.cos(d)) / rad;
    out.push({ dir, round: round + offset, T, E: F, ratio: (F.x * T.x + F.y * T.y) / L / L, angErr, probe: false, valid: true });
  }
  return out;
}
function error(h, f) {
  const v = [];
  for (let d = 0; d < 8; d++) {
    const u = { x: Math.cos(d * 45 * rad), y: Math.sin(d * 45 * rad) };
    let e = hand(h, u);
    if (f) { e = rot(e, f.dRot); e = { x: e.x * (e.x >= 0 ? f.kf.R : f.kf.L), y: e.y * (e.y >= 0 ? f.kf.D : f.kf.U) }; }
    v.push([e.x * u.x + e.y * u.y, e.y * u.x - e.x * u.y]);
  }
  const m = mean(v.map(x => x[0]));
  return 100 * Math.sqrt(mean(v.map(x => (x[0] / m - 1) ** 2 + (x[1] / m) ** 2)));
}
const players = {
  'no problem': () => ({ R: 1, L: 1, D: 1, U: 1, rot: 0 }),
  'typical': () => ({ R: 1 + gauss() * .025, L: 1 + gauss() * .025, D: 1 + gauss() * .025, U: 1 + gauss() * .025, rot: gauss() * .7 }),
  'left 6% far, up 5% short': () => ({ R: 1, L: 1.06, D: 1, U: .95, rot: 0 }),
  'left 12% far, up 8% short, 3 degree tilt': () => ({ R: 1, L: 1.12, D: 1, U: .92, rot: 3 }),
};
for (const [name, make] of Object.entries(players)) for (const runs of [1, 3, 5]) {
  let changed = 0, better = 0, worse = 0, before = 0, after = 0;
  for (let i = 0; i < N; i++) {
    const h = make(), t = [];
    for (let r = 0; r < runs; r++) t.push(...flicks(h, r * 1000));
    const f = solveRun(t), e0 = error(h), e1 = error(h, f);
    if (f.dRot || Object.values(f.kf).some(k => Math.abs(k - 1) > 1e-6)) { changed++; if (e1 < e0) better++; else worse++; }
    before += e0; after += e1;
  }
  const pc = x => Math.round(100 * x / N) + '%';
  console.log(`${name}, ${runs} run${runs > 1 ? 's' : ''}: changed ${pc(changed)}, better ${pc(better)}, worse ${pc(worse)}, average error ${(before / N).toFixed(1)}% to ${(after / N).toFixed(1)}%`);
}
