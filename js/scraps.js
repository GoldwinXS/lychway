// What was left lying about: small sad scenes beside the road, so that no stretch of open ground is bare. They have their own dice, so a map stays the map it was.
import { rngOf, floor, hypot, PI, TAU, sin, cos, atan2 } from './util.js';
const Q = PI / 4;
// L the land, x z where, a which way it lies, R dice. g sets a thing on the ground turned with the scene: name, right, forward, options
const SET = {
  1: [
    ({ g, R, c }) => { g('coffin1', 0, 0, { ry: .1, dy: -.08, rz: .10 }); g('spoil', 1.1, .3, { s: .5, dy: -.05 }); g('heap1', .1, 1.5, { s: .7 }); c(1.0, -.7); },
    ({ g, b, R }) => { for (let i = 0; i < 3; i++) { const t = R.r(-.2, .2); if (i === 1) g('grave3', i * 1.4 - 1.4, .5 + t, { ry: .2, rx: 1.42, dy: .10 }); else { g('grave' + R.i(0, 2), i * 1.4 - 1.4, t, { ry: t, rx: R.r(-.16, .12), dy: -.1 }); b(i * 1.4 - 1.4, t, .24); } } g('skull0', -.5, 1.0); g('heather', .7, .6, { s: .8 }); },
    ({ g, b, c }) => { g('grave4', 0, 0, { rx: -.1, dy: -.04 }); b(0, 0, .24); g('mound', 0, 1.2, { s: .8, dy: -.05 }); c(.45, .5); c(-.4, .55); g('bracken', -1.2, .2, { s: .9 }); },
    ({ g }) => { g('fence0', -1, 0, { rx: 1.35, dy: .06 }); g('fence0', .9, .4, { ry: .3 }); g('bracken', 0, -.4); g('sack', .2, .7, { rz: .9, dy: .05 }); },
    ({ g }) => { g('rubble1', 0, 0, { s: 1.1 }); g('rubble0', .9, .5, { s: .8 }); g('sapling', -.6, .3, { s: .8, rx: 1.45, dy: .06 }); g('skull0', .3, .8); }],
  2: [
    ({ g }) => { g('eelpot', 0, 0, { rz: 1.3, dy: .12 }); g('shells', .8, .3); g('eelpot', -.8, .6, { ry: 1 }); g('kelp', .3, .9, { s: .8 }); },
    ({ g, b }) => { g('grave1', 0, 0, { rx: -.30, rz: .16, dy: -.22 }); b(0, 0, .24); g('kelp', -.4, .3); g('shells', .5, .5, { s: .8 }); g('skull0', .7, .0); },
    ({ g, c }) => { g('coffin1', 0, 0, { dy: -.16, rz: -.12 }); g('reeds', -.9, .2); g('reeds', .8, -.6, { s: .8 }); c(.1, 1.1); },
    ({ g }) => { g('fence0', 0, 0, { rx: .5, dy: -.1 }); g('kelp', .2, .2); g('heap1', .8, .6, { s: .7 }); }],
  3: [
    ({ g, b }) => { g('grave0', 0, 0, { rx: -.14, dy: -.32 }); b(0, 0, .25); g('biercross', 1.2, .5, { rx: 1.35, dy: .10, s: .8 }); },
    ({ g }) => { g('coffin1', 0, 0, { dy: -.20, rz: .16 }); g('heap1', .9, .8, { s: .6, dy: -.06 }); },
    ({ g }) => { g('shard', 0, 0, { s: .8, dy: -.1 }); g('shard', .6, .5, { s: .5, ry: 2 }); g('rock0', -.8, -.2, { s: .7, dy: -.1 }); },
    ({ g }) => { g('sapling', 0, 0, { s: .9 }); g('sapling', -.6, .2, { s: .8, rx: 1.45, dy: .06 }); g('skull0', .6, .6); g('sapling', .9, -.4, { s: .6 }); },
    ({ g, c }) => { g('barrel', 0, 0, { rz: 1.5, dy: .26 }); g('sack', .8, .3); c(.5, .9); }],
  4: [
    ({ g }) => { g('salted0', 0, 0); g('saltheap', 1.2, .4, { s: .45 }); g('skull0', -.7, .6); },
    ({ g, b }) => { g('stump', 0, 0, { s: .8 }); b(0, 0, .4); g('ragpost', 1.0, -.2, { s: .8, rz: .1 }); g('heap1', -.6, .9, { s: .7 }); },
    ({ g }) => { g('salted1', 0, 0, { ry: .4 }); g('coffin1', 1.3, .2, { ry: .5, dy: -.12 }); g('saltheap', .5, 1.1, { s: .3 }); },
    ({ g, b }) => { for (let i = -1; i < 2; i++) { g('grave' + (i + 2), i * 1.3, i * .2, { dy: -.38, rx: i * .12 }); b(i * 1.3, i * .2, .24); g('saltheap', i * 1.3 + .2, .4, { s: .26 }); } }],
  5: [
    ({ g, b }) => { g('grave2', 0, 0, { rx: -.2, dy: -.12 }); b(0, 0, .24); g('sapling', .1, .2, { s: .8, rx: 1.45, dy: .06 }); g('fern', -.8, .1, { s: .7 }); g('skull0', .5, .8); },
    ({ g }) => { g('coffin1', 0, 0, { dy: -.14, rz: .1 }); g('fern', .1, .1, { s: .8 }); g('broad', -1.1, .3, { s: .5 }); },
    ({ g }) => { g('broad', 0, 0, { s: .6 }); g('fern', .9, .4, { s: .9 }); g('rock2', -.9, .3, { s: .8, dy: -.1 }); g('heap1', .2, 1.1, { s: .7 }); },
    ({ g }) => { g('skep', 0, 0, { rz: 1.2, dy: .15, s: .9 }); g('comb0', .7, .5, { s: .7 }); g('fern', -.7, .3, { s: .6 }); },
    ({ g, c }) => { g('rubble2', 0, 0); g('sapling', .5, .3, { s: .9, rx: 1.45, dy: .06 }); g('fern', -.6, .5, { s: .7 }); c(.7, .9); }],
  6: [
    ({ g }) => { g('coffin1', 0, 0, { rz: .1 }); g('coffin1', 1.3, .3, { ry: .5, dy: -.05 }); g('heap1', .5, 1.2, { s: .7 }); },
    ({ g, b }) => { g('basalt', 0, 0, { s: .42, dy: -.05 }); b(0, 0, .45); g('basalt', .9, .4, { s: .26, dy: -.05 }); g('skull0', -.7, .6); },
    ({ g }) => { g('mould', 0, 0, { rz: .2 }); g('rubble2', .9, .4); g('heap0', -.8, .5, { s: .6 }); },
    ({ g }) => { g('rubble1', 0, 0); g('chain', .5, .4, { rx: 1.5, dy: .06, s: .7 }); g('skull0', -.4, .7); g('urn', .9, -.2, { rz: 1.5, dy: .16 }); }] };
const TINT = { 2: [.72, .80, .78], 3: [.64, .74, .88], 4: [.86, .84, .78], 5: [.62, .68, .54], 6: [.50, .46, .45] };
export function scraps(L, seed, act) { const S = SET[act]; if (!S) return 0; const R = rngOf((seed ^ 0x51c7) >>> 0), W = L.w * 2, H = L.h * 2, done = [], near = (P, x, z, r) => P.some(p => hypot((p.x === undefined ? p[0] : p.x) - x, (p.z === undefined ? p[1] : p.z) - z) < r), D0 = L.R; L.R = R; let last = -1, n = 0; const most = act === 6 ? 26 : 34;
  for (let t = 0; t < 4000 && n < most; t++) { const x = R.r(5, W - 5), z = R.r(5, H - 5), rd = L.roadD(x, z); if (L.d(x, z) > 0 || !L.open(x, z) || rd < 2.3 || rd > 11 || !L.free(x, z, 1.8)) continue; if (near(done, x, z, 6.2) || near(L.exits, x, z, 5) || near(L.things, x, z, 3.4) || near(L.spawns, x, z, 1.9) || hypot(L.start[0] - x, L.start[1] - z) < 5 || L.safe && hypot(L.safe[0] - x, L.safe[1] - z) < L.safe[2] * .8 || L.arena && hypot(L.arena[0] - x, L.arena[1] - z) < 13 || L.sight && hypot(L.sight[0] - x, L.sight[1] - z) < 4) continue;
    let k = floor(R() * S.length); if (k === last) k = (k + 1) % S.length; last = k; done.push([x, z]); n++; const a = Q + R.r(-.5, .5), c_ = cos(a), s_ = sin(a), at = (r, f) => [x + r * c_ + f * s_, z - r * s_ + f * c_], T = TINT[act];
    S[k]({ R, L, g: (m, r, f, o = {}) => { const p = at(r, f); if (L.open(p[0], p[1])) L.gy(m, p[0], p[1], { ...(T ? { tint: T } : {}), ...o, ry: a + (o.ry || 0) + R.r(-.12, .12) }); }, b: (r, f, q) => { const p = at(r, f); L.block(p[0], p[1], q); }, c: (r, f) => { const p = at(r, f); if (L.open(p[0], p[1])) L.candles(p[0], L.y(p[0], p[1]), p[1], 1); } }); }
  L.R = D0; return n; }
