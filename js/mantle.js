// A cape that hangs from the shoulders of whoever is played: a small net of cloth, five down the width and six rows deep,
// that knows where the back, the arms and the legs are. The cape's own points are bound to the net when the shapes arrive.
import { qt, clamp, min, max, hypot, sin, cos, PI, floor } from './util.js';
export const NC = 5, NR = 6, B0 = 32; const AN = [-105, -52, 0, 52, 105].map(a => a * PI / 180), YS = [1.44, 1.22, 1.0, .78, .56, .34], RS = [.215, .27, .325, .37, .405, .435];
const REST = []; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const a = AN[c], q = RS[r]; REST.push([sin(a) * (q + .035), YS[r], -cos(a) * q]); }
const N = NC * NR, id = (r, c) => r * NC + c, dist = (a, b) => hypot(REST[a][0] - REST[b][0], REST[a][1] - REST[b][1], REST[a][2] - REST[b][2]);
// pairs that hold: [a, b, length, how firm, how far it may close up]
const LINK = []; for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const a = id(r, c), L = (b, k, s) => LINK.push([a, b, dist(a, b), k, s]); if (r + 1 < NR) L(id(r + 1, c), 1, .92); if (c + 1 < NC) L(id(r, c + 1), .8, .62); if (r + 1 < NR && c + 1 < NC) { L(id(r + 1, c + 1), .45, .66); LINK.push([id(r, c + 1), id(r + 1, c), dist(id(r, c + 1), id(r + 1, c)), .45, .66]); } if (r + 2 < NR) L(id(r + 2, c), .5, .84); if (c + 2 < NC) L(id(r, c + 2), .30, .60); }
const DOWN = []; { for (let c = 0; c < NC; c++) { let s = 0; for (let r = 1; r < NR; r++) { s += dist(id(r, c), id(r - 1, c)); DOWN[id(r, c)] = s; } } }
const nrm = v => { const l = hypot(v[0], v[1], v[2]) || 1e-6; return [v[0] / l, v[1] / l, v[2] / l]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const frame = (P, r, c) => { const u = sub(P[id(max(0, r - 1), c)], P[id(min(NR - 1, r + 1), c)]), w = sub(P[id(r, min(NC - 1, c + 1))], P[id(r, max(0, c - 1))]), y = nrm(u), d = dot(w, y), x = nrm([w[0] - y[0] * d, w[1] - y[1] * d, w[2] - y[2] * d]); return qt.basis(x, y, cross(x, y)); };
const RQ = REST.map((_, i) => qt.inv(frame(REST, floor(i / NC), i % NC)));
export class Mantle {
  constructor() { this.x = null; this.v = REST.map(() => [0, 0, 0]); this.q = REST.map(() => [0, 0, 0, 1]); this.p = REST.map(r => r.slice()); }
  // b: a posed body; M: where its own space lies in the world; dt: seconds; wind: [x, z]
  step(b, M, dt, wind) {
    const I = b.rig.I, r = b.rig.rest, W = v => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2] + M[3], M[4] * v[0] + M[5] * v[1] + M[6] * v[2] + M[7], M[8] * v[0] + M[9] * v[1] + M[10] * v[2] + M[11]];
    const on = (i, v) => { const o = qt.rot(b.q[i], sub(v, r[i])), p = b.p[i]; return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }, ch = v => W(on(2, v));
    const goal = REST.map(ch), J = k => W(b.p[I[k]]), sc = hypot(M[0], M[4], M[8]);
    const neck = J('neck'), hips = J('hips'), chest = J('chest'), fw = nrm(sub(ch([0, 1.3, 1]), ch([0, 1.3, 0]))), rt = nrm(sub(ch([1, 1.3, 0]), ch([0, 1.3, 0])));
    const yaw = Math.atan2(fw[0], fw[2]); let X = this.x;
    if (!X || dt <= 0 || dt > .25 || hypot(X[2][0] - goal[2][0], X[2][2] - goal[2][2]) > 1.6) { X = this.x = goal.map(g => g.slice()); this.v.forEach(v => v.fill(0)); this.g0 = goal; this.yaw = yaw; this.o0 = chest; }
    // bones that push the cloth away: from, to, thickness
    const caps = [[W(on(0, [-.18, 1.125, -.175])), W(on(0, [.18, 1.155, -.175])), .078], [neck, chest, .175], [chest, hips, .185], [J('armL'), J('foreL'), .095], [J('armR'), J('foreR'), .095], [J('foreL'), J('handL'), .07], [J('foreR'), J('handR'), .07], [J('thighL'), J('shinL'), .125], [J('thighR'), J('shinR'), .125], [J('shinL'), J('footL'), .105], [J('shinR'), J('footR'), .105]];
    // a body that spins or darts takes part of its cape along, so that it never has to pass through itself
    let dy = yaw - this.yaw; dy = ((dy + PI * 3) % (PI * 2)) - PI; { const k = dy * .62, c = cos(k), s = sin(k), o = this.o0, tx = (chest[0] - o[0]) * .35, tz = (chest[2] - o[2]) * .35; for (let i = 0; i < N; i++) { const x = X[i], dx = x[0] - o[0], dz = x[2] - o[2], v = this.v[i]; x[0] = o[0] + dx * c + dz * s + tx; x[2] = o[2] - dx * s + dz * c + tz; const a = v[0], e = v[2]; v[0] = a * c + e * s; v[2] = -a * s + e * c; } } this.yaw = yaw; this.o0 = chest;
    const n = max(1, min(8, Math.ceil(dt / .0084))), h = dt / n, g0 = this.g0, V = this.v, floor_ = this.floor || .035, wx = wind ? wind[0] : 0, wz = wind ? wind[1] : 0; const air = Math.exp(-2.3 * h), P0 = X.map(x => x.slice());
    for (let it = 1; it <= n; it++) { const u = it / n;
      for (let i = 0; i < N; i++) { const x = X[i], v = V[i], q = P0[i]; q[0] = x[0]; q[1] = x[1]; q[2] = x[2]; if (i < NC) { for (let j = 0; j < 3; j++) x[j] = g0[i][j] + (goal[i][j] - g0[i][j]) * u; continue; } v[1] -= 11.5 * h; v[0] = wx + (v[0] - wx) * air; v[1] *= air; v[2] = wz + (v[2] - wz) * air; for (let j = 0; j < 3; j++) x[j] += v[j] * h; }
      // the yoke over the shoulders keeps its shape, and less so the further down it goes
      for (let i = NC; i < N; i++) { const row = floor(i / NC), k = 1 - Math.exp(-h * [0, 26, 7, 2.2, 1.1, .7][row]), x = X[i]; for (let j = 0; j < 3; j++) x[j] += (g0[i][j] + (goal[i][j] - g0[i][j]) * u - x[j]) * k; }
      for (let q = 0; q < 5; q++) { for (const [a, b, L0, k, s] of LINK) { const A = X[a], B = X[b], L = L0 * sc, dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], d = hypot(dx, dy, dz) || 1e-6; const e = d > L ? d - L : d < L * s ? d - L * s : 0; if (!e) continue; const wa = a < NC ? 0 : 1, wb = b < NC ? 0 : 1, t = wa + wb; if (!t) continue; const f = e / d * k / t; if (wa) { A[0] += dx * f; A[1] += dy * f; A[2] += dz * f; } if (wb) { B[0] -= dx * f; B[1] -= dy * f; B[2] -= dz * f; } }
        for (let i = NC; i < N; i++) { const x = X[i];
          for (const [a, b, R0] of caps) { const R = R0 * sc, ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], l = ax * ax + ay * ay + az * az || 1e-6, t = clamp(((x[0] - a[0]) * ax + (x[1] - a[1]) * ay + (x[2] - a[2]) * az) / l), px = a[0] + ax * t, py = a[1] + ay * t, pz = a[2] + az * t; let dx = x[0] - px, dy = x[1] - py, dz = x[2] - pz; const d = hypot(dx, dy, dz); if (d < R) { const back = dx * fw[0] + dz * fw[2]; if (back > 0) { dx -= fw[0] * back * 1.6; dz -= fw[2] * back * 1.6; } const e = hypot(dx, dy, dz) || 1e-6; x[0] = px + dx / e * R; x[1] = py + dy / e * R; x[2] = pz + dz / e * R; } }
          // never round to the front
          { const c = i % NC, ox = x[0] - (hips[0] + chest[0]) / 2, oz = x[2] - (hips[2] + chest[2]) / 2, f = ox * fw[0] + oz * fw[2], lim = (c === 0 || c === NC - 1 ? .10 : c === 2 ? -.17 : -.10) * sc; if (f > lim && !this.loose) { x[0] -= fw[0] * (f - lim); x[2] -= fw[2] * (f - lim); } }
          if (x[1] < floor_) x[1] = floor_; } }
      for (let i = NC; i < N; i++) { const x = X[i], t = X[i % NC], d = hypot(x[0] - t[0], x[1] - t[1], x[2] - t[2]), m = DOWN[i] * sc * 1.03; if (d > m) for (let j = 0; j < 3; j++) x[j] = t[j] + (x[j] - t[j]) * m / d; const v = V[i], q = P0[i]; for (let j = 0; j < 3; j++) v[j] = clamp((x[j] - q[j]) / h, -14, 14); }
      // cloth rubs on itself: neighbours come to move alike
      { const k = 1 - Math.exp(-h * 9); for (let r_ = 1; r_ < NR; r_++) for (let c = 0; c < NC; c++) { const v = V[id(r_, c)], w = V[id(r_ - 1, c)], y = V[id(r_, c ? c - 1 : 1)]; for (let j = 0; j < 3; j++) v[j] += ((w[j] + y[j]) / 2 - v[j]) * k; } }
      for (let i = 0; i < NC; i++) for (let j = 0; j < 3; j++) V[i][j] = (goal[i][j] - g0[i][j]) / dt; }
    this.g0 = goal;
    // back into the body's own space, each knot with its turn
    const s2 = [M[0] * M[0] + M[4] * M[4] + M[8] * M[8], M[1] * M[1] + M[5] * M[5] + M[9] * M[9], M[2] * M[2] + M[6] * M[6] + M[10] * M[10]]; for (let i = 0; i < N; i++) { const d = sub(X[i], [M[3], M[7], M[11]]); this.p[i] = [(M[0] * d[0] + M[4] * d[1] + M[8] * d[2]) / s2[0], (M[1] * d[0] + M[5] * d[1] + M[9] * d[2]) / s2[1], (M[2] * d[0] + M[6] * d[1] + M[10] * d[2]) / s2[2]]; }
    for (let i = 0; i < N; i++) this.q[i] = i < NC ? b.q[2] : qt.mul(frame(this.p, floor(i / NC), i % NC), RQ[i]);
  }
  rest(b) { this.x = null; const r = b.rig.rest[2]; for (let i = 0; i < N; i++) { const o = qt.rot(b.q[2], sub(REST[i], r)); this.p[i] = [b.p[2][0] + o[0], b.p[2][1] + o[1], b.p[2][2] + o[2]]; this.q[i] = b.q[2]; } }
  write(B, row) { let o = row * 768 + B0 * 12; for (let i = 0; i < N; i++) { const [x, y, z, w] = this.q[i], p = this.p[i], r = REST[i]; const a = 1 - 2 * (y * y + z * z), b = 2 * (x * y - z * w), c = 2 * (x * z + y * w), d = 2 * (x * y + z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - x * w), g = 2 * (x * z - y * w), h = 2 * (y * z + x * w), k = 1 - 2 * (x * x + y * y); B[o] = a; B[o + 1] = b; B[o + 2] = c; B[o + 3] = p[0] - a * r[0] - b * r[1] - c * r[2]; B[o + 4] = d; B[o + 5] = e; B[o + 6] = f; B[o + 7] = p[1] - d * r[0] - e * r[1] - f * r[2]; B[o + 8] = g; B[o + 9] = h; B[o + 10] = k; B[o + 11] = p[2] - g * r[0] - h * r[1] - k * r[2]; o += 12; } }
}
// what hangs as cloth, and is bound to the net instead of the two old bones. hard: things of bone or metal, which stay on the chest
const CLOTH = { hero_hood: 0, hero_cowl: 0, hero_kettle: 0, hero_mask: 0, cls_crow: 0, cls_lamp: 0, cls_sexton: 1 };
export function bind(L, HARD) { for (const n in CLOTH) { const m = L[n]; if (!m || m.st !== 24 || m.bound) continue; m.bound = 1; const V = m.v, u = new Uint8Array(V.buffer, V.byteOffset, V.byteLength), dv = new DataView(V.buffer, V.byteOffset, V.byteLength), K = V.byteLength / 24;
  for (let i = 0; i < K; i++) { const o = i * 24, W = new Map(); let wc = 0; for (let k = 0; k < 4; k++) { const b = u[o + 16 + k], w = u[o + 20 + k]; if (!w) continue; if (b === 29 || b === 30) wc += w; else W.set(b, (W.get(b) || 0) + w); } if (!wc) continue;
    const x = dv.getInt16(o, true) / 32767 * m.sc, y = dv.getInt16(o + 2, true) / 32767 * m.sc, z = dv.getInt16(o + 4, true) / 32767 * m.sc; const add = (b, w) => { if (w > 0) W.set(b, (W.get(b) || 0) + w); };
    if (CLOTH[n] && HARD.has(u[o + 6])) add(2, wc); else { const a = Math.atan2(x, -z), aa = Math.abs(a); { const f = clamp((aa - 1.95) / .9) * wc; add(2, f); wc -= f; } let c = 0; while (c < NC - 2 && a > AN[c + 1]) c++; const u_ = clamp((a - AN[c]) / (AN[c + 1] - AN[c])); let r = 0; while (r < NR - 2 && y < YS[r + 1]) r++; const t = clamp((YS[r] - y) / (YS[r] - YS[r + 1])); add(B0 + id(r, c), wc * (1 - t) * (1 - u_)); add(B0 + id(r, c + 1), wc * (1 - t) * u_); add(B0 + id(r + 1, c), wc * t * (1 - u_)); add(B0 + id(r + 1, c + 1), wc * t * u_); }
    const E = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4), s = E.reduce((a, e) => a + e[1], 0); let left = 255; for (let k = 0; k < 4; k++) { const e = E[k], w = e ? (k === E.length - 1 ? left : Math.round(e[1] / s * 255)) : 0; left -= w; u[o + 16 + k] = e ? e[0] : 0; u[o + 20 + k] = max(0, w); } } } }
