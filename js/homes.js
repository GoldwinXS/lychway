// Who lives beside the road. Each camp has a reason to be there and people at work in it, and more of them the further you have come.
// What stands about is built with the place; the people come and go with the story, so they are set down when you arrive.
import { rngOf, sin, cos, hypot, PI, atan2 } from './util.js';
const Q = PI / 4;
// [mesh, x, z, turn, what it blocks: radius or [half x, half z], more]
const YARD = {
  // where the dead were set down for a night on their way up to the chapel. Boxes are made here, and what goes in them is sewn here
  field: { near: [20.5, 19], put: [['trestle', 7.2, 2.9, .35, [1, .4], { lit: [-.6, -1.2] }], ['coffpile', 8.7, 5.0, 1.35, [1, .75]], ['linen', -8.0, -2.4, Q * 2 + .06, 0, { posts: 2.42 }], ['nameboard', 2.2, -8.6, .16, [1.25, .25], { wax: 1 }], ['cookpot', -4.2, .4, .4, .55, { fire: 1 }], ['garland', 3.7, -3.0, .22, 0, { posts: 2.5, lamps: 1 }], ['woodpile', -3.4, 8.7, -.32, [1.2, .35]], ['cottage', -16.6, -1.5, Q * 2, [2.9, 2.2], { far: 1, lit: [2.9, -1.0] }], ['cottage', 4.6, -14.6, .1, [2.9, 2.2], { far: 1, lit: [.9, 3.0] }], ['bucket', -4.9, -3.3, 1, 0, { y: .29 }], ['bucket', -5.5, -3.0, 2, 0, { y: .29 }]] },
  // they catch eels off the quay, and used to sink their dead off it
  fen: { put: [['cookpot', 1.6, -4.6, .4, .55, { fire: 1 }], ['garland', -2.4, 3.7, -.5, 0, { posts: 2.5, lamps: 1 }], ['netrack', -8.2, -.2, 1.35, [1.2, .25], { lit: [.2, 1.5] }], ['woodpile', 7.9, -4.9, -.7, [1.2, .35]], ['nameboard', -3.8, -6.6, .5, [1.25, .25], { wax: 1 }], ['eelpot', 2.7, -5.3, 1, .3], ['eelpot', 3.0, -4.7, 2.2, .3], ['bucket', .6, -5.2, 1, 0, { y: .29 }]] },
  // a town that walked out behind a coffin and did not go home
  rime: { put: [['cookpot', -2.4, -3.6, .2, .55, { fire: 1 }], ['garland', 2.9, -4.4, .10, 0, { posts: 2.5, lamps: 1 }], ['trestle', -7.6, -1.0, 1.15, [1, .4]], ['woodpile', 3.0, -7.0, .1, [1.2, .35]], ['nameboard', -6.4, -6.9, .75, [1.25, .25], { wax: 1 }], ['coffpile', 8.8, -1.8, 1.4, [1, .75]]] },
  // under cloth, sewing more of it
  pale: { put: [['linen', 2.4, -8.4, -.12, 0, { posts: 2.42, lit: [-.7, 1.7] }], ['linen', 8.6, -1.6, 1.35, 0, { posts: 2.42 }], ['cookpot', -3.4, -4.0, .2, .55, { fire: 1 }], ['garland', -4.6, 1.9, 1.2, 0, { posts: 2.5, lamps: 1 }], ['nameboard', -7.4, -5.2, .9, [1.25, .25], { wax: 1 }], ['bucket', 4.7, 4.6, 1, 0, { y: .29 }], ['bucket', 4.3, 5.1, 1, 0, { y: .29 }]] },
  // the last clearing: they burn back what grows in the night
  hush: { put: [['woodpile', 2.2, -8.2, .05, [1.2, .35]], ['woodpile', 8.7, -1.8, 1.4, [1.2, .35]], ['cookpot', -3.4, -4.0, .2, .55, { fire: 1 }], ['garland', -4.6, 1.9, 1.2, 0, { posts: 2.5, lamps: 1 }], ['trestle', 3.6, -3.8, .3, [1, .4]], ['nameboard', -7.4, -5.2, .9, [1.25, .25], { wax: 1 }]] },
  // everyone who came, and nobody who was here before
  works: { put: [['cookpot', 2.0, -5.0, .2, .55, { fire: 1 }], ['garland', -2.6, 3.4, -.35, 0, { posts: 2.5, lamps: 1 }], ['trestle', 7.6, -1.6, 1.2, [1, .4]], ['coffpile', 8.4, 1.6, 1.4, [1, .75]], ['nameboard', -7.6, 1.6, 1.4, [1.25, .25], { wax: 1 }]] },
};
export function yard(L, key, seed) {
  const Y = YARD[key]; if (!Y || !L.safe) return; const R = rngOf((seed ^ 0x51f3) >>> 0), [cx, cz] = L.safe; L.yard = [];
  for (const [m, a, b, ry, hold, o = {}] of Y.put) { const x = cx + a, z = cz + b, y = (L.y ? L.y(x, z) : 0) + (o.y || 0), at = (u, v) => [x + cos(ry) * u + sin(ry) * v, z - sin(ry) * u + cos(ry) * v]; L.put(m, x, y, z, { ry, seed: R() * 10 }); L.yard.push([m, x, z]);
    if (typeof hold === 'number') { if (hold) L.block(x, z, hold); } else L.blockBox(x, z, hold[0], hold[1], ry);
    if (o.posts) for (const s of [-1, 1]) L.block(...at(s * o.posts, 0), .14);
    if (o.fire) { L.flame(x, .10, z, .30); L.flame(x + .1, .08, z + .06, .22); L.light({ x, y: .9, z, r: 6, k: 9, c: [1, .52, .2], shadow: 0, seed: R() * 99 }); }
    if (o.wax) { for (let i = 0; i < 5; i++) { const [u, v] = at(-.8 + i * .4 + R.r(-.08, .08), .20); L.candles(u, y + .54, v, R() < .4 ? 1 : 0, R() < .75 ? 1 : 0); } const [u, v] = at(0, .9); L.light({ x: u, y: 1.1, z: v, r: 5, k: 6, c: [1, .58, .25], shadow: 0, seed: R() * 99 }); }
    if (o.lamps) { const [u, v] = at(0, .1); L.light({ x: u, y: 2.1, z: v, r: 8, k: 10, c: [1, .58, .26], shadow: 0, seed: R() * 99 }); }
    if (o.lit) { const [u, v] = at(...o.lit); L.light({ x: u, y: 1.3, z: v, r: 5.5, k: 5, c: [1, .60, .27], shadow: 0, fl: 0, seed: R() * 99 }); } }
}
// ---- the people. look: which body, and a tint; act: what they do; at: x, z, turn, from the middle of the camp; walk: where they go
// tell: from which point in the story, one line at a time
const FROM = { field: 0, fen: 8, rime: 13, pale: 18, hush: 23, works: 28 }, END = { field: 7, fen: 12, rime: 17, pale: 22, hush: 27, works: 32 };
const HARL = { id: 'harl', n: 'Harl the joiner', look: 'joiner', act: 'hammer' }, YS = { id: 'ysolde', n: 'Ysolde the shroud-sewer', look: 'weaver', act: 'sew' }, PIM = { id: 'pim', n: 'Pim, who minds the lamps', look: 'child', act: 'walk', hold: 'lamp' }, DOR = { id: 'dorrick', n: 'Dorrick the porter', look: 'porter', act: 'walk', hold: 'sack' }, CORR = { id: 'corr', n: 'The widow Corr', look: 'veiled', act: 'bow' }, BRAM = { id: 'bram', n: 'Bram, on watch', look: 'watch', act: 'guard', hold: 'pike' };
const FOLK = {
  field: [
    { ...HARL, to: 13, at: [7.0, 1.95, .35], tell: [[0, ['Six foot by two. That does for most people.', 'I measure by eye. You get so you can.', 'Lately I’ve been putting the nails in from the outside only. Seems polite.']], [6, ['First night in a month that nobody’s knocked on the inside of one.', 'That’s three I’ve made and not needed. I hardly know what to do with my hands.']], [8, ['They’ll want boxes down at the water too, I shouldn’t wonder.']]] },
    { ...YS, to: 18, at: [-1.5, 2.45, 2.84], tell: [[0, ['A shroud wants no pockets. People forget that.', 'I double the stitch at the hem now. It never used to need it.', 'Yours held up well, I thought.']], [6, ['I’ve got cloth over, for once. I could make a shirt.']]] },
    { ...CORR, to: 26, at: [1.6, -7.3, 3.3], tell: [[0, ['One nail for each of them. Mine’s the crooked one.', 'He came home on Tuesday. I didn’t let him in.', 'He was very polite about it. He knocked.']], [6, ['It’s quiet out there. I’ve left the door open, in case.']], [8, ['I still set the two cups out.']]] },
    { ...PIM, to: 8, walk: [[-1.6, -5.6], [4.6, -4.2], [6.4, .8], [1.6, 3.6], [-2.9, 3.6]], tell: [[0, ['I do the lamps. You do the road.', 'If mine goes out I’m to run. It hasn’t gone out.', 'Osric says you’re the good kind.']], [6, ['I’m coming on the cart. Osric doesn’t know yet.']]] },
    { ...DOR, to: 8, walk: [[-3.2, -3.4], [-2.9, 1.7], [4.9, 6.3], [-2.9, 1.7]], tell: [[0, ['Mind your back.', 'Water, wood and boxes. The boxes are lightest, till they’re not.', 'I carried you up here, you know. You were no trouble.']], [6, ['I’d carry a day like this about with me if I could.']]] },
    { ...BRAM, to: 21, at: [-5.2, -5.4, -2.36], tell: [[0, ['Nobody’s come in by this gate walking the right way for a month.', 'If they’re slow, let them pass. It’s the ones in a hurry you want to hit.', 'I nod to the ones I knew.']], [6, ['They’ve started going the right way again. I counted eleven.']]] },
    { id: 'nan', n: 'Nan Tolley', look: 'weaver', tint: [.50, 1.0, 1.0], act: 'stir', from: 6, at: [-4.15, 1.35, 3.1], tell: [[6, ['We went to my sister’s when it started. Then the bell stopped, so we came home.', 'It’s mostly turnip. Sit down anyway.', 'There’s a light in our window again. You can see it from the road.']]] },
    { id: 'wat', n: 'Wat Tolley', look: 'joiner', tint: [.86, .95, 1.1], act: 'warm', from: 6, at: [1.25, 1.15, -2.3], tell: [[6, ['She’d packed the clock. We carried that clock nine miles.', 'I keep listening for it. The bell, I mean. You’d think I’d missed it.']]] },
  ],
  fen: [
    { ...PIM, to: 13, walk: [[2.6, 3.6], [-2.6, 4.2], [-5.0, .6], [-1.6, -2.9], [3.4, -2.6]], tell: [[8, ['I came in the cart. Under the sacking.', 'The lamps burn blue here. I don’t like to say so.', 'If you fall in, keep hold of the light. That’s the rule.']], [11, ['They let me ring the hand-bell for the fog. Nobody came to it. That’s good, isn’t it?']]] },
    { ...DOR, to: 13, walk: [[4.4, .4], [3.4, -3.6], [-2.4, 2.6], [1.2, 5.4]], tell: [[8, ['Everything’s heavier wet.', 'There’s a knack to carrying on boards. Don’t stop.']], [11, ['That’s the first dry sack I’ve lifted since we came.']]] },
    { id: 'maud', n: 'Maud, who mends nets', look: 'weaver', tint: [.72, 1.0, 1.02], act: 'sew', at: [-6.9, .05, 1.35], seat: 'crate', tell: [[8, ['You sink them with a stone and a coin, and you go home. That’s how it’s done.', 'I’ve had my mother up in this net twice.', 'Eels don’t mind. That’s what bothers me about eels.']], [11, ['Empty since morning. Just eels. I had a cry about it.']]] },
    { id: 'reave', n: 'Old Reave', look: 'porter', tint: [.78, .9, .86], act: 'stir', at: [1.75, -3.65, 3.2], tell: [[8, ['Eel. It’s always eel.', 'He used to wave, the Ferryman. When he only went the one way.', 'I sold him that oar.']], [11, ['I’ll row it myself now. Somebody has to, and the pay’s in eels.']]] },
    { id: 'ebb', n: 'A woman at the names', look: 'veiled', tint: [.9, 1.05, 1.1], act: 'bow', at: [-3.3, -5.4, 3.6], tell: [[8, ['I put the coin under her tongue myself.', 'She asked me for it back.']], [11, ['She went past me this morning, going the right way. She didn’t look round.']]] },
    { id: 'joan', n: 'Jon Ebb', look: 'joiner', tint: [.8, .95, .95], act: 'warm', from: 11, at: [1.3, 1.1, -2.3], tell: [[11, ['We’d been living in the church loft. You can come down from a loft when the water’s quiet.', 'Is that a real fire? I’d forgotten they were warm.']]] },
  ],
  rime: [
    { ...PIM, to: 18, walk: [[2.6, 3.4], [-1.2, 4.0], [-4.4, 1.6], [-3.6, -1.8], [3.0, -2.8]], tell: [[13, ['You mustn’t lick the lamp-post. I’m only telling you.', 'They’re not all statues. I waved at one and it was a while before I was sure.']], [16, ['It stopped snowing on me, and I looked up, and there were stars.']]] },
    { ...HARL, to: 18, at: [-6.5, -1.3, -1.95], tell: [[13, ['It’s a small one. I’m taking my time over it.', 'They had a silver one made for him. You can’t bury silver. It wants digging up.']], [16, ['It fitted. I knew it would.']]] },
    { ...DOR, to: 18, walk: [[3.0, -5.9], [-.9, -4.2], [-3.4, 3.0], [3.4, -3.4]], tell: [[13, ['Wood. All day, wood.', 'I set a sack down by the ice and it walked off. I didn’t look into it.']], [16, ['I was one of the four who carried him. He weighed nothing.']]] },
    { id: 'edda', n: 'Edda, who keeps the fire', look: 'weaver', tint: [.70, .95, 1.5], act: 'stir', at: [-2.35, -2.65, 3.2], tell: [[13, ['Nine days we walked behind him. On the tenth it snowed and most of us stopped.', 'It mustn’t go out. That’s the only thing I was told.', 'She sends down for soup, some nights. She sends for two bowls.']], [16, ['They’re coming in off the ice, a few at a time. I’ll want a bigger pot.']]] },
    { id: 'proc', n: 'One of the procession', look: 'veiled', tint: [.95, 1.0, 1.15], act: 'bow', at: [-5.6, -5.5, 3.9], tell: [[13, ['We were told to keep in step.', 'I can’t remember which of us was family.']], [16, ['We’ve been told we can go home. I was hoping somebody would know the way.']]] },
    { id: 'thaw', n: 'A boy who was a statue', look: 'child', tint: [.82, .95, 1.2], act: 'warm', from: 16, at: [1.2, 1.1, -2.3], tell: [[16, ['I was only going to stand still for a minute.', 'My hands hurt. She says that’s how you can tell.']]] },
  ],
  pale: [
    { ...PIM, to: 23, walk: [[2.6, 3.4], [-1.2, 4.4], [-5.2, 3.2], [-3.4, -2.0], [2.4, -3.2]], tell: [[18, ['I’m to count to forty between flashes. I’m good at forty.', 'My lamp’s no use here. I carry it anyway.']], [21, ['It’s dark! It’s properly dark! Look, you can see mine from there!']]] },
    { ...YS, to: 28, at: [1.8, -7.2, .1], seat: 'crate', tell: [[18, ['It’s the biggest hem I’ve ever turned.', 'Somebody cut the old cloth. It didn’t tear. You can tell by the thread.', 'If I run out of linen we’re using the tents.']], [21, ['There. Nobody will ever look at the stitching, and it’s the best I’ve done.']]] },
    { ...DOR, to: 23, walk: [[4.6, 3.6], [-2.4, -2.9], [6.4, -2.8], [2.2, 2.8]], tell: [[18, ['Water. Two buckets there, one and a half back.', 'The tent’s hot, the salt’s hot, and I’ve been told not to whistle.']], [21, ['Somebody tell me when it’s morning. I want to sleep through it.']]] },
    { id: 'jory', n: 'Jory, a salter', look: 'joiner', tint: [1.15, 1.1, 1.0], act: 'stir', at: [-3.3, -3.05, 3.2], tell: [[18, ['Don’t ask what’s in it. Ask if it’s salted.', 'We laid them out neat, feet to the east. They get up and they’re still neat. It’s horrible.']], [21, ['I’ll dig, now. There’s earth if you go down far enough. We never thought to go down.']]] },
    { id: 'sister', n: 'A sister of the house', look: 'veiled', tint: [2.6, 2.5, 2.3], act: 'bow', at: [-6.6, -4.1, 4.0], tell: [[18, ['There were nine of us to hold the cloth. I had a corner.', 'My arms were tired. That’s all it was. My arms were tired.']], [21, ['You put it back. I can’t look at you. I will, in a while.']]] },
    { ...BRAM, from: 21, to: 28, at: [6.9, 4.6, .8], tell: [[21, ['Lychgate’s quiet, so they sent me after you.', 'Four days I’ve walked and not hit anybody. I’m out of practice.']]] },
  ],
  hush: [
    { ...PIM, to: 28, walk: [[2.6, 3.4], [-1.2, 4.4], [-5.2, 3.2], [-3.4, -2.0], [2.0, -2.4]], tell: [[23, ['There’s a frog that lives in the well-bucket. I’ve called him Osric.', 'I dropped a crust and it had leaves on by supper.']], [26, ['You can hear the bees now. They’d stopped to listen, before.']]] },
    { ...HARL, to: 28, at: [3.35, -2.85, .3], tell: [[23, ['I can’t use the wood here. I cut a board this morning and it bled.', 'I nail them shut and they put out shoots.']], [26, ['Look at that. Dead timber. Lovely stuff.']]] },
    { ...DOR, to: 28, walk: [[2.2, -6.9], [-.9, -4.4], [-3.0, 2.8], [6.9, -1.8]], tell: [[23, ['We burn it all night and it’s back by morning.', 'I leaned on a tree and it leaned back.']], [26, ['I put a sack down an hour ago and it’s still a sack.']]] },
    { id: 'marl', n: 'Marl, who keeps bees', look: 'weaver', tint: [.80, 1.10, .62], act: 'stir', at: [-3.3, -3.05, 3.2], tell: [[23, ['You must tell the bees when somebody dies. I’m hoarse.', 'They won’t go near the big tree. I’d take that as advice.']], [26, ['I told them it was over. They’d like that in writing.']]] },
    { id: 'ash', n: 'A man with a sickle', look: 'joiner', tint: [.82, 1.0, .74], act: 'guard', hold: 'sickle', at: [-8.4, 2.6, -1.5], tell: [[23, ['Cut the bud, not the body. The body’s only where it’s standing.', 'I planted my brother here. I’ve cut him back four times.']], [26, ['He’s stayed down. I’ve hung the sickle on his stone. No, this is my other one.']]] },
    { ...CORR, from: 26, to: 99, at: [-6.6, -4.1, 4.0], tell: [[26, ['I came to take my nail back, if they’ll let me.', 'I walked. It’s not so far when you’re going to somebody.']]] },
  ],
  works: [
    { ...PIM, to: 33, walk: [[2.4, 2.8], [-1.0, 4.6], [-4.2, 1.6], [-3.0, -2.2], [1.0, -2.9]], tell: [[28, ['I’m not frightened. I’m holding the lamp for you, not me.', 'It’s warm, though. That’s something.']]] },
    { ...HARL, to: 33, at: [6.6, -1.9, 1.2], tell: [[28, ['They’ve no use for boxes here, so I’m making one out of spite.', 'If he’d had one of mine, he’d have stayed in it.']]] },
    { ...YS, to: 33, at: [-2.55, 1.35, 1.3], tell: [[28, ['I brought yours. It’s washed. You needn’t have it yet.', 'Everything I’ve ever sewn has come this way. I’d like a word with whoever’s been burning it.']]] },
    { ...DOR, to: 33, walk: [[4.6, -3.0], [2.2, -3.6], [-3.6, 4.4], [3.4, 2.2]], tell: [[28, ['I’ve set down everything I came with. My shoulder doesn’t know what to do.', 'If it’s all the same, I’ll carry you back up after.']]] },
    { ...BRAM, to: 33, at: [-4.4, -3.2, -2.4], tell: [[28, ['Last gate there is, I reckon. I’ll mind it.', 'If anything comes up that road that isn’t you, I’ll nod to it first.']]] },
    { ...CORR, to: 33, at: [-6.2, 1.7, -1.75], tell: [[28, ['I found him. He was in the third row. I told him to wait there.']]] },
    { id: 'reave', n: 'Old Reave', look: 'porter', tint: [.78, .9, .86], act: 'stir', at: [2.1, -4.05, 3.2], tell: [[28, ['It’s eel.', 'I thought, if they’re all being fetched from here, somebody should come who knows the way across.']]] },
  ],
  dawn: [
    { ...PIM, walk: [[-1.6, -5.6], [4.6, -4.2], [6.4, .8], [1.6, 3.6], [-2.9, 3.6]], tell: [[0, ['I put them all out. You don’t need lamps when it’s like this. I went round twice to be sure.']]] },
    { ...HARL, act: 'warm', at: [1.25, 1.15, -2.3], tell: [[0, ['I’m thinking of tables. People need tables.']]] },
    { ...YS, at: [-1.5, 2.45, 2.84], tell: [[0, ['It’s a shirt. It’s for the boy.']]] },
    { ...DOR, act: 'warm', hold: 0, at: [-1.5, -1.2, .9], tell: [[0, ['I haven’t carried a thing all day.']]] },
    { ...CORR, at: [1.6, -7.3, 3.3], tell: [[0, ['I’ve put his nail back in. Straight, this time.']]] },
    { ...BRAM, at: [-5.2, -5.4, -2.36], tell: [[0, ['Nothing to report. I’ve been wanting to say that all my life.']]] },
    { id: 'nan', n: 'Nan Tolley', look: 'weaver', tint: [.50, 1.0, 1.0], act: 'stir', at: [-4.15, 1.35, 3.1], tell: [[0, ['Still turnip. But look at the light on it.']]] },
  ],
};
// set down whoever is here now. Called each time you arrive; those who have gone on are taken away
export function people(L, key, m) {
  const K = L.dawn ? 'dawn' : key, F = FOLK[K]; L.things = L.things.filter(t => !t.folk); if (!F || !L.safe) return; const [cx, cz] = L.safe; m = L.dawn ? 0 : Math.max(m, FROM[key]); L.folkOn = 1;
  F.forEach((f, i) => { if (m < (f.from || 0) || f.to !== undefined && m >= f.to) return; const w = f.walk, p = w ? [cx + w[0][0], cz + w[0][1], 0] : [cx + f.at[0], cz + f.at[1], f.at[2]]; const tell = f.tell.filter(q => q[0] <= m).pop();
    L.things.push({ id: 'folk' + f.id, k: 'npc', folk: 1, who: f.id, look: f.look, tint: f.tint, act: f.act, hold: f.hold, seat: f.seat, n: f.n, x: p[0], z: p[1], yaw: p[2], y0: p[2], r: 1.9, say: 'Listen', tell: tell ? tell[1] : ['…'], way: w && w.map(q => [cx + q[0], cz + q[1]]), wi: 1, wait: i % 3, sp: 0, ph: i * .37, seed: i * 1.7 + 1, done: 0 });
    L.homes = L.homes || {}; if (!w && f.act !== 'sew' && !L.homes[f.id]) { L.homes[f.id] = 1; L.block(p[0], p[1], .34); } });
}
// which way they go and how fast. They go round what is in the way, and wait when you come close
export function roam(o, H, L, dt) {
  const d = hypot(H.x - o.x, H.z - o.z), W = o.way, kid = o.look === 'child'; let v = 0, q = W[o.wi], dx = q[0] - o.x, dz = q[1] - o.z, l = hypot(dx, dz);
  if (o.wait > 0) o.wait -= dt; else if (d > 1.7) { if (l < .18 || (o.stuck || 0) > 1.6) { o.wi = (o.wi + 1) % W.length; o.wait = (kid ? 1.2 : 2.5) + ((o.steps = (o.steps || 0) + 1) * .618 % 1) * 3; o.stuck = 0; } else v = Math.min(kid ? 1 : .92, l * 1.6 + .15); }
  o.sp += (v - o.sp) * (1 - Math.exp(-5 * dt)); if (!v || o.sp < .02) return; dx /= l; dz /= l; let x = o.x + dx * o.sp * dt, z = o.z + dz * o.sp * dt;
  const near = o.nearS && o.nearK === L.solid.length ? o.nearS : (o.nearK = L.solid.length, o.nearS = L.solid.filter(s => hypot(s[0] - L.safe[0], s[1] - L.safe[1]) < 14)); for (const s of near) { const a = x - s[0], b = z - s[1], r = s[2] + .24, k = hypot(a, b); if (k < r && k > .001) { const nx = a / k, nz = b / k, tx = -nz, tz = nx, g = tx * dx + tz * dz >= 0 ? 1 : -1; x = s[0] + nx * r + tx * g * o.sp * dt * .8; z = s[1] + nz * r + tz * g * o.sp * dt * .8; } }
  const mx = x - o.x, mz = z - o.z, m = hypot(mx, mz), gain = l - hypot(q[0] - x, q[1] - z); o.stuck = gain < o.sp * dt * .12 ? (o.stuck || 0) + dt : Math.max(0, (o.stuck || 0) - dt); if (!L.open(x, z)) { o.stuck = 9; return; } if (m > .0005) o.y0 = atan2(mx, mz); o.x = x; o.z = z;
}
export const stops = key => Object.keys(FROM).includes(key);
