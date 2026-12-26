// Room in the bag. Every kind of thing takes up squares, w by h. A thing lying in a grid remembers its corner in p: [column, row, page]. Plain sums only: no page, no pictures.
import { min, max, floor } from './util.js';
export const SIZE = { spade: [2, 4], sword: [1, 3], falchion: [1, 3], warsword: [1, 4], maul: [2, 4], bellhammer: [2, 4], pike: [1, 4], glaive: [2, 4], sickles: [2, 3], hooks: [2, 2], lampstaff: [1, 4], censer: [2, 3], crosier: [1, 4], lantern: [1, 2], storm: [1, 2], votive: [2, 2], hood: [2, 2], cowl: [2, 2], kettle: [2, 2], mask: [2, 2], coat: [2, 3], oxhide: [2, 3], mail: [2, 3], plate: [2, 3], gloves: [2, 2], grips: [2, 2], boots: [2, 2], treads: [2, 2], ring: [1, 1], charm: [1, 1], rope: [2, 1], strap: [2, 1], girdle: [2, 1], bandolier: [2, 2] };
export const BAGW = 8, BAGH = 6, TRW = 8, TRH = 8, TRP = 4, STW = 8, STH = 7;
export const size = it => SIZE[it.b] || [1, 1];
const ok = p => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]);
export const inside = (it, x, y, w, h) => { const [a, b] = size(it); return x >= 0 && y >= 0 && x + a <= w && y + b <= h; };
// everything that lies where this would
export function under(L, it, x, y, pg = 0) { const [w, h] = size(it); return L.filter(o => { if (o === it || !ok(o.p) || (o.p[2] || 0) !== pg) return false; const [a, b] = size(o); return x < o.p[0] + a && o.p[0] < x + w && y < o.p[1] + b && o.p[1] < y + h; }); }
export const at = (L, x, y, pg = 0) => L.find(o => { if (!ok(o.p) || (o.p[2] || 0) !== pg) return false; const [a, b] = size(o); return x >= o.p[0] && x < o.p[0] + a && y >= o.p[1] && y < o.p[1] + b; });
// the first place it fits, column by column so that long things stand side by side
export function room(L, it, w = BAGW, h = BAGH, pages = 1, from = 0) { const [a, b] = size(it); for (let i = 0; i < pages; i++) { const g = (i + from) % pages; for (let x = 0; x + a <= w; x++) for (let y = 0; y + b <= h; y++) if (!under(L, it, x, y, g).length) return g ? [x, y, g] : [x, y]; } return null; }
export function put(L, it, w, h, pages, from) { const p = room(L, it, w, h, pages, from); if (!p) return false; it.p = p; L.push(it); return true; }
export const pagesOf = L => max(TRP, ...L.map(i => ok(i.p) ? (i.p[2] || 0) + 1 : 1));
// give everything a proper place. What has one keeps it; what does not fit is handed back, never thrown away
export function settle(L, w = BAGW, h = BAGH, grow = 0) { const keep = [], rest = []; for (const it of L) { if (ok(it.p) && (grow || !it.p[2]) && inside(it, it.p[0], it.p[1], w, h) && !under(keep, it, it.p[0], it.p[1], it.p[2] || 0).length) keep.push(it); else rest.push(it); } rest.sort((a, b) => big(b) - big(a)); const out = []; for (const it of rest) { delete it.p; if (put(keep, it, w, h, grow ? pagesOf(keep) : 1)) continue; if (grow) { it.p = [0, 0, pagesOf(keep)]; keep.push(it); } else out.push(it); } L.length = 0; L.push(...keep); return out; }
const big = it => { const [a, b] = size(it); return a * b * 10 + b; };
// pack it neatly: like with like, large first. Changes nothing but places, and nothing at all if it cannot do better
export function tidy(L, w = BAGW, h = BAGH, pages = 1) { const was = L.map(i => i.p), ord = { weapon: 0, coat: 1 }; for (const by of [(a, b) => size(b)[1] - size(a)[1] || size(b)[0] - size(a)[0] || (a.b < b.b ? -1 : a.b > b.b ? 1 : b.q - a.q), (a, b) => big(b) - big(a) || (a.b < b.b ? -1 : 1)]) { const S = [...L].sort(by), K = []; let good = 1; for (const it of S) { delete it.p; } for (const it of S) if (!put(K, it, w, h, pages)) { good = 0; break; } if (good) { L.length = 0; L.push(...K); return true; } } L.forEach((it, i) => it.p = was[i]); return false; }
