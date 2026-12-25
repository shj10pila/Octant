async (opt) => {
  const O = window.__octantTest, R = O.R;
  let seed = opt.seed || 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const H = opt.hand || { R: 1, L: 1, D: 1, U: 1, drift: 0 };
  const strokes = opt.strokes || null;
  let vt = performance.now() + 1000, carry = { x: 0, y: 0 }, events = 0;
  const minJerk = u => u * u * u * (10 - 15 * u + 6 * u * u);
  const rot = (v, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; };
  const handMap = v => { const a = { x: v.x * (v.x >= 0 ? H.R : H.L), y: v.y * (v.y >= 0 ? H.D : H.U) }; return rot(a, H.drift); };
  function emit(path) {
    let px = 0, py = 0;
    for (const [dt, x, y] of path) {
      vt += dt;
      const tx = x + Math.sin(vt / 1000 * 2 * Math.PI * 9.5) * 0.25 + gauss() * 0.12;
      const ty = y + Math.cos(vt / 1000 * 2 * Math.PI * 8.7) * 0.25 + gauss() * 0.12;
      const fx = tx - px + carry.x, fy = ty - py + carry.y;
      const ix = Math.trunc(fx), iy = Math.trunc(fy);
      carry.x = fx - ix; carry.y = fy - iy; px = tx; py = ty;
      if (ix || iy) { O.move(ix, iy, Math.round(vt + gauss() * (opt.jitter ?? .7))); events++; }
    }
  }
  function segment(from, to, dur) {
    const n = Math.max(2, Math.round(dur)), out = [];
    for (let i = 1; i <= n; i++) { const u = minJerk(i / n); out.push([dur / n, from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u]); }
    return out;
  }
  function replayPath(T, durMs) {
    for (let tries = 0; tries < 20; tries++) {
      const s = strokes[Math.floor(rnd() * strokes.length)];
      let ip = 0, vmax = 0; const sp = [0];
      for (let i = 1; i < s.length; i++) { const dt = Math.max(1, s[i][0] - s[i - 1][0]), v = Math.hypot(s[i][1] - s[i - 1][1], s[i][2] - s[i - 1][2]) / dt; sp.push(v); if (v > vmax) { vmax = v; ip = i; } }
      let ie = s.length - 1; for (let i = ip + 1; i < s.length; i++) if (sp[i] < vmax * .12) { ie = i; break; }
      const P = s[ie], L0 = Math.hypot(P[1], P[2]);
      if (L0 < 60 || P[0] < 60) continue;
      const L1 = Math.hypot(T.x, T.y), a = Math.atan2(T.y, T.x) - Math.atan2(P[2], P[1]), k = L1 / L0, c = Math.cos(a), sn = Math.sin(a), tScale = durMs / P[0];
      const pts = s.slice(0, ie + 1).map(p => ({ t: p[0] * tScale, x: (p[1] * c - p[2] * sn) * k, y: (p[1] * sn + p[2] * c) * k }));
      const out = []; let j = 0; const tEnd = pts[pts.length - 1].t;
      for (let t = 1; t <= tEnd; t += 1) {
        while (j < pts.length - 2 && pts[j + 1].t < t) j++;
        const A = pts[j], B = pts[j + 1] || pts[j], u = Math.min(1, Math.max(0, (t - A.t) / Math.max(1e-6, B.t - A.t)));
        out.push([1, ...Object.values(handMap({ x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u }))]);
      }
      return out;
    }
    return segment({ x: 0, y: 0 }, handMap(T), durMs);
  }
  async function waitState(s, ms = 8000) { const t0 = performance.now(); while (R.state !== s) { if (performance.now() - t0 > ms) return false; if (R.state === 'done' || R.state === 'aborted') return false; await sleep(5); } return true; }
  const toHome = () => { const p = { x: -R.pos.x / R.sx, y: -R.pos.y / R.sy }; emit(segment({ x: 0, y: 0 }, p, 160)); };
  const W = O.tgtR();
  let n = 0;
  while (true) {
    if (!(await waitState('home'))) break;
    vt += 120 + rnd() * 80;
    toHome();
    if (Math.hypot(R.pos.x, R.pos.y) > O.homeR()) emit(segment({ x: 0, y: 0 }, { x: -R.pos.x / R.sx, y: -R.pos.y / R.sy }, 40));
    vt += 60 + rnd() * 60;
    O.press(vt);
    if (R.state !== 'go') continue;
    const t = R.trial;
    const fz = t.cond === 'fix' && opt.freezeFix != null ? opt.freezeFix : (opt.freeze || 0);
    if (fz && rnd() < fz) { while (R.trial === t && R.state === 'go') await new Promise(r => setTimeout(r, 50)); n++; continue; }
    const Tpx = { x: t.tgt.x - R.pos.x, y: t.tgt.y - R.pos.y }, T = { x: Tpx.x / R.sx, y: Tpx.y / R.sy }, Apx = Math.hypot(Tpx.x, Tpx.y);
    vt += 170 + rnd() * 90 + (opt.slow || 0);
    const ID = Math.log2(Apx / (2 * W) + 1), primDur = (110 + 55 * ID) * (0.9 + rnd() * 0.2);
    const L = Math.hypot(T.x, T.y), ux = T.x / L, uy = T.y / L;
    const nA = gauss() * (opt.noise ?? 0.11) * L, nP = gauss() * (opt.noise ?? 0.11) * 0.62 * L;
    if (strokes) {
      const aimed = { x: T.x + ux * nA - uy * nP, y: T.y + uy * nA + ux * nP };
      emit(replayPath(aimed, primDur));
    } else {
      const aim = handMap(T), end = { x: aim.x + ux * nA - uy * nP, y: aim.y + uy * nA + ux * nP };
      if (!t.probe && opt.blend && rnd() < opt.blend) {
        const on = R.mode === 'ab' && t.cond === 'fix' && R.fix, f = R.fix;
        const F = v => { if (!on) return v; const r = rot(v, f.rot); return { x: r.x * (r.x >= 0 ? f.R : f.L) * f.n, y: r.y * (r.y >= 0 ? f.D : f.U) * f.n }; };
        const Finv = v => { if (!on) return v; const u = { x: v.x / ((v.x >= 0 ? f.R : f.L) * f.n), y: v.y / ((v.y >= 0 ? f.D : f.U) * f.n) }; return rot(u, -f.rot); };
        const w = Finv(T), h = F(handMap(w)), e = Math.hypot(h.x - T.x, h.y - T.y) / L;
        emit(segment({ x: 0, y: 0 }, { x: w.x + ux * nA * .3, y: w.y + uy * nA * .3 }, primDur + 40 + 400 * e));
      }
      else emit(segment({ x: 0, y: 0 }, end, primDur));
    }
    if (t.probe) { vt += 40 + rnd() * 80; O.press(vt); while (R.trial === t && R.state === 'go') await new Promise(r => setTimeout(r, 20)); n++; continue; }
    if (rnd() < (opt.instinct ?? 0.4)) { vt += 15 + rnd() * 25; O.press(vt); if (R.trial !== t) { n++; continue; } }
    for (let c = 0; c < 4; c++) {
      const err = { x: (t.tgt.x - R.pos.x), y: (t.tgt.y - R.pos.y) };
      if (Math.hypot(err.x, err.y) <= W * 0.6) break;
      vt += 110 + rnd() * 90;
      const e = { x: err.x / R.sx, y: err.y / R.sy }, el = Math.hypot(e.x, e.y);
      const want = { x: e.x * (1 + gauss() * 0.08), y: e.y * (1 + gauss() * 0.08) };
      const hand = rot({ x: want.x / (want.x >= 0 ? H.R : H.L) * (want.x >= 0 ? H.R : H.L), y: want.y }, 0);
      emit(segment({ x: 0, y: 0 }, hand, 90 + 25 * Math.log2(el * R.sx / (2 * W) + 1)));
    }
    vt += 40 + rnd() * 50;
    if (opt.missRate && rnd() < opt.missRate) emit(segment({ x: 0, y: 0 }, { x: (rnd() - .5) * 3 * W / R.sx, y: (rnd() - .5) * 3 * W / R.sy }, 30));
    O.press(vt);
    for (let k = 0; k < 3 && R.trial === t && R.state === 'go'; k++) {
      const err = { x: (t.tgt.x - R.pos.x) / R.sx, y: (t.tgt.y - R.pos.y) / R.sy };
      vt += 120; emit(segment({ x: 0, y: 0 }, err, 80)); vt += 40; O.press(vt);
    }
    n++;
  }
  return { trials: n, events, state: R.state };
}
