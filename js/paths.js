// What a bearer can become: three paths for each calling, the vows on them, and the four things a body is made of. Words and numbers only, no imports.
// a path: three rites (opened at levels 2, 4 and 8), a vow of three ranks (level 3), and a last vow that asks for eight points on its own path (level 10)
export const PATHS = {
  bell: [{ n: 'The Bell', t: 'Stun a crowd and ring on', a: ['toll', 'knell', 'fall'], v: 'resonance', z: 'greatbell_' }, { n: 'The Wall', t: 'Stand in the middle of it', a: ['rush', 'stand', 'callout'], v: 'thickhide', z: 'unmoved' }, { n: 'The Maul', t: 'One enormous blow at a time', a: ['reap', 'chain', 'anvil'], v: 'heavyhand', z: 'lastrites' }],
  crow: [{ n: 'Feathers', t: 'Cut them from afar', a: ['feathers', 'gale', 'murder'], v: 'keenedge', z: 'loose' }, { n: 'Blades', t: 'In among them, never still', a: ['reap', 'drop', 'flurry'], v: 'bloodlust', z: 'cuts' }, { n: 'Shade', t: 'Never where the blow lands', a: ['chain', 'scare', 'shroud'], v: 'slippery', z: 'nowhere' }],
  lamp: [{ n: 'Pitch', t: 'Set the ground alight', a: ['brand', 'ditch', 'pyre'], v: 'slowburn', z: 'wildfire' }, { n: 'Glass', t: 'Aim it and let go', a: ['flare', 'lance', 'snuff'], v: 'widewick', z: 'overflow' }, { n: 'Tallow', t: 'Let the candles do it', a: ['wisps', 'saint', 'noon'], v: 'softwax', z: 'oneeach' }],
  sexton: [{ n: 'The Host', t: 'An army of the dead', a: ['raise', 'order', 'unburied'], v: 'muster', z: 'host' }, { n: 'Bones', t: 'Do your own killing', a: ['spears', 'cage', 'shroud'], v: 'marrow', z: 'splinters' }, { n: 'The Grave', t: 'Hold them, sour them, eat them', a: ['grasp', 'sour', 'supper'], v: 'coldground', z: 'opengraves' }],
};
// the first spell of the two who throw things: known from the start at rank 1, on no path. 
export const BASIC = { lamp: 'cinder', sexton: 'nail' };
// the one skill each of the four knows from the first minute, its first rank a gift. The other two have theirs on a path of their own
export const FIRST = { bell: 'toll', crow: 'feathers', ...BASIC };
// what they can do that was learned, the first rite not counted
export const learnedN = C => Object.keys(C.sk).filter(k => C.sk[k] && k !== FIRST[C.cls]).length;
// vows. s: what each rank adds to the sums; the last ones do something of their own
export const VOWS = {
  resonance: { n: 'Resonance', t: 'The stunned and the held take $% more harm from you.', s: { stunX: 10 } }, thickhide: { n: 'Thick Hide', t: '+$ armour and +16 life for every rank.', s: { armour: 14, life: 16 } }, heavyhand: { n: 'Heavy Hand', t: 'Your weapon does $% more harm.', s: { might: 8 } },
  keenedge: { n: 'Keen Edge', t: '+$% critical chance, and criticals bite 8% deeper for every rank.', s: { crit: 3, critX: 8 } }, bloodlust: { n: 'Bloodlust', t: '+$% attack speed.', s: { aps: 6 } }, slippery: { n: 'Slippery', t: '+$% to slip a blow, and you walk 2% faster for every rank.', s: { evade: 4, speed: 2 } },
  slowburn: { n: 'Slow Burn', t: 'The burning take $% more harm from you.', s: { burnX: 10 } }, widewick: { n: 'Wide Wick', t: 'Anima comes back $% faster, and your lantern holds 8 more for every rank.', s: { oilRegen: 15, oil: 8 } }, softwax: { n: 'Soft Wax', t: 'Your spells do $% more harm.', s: { will: 8 } },
  muster: { n: 'Muster', t: '$ more of the dead may follow you, and they hit 8% harder for every rank.', s: { host: 1, pal: 8 } }, marrow: { n: 'Marrow', t: 'Your spells do $% more harm.', s: { will: 8 } }, coldground: { n: 'Cold Ground', t: 'The stunned and the held take $% more harm, and you have 14 more life for every rank.', s: { stunX: 8, life: 14 } },
  greatbell_: { n: 'The Great Bell', t: 'Every third heavy blow rings a Toll of its own.', z: 1 }, unmoved: { n: 'Unmoved', t: 'Under half your life you take a third less harm.', z: 1 }, lastrites: { n: 'Last Rites', t: 'A heavy blow ends any of the dead with less than a fifth of its life. Never a boss.', z: 1 },
  loose: { n: 'Loose Feathers', t: 'Every critical blow throws three feathers onward.', z: 1 }, cuts: { n: 'A Thousand Cuts', t: 'Each cut on the same one hurts 5% more than the last, up to half as much again.', z: 1 }, nowhere: { n: 'Nowhere to Strike', t: 'After a roll, your next blow is always critical.', z: 1 },
  wildfire: { n: 'Wildfire', t: 'The burning pass their fire to whoever stands near when they fall.', z: 1 }, overflow: { n: 'Overflow', t: 'Every third rite costs no Anima.', z: 1 }, oneeach: { n: 'One Candle Each', t: 'Each one you kill lights a small flame that hunts another.', z: 1 },
  host: { n: 'They All Get Up', t: 'The fallen near you rise by themselves and fight beside you for a while.', z: 1 }, splinters: { n: 'Splinters', t: 'Whoever dies to your rites bursts into flying bone.', z: 1 }, opengraves: { n: 'Open Graves', t: 'The held and the soured are pulled under once they have less than a fifth of their life. Never a boss.', z: 1 },
};
// the four things a body is made of. s: what one point adds. at: what opens at so many points
export const BODY = {
  might: { n: 'Might', t: 'Harder weapon blows', s: { might: 1.5 }, at: [[15, 'First Blood', 'Blows land 35% harder on the unhurt'], [35, 'Aftershock', 'A heavy blow is felt by all who stand near']] },
  haste: { n: 'Quickness', t: 'Faster, luckier, harder to hit', s: { aps: .55, crit: .35, evade: .18 }, at: [[15, 'Light Feet', 'For 3 seconds after a roll you move and strike 18% faster'], [35, 'Twice', 'One blow in seven lands twice']] },
  grit: { n: 'Grit', t: 'More life and armour', s: { life: 7, armour: 1.1, resist: .12 }, at: [[15, 'Second Breath', 'Near death you mend a third of your life. Once every 45 seconds'], [35, 'Spite', 'Whoever strikes you is struck back']] },
  will: { n: 'Will', t: 'Stronger spells, more Anima', s: { will: 1.5, oil: 1, oilRegen: .7 }, at: [[15, 'Clear Head', 'A kill with a rite gives back 5 Anima'], [35, 'Full Lantern', 'While your Anima is over two thirds, spells do 20% more harm']] },
};
export const BK = ['might', 'haste', 'grit', 'will'], APL = 3;
// at the third rank each rite offers two ways on. The first is in the rite itself; this is the other
export const FORK = {
  cinder: ['cheap', 'Costs less than half the Anima'], nail: ['mark', 'Whoever it strikes takes a fifth more harm for 4 seconds'],
  toll: ['mark', 'Whoever hears it takes a fifth more harm for 4 seconds'], knell: ['swift', 'Ready again in half the time'], fall: ['swift', 'Ready again in half the time'], rush: ['drain', 'Everyone you run down mends you'], stand: ['heavy', 'What rings back does half as much harm again'], callout: ['drain', 'Mends you twice as much'], reap: ['cheap', 'Costs less than half the Anima'], chain: ['swift', 'Ready again in half the time'], anvil: ['mark', 'Whoever is struck takes a fifth more harm for 4 seconds'],
  feathers: ['crit', 'Critical a quarter more often'], gale: ['cheap', 'Costs less than half the Anima'], murder: ['heavy', 'Four, but they tear half as hard again'], drop: ['drain', 'Everyone you land on mends you'], flurry: ['crit', 'Critical a quarter more often'], scare: ['swift', 'Ready again in half the time'], shroud: ['swift', 'Ready again in half the time'],
  brand: ['heavy', 'One pool, burning half as hard again'], ditch: ['swift', 'Ready again in half the time'], pyre: ['drain', 'Everyone it burns mends you'], flare: ['cheap', 'Costs less than half the Anima'], lance: ['crit', 'Critical a quarter more often'], snuff: ['swift', 'Ready again in half the time'], wisps: ['heavy', 'Three, but they burn half as hard again'], saint: ['heavy', 'One, but its fire is half as strong again'], noon: ['heavy', 'No wider, but it burns half as hard again'],
  raise: ['stout', 'Two, but twice as hard to put down'], order: ['swift', 'Ready again in half the time'], unburied: ['heavy', 'Three, but they hit half as hard again'], spears: ['heavy', 'One line, half as hard again'], cage: ['mark', 'Whoever is inside takes a fifth more harm for 4 seconds'], grasp: ['drain', 'The held feed you while they struggle'], sour: ['drain', 'Mends you for every one that stands in it'], supper: ['feed', 'Your dead eat too, and are made whole'],
};
const LV = [2, 4, 8], WHERE = {}; for (const c in PATHS) { WHERE[c] = {}; PATHS[c].forEach((p, i) => { p.a.forEach((k, j) => { WHERE[c][k] = { p: i, lv: k === FIRST[c] ? 1 : LV[j], max: 5 }; }); WHERE[c][p.v] = { p: i, lv: 3, max: 3 }; WHERE[c][p.z] = { p: i, lv: 10, max: 1, ask: 8 }; }); if (BASIC[c]) WHERE[c][BASIC[c]] = { p: -1, lv: 1, max: 5 }; }
export const whereIs = (cls, k) => (WHERE[cls] || {})[k];
export const spentOn = (C, i) => { const p = (PATHS[C.cls] || [])[i]; return p ? [...p.a, p.v].reduce((n, k) => n + (C.sk[k] || 0), 0) : 0; };
export const mayLearn = (C, k) => { const w = whereIs(C.cls, k); return !!w && C.lv >= w.lv && (C.sk[k] || 0) < w.max && (!w.ask || spentOn(C, w.p) >= w.ask); };
export const hasVow = (C, k) => !!(C.sk[k] && whereIs(C.cls, k));
export const bodyOf = C => C.at || (C.at = { might: 0, haste: 0, grit: 0, will: 0 });
// an older bearer is owed what the levels since would have given
export function owe(C) { const A = bodyOf(C); for (const k of BK) A[k] = A[k] | 0; const have = BK.reduce((n, k) => n + A[k], 0); if (C.ap === undefined) C.ap = Math.max(0, APL * (C.lv - 1) - have); return C; }
