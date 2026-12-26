// The people of the camps, as they are seen: how each one stands, works, walks and turns to look. Mixed into View.
import { qt, v3, clamp, mix, damp, dampA, sin, cos, abs, min, max, hypot, floor, PI, TAU, atan2, ss } from './util.js'; import * as A from './anim.js'; import { roam } from './homes.js';
const R0 = Math.random, rr = (a, b) => a + (b - a) * R0(), WATCH = ['hero_base', 'hero_coat', 'hero_cowl', 'hero_kettle', 'hero_boots', 'hero_gloves'];
let P_ = null; const poses = () => { if (P_) return P_; const S = A.HERO.stand, p = o => A.P(o, S), feet = { RF: [.01, 0, -.05, 0, -.12], LF: [-.01, 0, .06, 0, .12] };
  return P_ = {
    // over the work, hammer up, hammer down
    ham0: p({ h: [0, -.05, 0], hr: [0, -.12, 0], s: [.24, -.10, 0], n: [.30, .05, 0], R: [-.26, .10, .28], Rb: [-.10, .85, -.35], Re: .7, L: [.14, -.26, .40], Lb: [.6, 0, .8], Le: .2, ...feet }),
    ham1: p({ h: [0, -.06, .02], hr: [0, .05, 0], s: [.34, .05, 0], n: [.28, -.03, 0], R: [-.02, -.24, .46], Rb: [-.05, .35, .92], Re: .35, L: [.14, -.27, .40], Lb: [.6, 0, .8], Le: .2, ...feet }),
    look: p({ h: [0, -.05, 0], hr: [0, -.1, 0], s: [.10, -.1, 0], n: [.05, 0, 0], R: [-.24, -.34, .26], Rb: [-.1, -.3, .9], Re: .2, L: [.16, -.26, .38], Lb: [.6, 0, .8], ...feet }),
    // sitting with cloth over the knees; the needle in, the needle out
    sew0: p({ h: [0, -.43, -.06], hr: [.02, 0, 0], s: [.26, 0, 0], n: [.42, 0, 0], R: [-.03, -.27, .30], Rb: [.7, .2, .6], Re: .3, L: [.08, -.28, .30], Lb: [-.7, .2, .6], Le: .3, RF: [.00, 0, .34, 0, -.10], LF: [.00, 0, .40, 0, .10] }),
    sew1: p({ h: [0, -.43, -.06], hr: [.02, 0, 0], s: [.22, .05, 0], n: [.34, -.12, 0], R: [-.30, -.02, .34], Rb: [.4, .6, .5], Re: .6, L: [.08, -.28, .30], Lb: [-.7, .2, .6], Le: .3, RF: [.00, 0, .34, 0, -.10], LF: [.00, 0, .40, 0, .10] }),
    stir: p({ h: [0, -.05, 0], hr: [0, .1, 0], s: [.26, 0, 0], n: [.30, 0, 0], R: [-.10, -.12, .44], Rb: [.05, -1, .15], Re: .4, L: [.20, -.30, .18], Lb: [.4, 0, .9], Le: .2, ...feet }),
    warm: p({ h: [0, -.06, 0], s: [.18, 0, 0], n: [.16, 0, 0], R: [-.13, -.22, .40], Rb: [.95, .1, .1], Re: .25, L: [.13, -.22, .40], Lb: [-.95, .1, .1], Le: .25, ...feet }),
    bow: p({ h: [0, -.05, 0], s: [.16, 0, 0], n: [.48, 0, 0], R: [-.05, -.20, .24], Rb: [.6, .5, .5], Re: .3, L: [.05, -.20, .25], Lb: [-.6, .5, .5], Le: .3, RF: [.04, 0, 0, 0, -.1], LF: [-.04, 0, .02, 0, .1] }),
    guard: p({ h: [0, -.04, 0], hr: [0, .12, 0], s: [.02, -.05, 0], n: [.02, 0, 0], R: [-.34, -.08, .20], Rb: [.04, 1, .02], Re: .35, L: [.17, -.42, .06], Lb: [0, 0, 1], Le: .15, ...feet }),
    lamp: p({ h: [0, -.02, 0], s: [.02, 0, 0], n: [0, 0, 0], R: [-.17, .02, .20], Rb: [0, .1, 1], Re: .4, L: [.17, -.24, .04], Lb: [0, 0, 1], Le: .1, RF: [.02, 0, -.02, 0, -.1], LF: [-.02, 0, .03, 0, .1] }),
    sack: p({ h: [0, -.05, 0], s: [.14, 0, .05], n: [.02, .05, -.06], R: [-.26, .16, .06], Rb: [.2, .5, .8], Re: .9, L: [.30, -.36, .10], Lb: [0, 0, 1], Le: .2, ...feet }),
    haul: p({ h: [0, -.07, .06], s: [.42, 0, 0], n: [-.16, 0, 0], R: [-.27, -.44, -.16], Rb: [0, -.2, 1], Re: .15, L: [.27, -.44, -.16], Lb: [0, -.2, 1], Le: .15, ...feet }),
    sit: p({ h: [0, -.43, -.06], hr: [.02, 0, 0], s: [.12, 0, 0], n: [.16, 0, 0], R: [-.12, -.30, .28], Rb: [.5, .1, .8], Re: .2, L: [.12, -.30, .28], Lb: [-.5, .1, .8], Le: .2, RF: [.02, 0, .34, 0, -.10], LF: [-.02, 0, .40, 0, .10] }),
    ease: p({ h: [0, -.05, 0], s: [.05, 0, 0], n: [.04, 0, 0], R: [-.22, -.40, .08], Rb: [0, 0, 1], Re: .15, L: [.22, -.40, .08], Lb: [0, 0, 1], Le: .15, ...feet }),
  }; };
export const FolkView = {
  folk(o, G, dt, now) {
    if (o.prop) { const y = o.y || 0, t = this.t; if (o.prop === 'cart') { const j = .012 * sin(t * 11) * (.5 + .5 * sin(t * 1.7)); this.inst('cart', this.stand(o.x, j, o.z, PI / 2, 1.0), 0, {}); this.inst('lantern_storm', this.stand(o.x + 1.0, 1.62 + j, o.z + .1, t * .3), 0, {}); this.glow(o.x + 1.0, 1.42, o.z + .1, .75, [.42, .22, .08]); } else { this.inst('boat', this.stand(o.x, y, o.z, PI / 2, 1.25), 0, {}); this.inst('lantern_storm', this.stand(o.x + 1.35, y + 1.15, o.z, t * .3 + o.z), 0, {}); this.glow(o.x + 1.35, y + 1.0, o.z, 1.0, [.30, .30, .16]); this.glow(o.x + 1.35, 2 * G.L.wat - y - 1.0, o.z, .9, [.10, .10, .055]); const b = this.body('row' + o.id, 'hero'), row = this.folkRow--; if (row >= 84) { this.npcRow = 96; const w = b.w; w.set(poses().sit); const u = sin(t * 1.5 + o.z); w[A.F.s] += .22 * u; w[A.F.R + 2] += .14 * u; w[A.F.L + 2] += .14 * u; b.b.solve(w, [o.x - .2, y + .25, o.z], PI / 2, dt); b.b.write(this.R.bones, row); this.inst('veiled', this.stand(o.x - .2, y + .25, o.z, PI / 2), row, { tint: [.7, .75, .7], seed: -1 }); } } return; }
    const H = G.hero, t = this.t + o.seed * 7.3, P = poses(), kid = o.look === 'child', rig = kid ? 'child' : 'hero', b = this.body('folk' + o.who, rig), F = A.F, w = b.w; const row = this.folkRow--; if (row < 84) return; this.npcRow = 96;
    if (o.way && !o.led) roam(o, H, G.L, dt); const d = hypot(H.x - o.x, H.z - o.z), fy = atan2(H.x - o.x, H.z - o.z), off = ((fy - o.yaw + PI * 3) % TAU) - PI; const hush = o.told && d < 2.2 ? 1 : 0; o.hu = damp(o.hu || 0, hush, 4, dt);
    // what the hands are at
    if (o.act === 'hammer') { const T = 5.2, u = t % T, k = u < 3.3 ? (u % .82) / .82 : -1; if (k < 0) A.lerpP(P.ham1, P.look, ss(3.3, 3.8, u) * (1 - ss(4.8, 5.2, u)), w); else A.lerpP(P.ham1, P.ham0, k < .62 ? ss(0, .55, k) : 1 - ((k - .62) / .16 > 1 ? 1 : ((k - .62) / .16) ** 2), w); if (k > .78 && !o.hit) { o.hit = 1; if (d < 13) { this.knock = this.knock || []; this.knock.push([o.x, o.z]); } } else if (k < .7) o.hit = 0; }
    else if (o.act === 'sew') { const k = (t * .55) % 1; A.lerpP(P.sew0, P.sew1, k < .45 ? ss(0, .45, k) : 1 - ss(.55, 1, k), w); }
    else if (o.act === 'stir') { w.set(P.stir); const a = t * 1.5; w[F.R] += .085 * cos(a); w[F.R + 2] += .085 * sin(a); w[F.s + 1] += .05 * sin(a); w[F.Rb] += .16 * cos(a); w[F.Rb + 2] += .16 * sin(a); }
    else if (o.act === 'warm') { w.set(P.warm); const r = ss(.6, 1, sin(t * .35)); w[F.R] += .05 * r * sin(t * 9); w[F.L] -= .05 * r * sin(t * 9); w[F.L + 1] += .02 * sin(t * .5); }
    else if (o.act === 'bow') { w.set(P.bow); w[F.s + 2] += .03 * sin(t * .4); w[F.n] += .08 * sin(t * .23); }
    else if (o.act === 'guard') w.set(P.guard);
    else if (o.act === 'haul') w.set(P.haul); else if (o.act === 'sit') { w.set(P.sit); w[F.s + 2] += .03 * sin(t * 3.1); w[F.n] += .05 * sin(t * .7); }
    else w.set(o.hold === 'lamp' ? P.lamp : o.hold === 'sack' ? P.sack : P.ease);
    this.breathe(w, t, 1.2);
    if (o.way && o.sp > .06) { o.ph += dt * o.sp / (kid ? .72 : 1.12); const G_ = A.HERO.gait, q = this.fw || (this.fw = A.ZERO()); q.set(w); A.gait(w, q, o.ph % 1, kid ? o.sp * 1.5 : o.sp, 0, 1, { ...G_, armL: o.act === 'haul' ? 0 : kid ? .5 : .45, armR: o.act === 'haul' ? 0 : .08, lift: .09 }); if (kid) for (const i of [F.RF, F.LF]) { w[i + 2] *= .62; w[i + 1] *= .7; } }
    if (kid) { w[F.h + 1] *= .7; }
    // the head first, then the shoulders, and those with nothing in hand turn round
    const near = !o.led && (d < 4.2 && abs(off) < 1.9 || o.hu > .3), still = o.act === 'sew' || o.act === 'hammer' || o.act === 'stir' || o.act === 'bow'; o.lk = damp(o.lk || 0, near ? clamp(off, -1.05, 1.05) * (o.act === 'bow' ? .5 : .85) : o.way || o.act === 'guard' ? .35 * sin(t * .31) : 0, 3.2, dt); w[F.n + 1] += o.lk; w[F.s + 1] += o.lk * .22; if (near && still) w[F.n] = mix(w[F.n], .06, min(1, abs(o.lk) + o.hu) * .8);
    if (o.hu > .01 && (o.act === 'hammer' || o.act === 'sew')) A.lerpP(w, o.act === 'sew' ? P.sew0 : P.look, o.hu * .85, w), w[F.n + 1] += o.lk * o.hu * .8;
    if (!o.led) o.yaw = dampA(o.yaw, o.way ? (d < 1.7 ? fy : o.y0) : !still && d < 2.4 ? fy : o.y0, o.way ? 7 : 3, dt);
    const y = o.y || 0; b.b.solve(w, [o.x, y, o.z], o.yaw, dt); b.b.write(this.R.bones, row); const M = this.stand(o.x, y, o.z, o.yaw), tint = o.tint || [1, 1, 1]; for (const m of o.look === 'watch' ? WATCH : [o.look]) this.inst(m, M, row, { tint: o.look === 'watch' ? [.62, .64, .70] : tint, seed: -1 }); this.shade(o.x, o.z, kid ? .36 : .52, .5);
    const held = k => this.heldAt(b.b, k, o.x, y, o.z, o.yaw);
    if (o.act === 'hammer') { const [q, p] = held('R'); this.inst('mallet', this.mat(q, p), 0, {}); }
    else if (o.act === 'stir') { const [, p] = held('R'), S = [p[0] + sin(o.yaw) * .10, .74, p[2] + cos(o.yaw) * .10], q = v3.norm(v3.sub(p, S)), ax = v3.cross([0, 1, 0], q), s = v3.len(ax), qq = s > .001 ? qt.axis(v3.norm(ax), atan2(s, q[1])) : [0, 0, 0, 1]; this.inst('mallet', this.mat(qq, [p[0], p[1] - .08, p[2]], 1), 0, { tint: [.5, .5, .5] }); if (R0() < dt * 5) this.p({ k: 2, x: S[0] + rr(-.15, .15), y: .9, z: S[2] + rr(-.15, .15), vy: rr(.25, .5), vx: rr(-.05, .1), dr: .4, T: rr(1.2, 2.2), s: .16, gr: 1.6, c: [.16, .16, .17], a: .20 }); }
    else if (o.act === 'sew') this.inst('needlework', this.stand(o.x + sin(o.yaw) * .16, .515, o.z + cos(o.yaw) * .16, o.yaw), 0, { tint: [1.35, 1.4, 1.45] });
    else if (o.hold === 'pike') { const [q, p] = held('R'); this.inst('pike', this.mat(q, v3.add(p, qt.rot(q, [0, .12, 0]))), 0, {}); }
    else if (o.hold === 'sickle') { const [q, p] = held('R'); this.inst('sickle', this.mat(q, p), 0, {}); }
    else if (o.hold === 'lamp') { const [, p] = held('R'), s = .05 * sin(t * 2.2) * (1 + o.sp * 2); this.inst('lantern', this.mat(qt.mul(qt.axis([0, 1, 0], o.yaw), qt.axis([1, 0, 0], s)), [p[0], p[1] - .03, p[2]], .92), 0, {}); this.glow(p[0], p[1] - .19, p[2], .5, [.30, .17, .06]); now.push({ x: p[0], y: p[1] + .15, z: p[2], r: 6, k: 7, c: [1, .60, .26], shadow: 0, air: .5 }); }
    else if (o.hold === 'sack') { const s = b.b, c = cos(o.yaw), n = sin(o.yaw), ox = -.12, oz = -.03, oy = 1.56 + w[F.h + 1] + .02 * sin(o.ph * TAU * 2) * min(1, o.sp); this.inst('sackup', this.mat(qt.mul(qt.axis([0, 1, 0], o.yaw + PI / 2 - .15), qt.axis([0, 0, 1], -.10)), [o.x + ox * c + oz * n, oy, o.z - ox * n + oz * c], .92), 0, { tint: [1.5, 1.45, 1.35] }); }
    if (o.seat) this.inst(o.seat, this.stand(o.x - sin(o.yaw) * .14, 0, o.z - cos(o.yaw) * .14, o.yaw, .86), 0, {});
  },
};
