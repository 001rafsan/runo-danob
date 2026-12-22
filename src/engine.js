// RUNO Danob (দানব): walk a ring of 24 squares, catch wild monsters in the grass, beat trainers, win the gym badges.
// Monsters are cards: element (fire r, water b, leaf g, bolt y, stone o) and power. Pure rules: no screen, no network.
export const EL = { r: 'আগুন', b: 'পানি', g: 'পাতা', y: 'বিদ্যুৎ', o: 'পাথর' };
export const BEATS = { r: 'g', g: 'b', b: 'r', y: 'b', o: 'y' }; // fire burns leaf, leaf drinks water, water douses fire, bolt shocks water, stone grounds bolt
export const KINDS = {
  r: [['আগুনি', 2], ['চুলাবাঘ', 3], ['ফ্লেমু', 4], ['লাভাঙ্গা', 5], ['অগ্নিরাজ', 6]], b: [['ঝিনুকু', 2], ['ব্যাঙাচি', 3], ['ঢেউলি', 4], ['জলহাতি', 5], ['সাগরদৈত্য', 6]],
  g: [['পাতুল', 2], ['কাঁটাবন', 3], ['লতাবীর', 4], ['বাঁশবাঘ', 5], ['বটরাজ', 6]], y: [['ঝিলিক', 2], ['চমকু', 3], ['বজ্রু', 4], ['ঝড়োপাখি', 5], ['মেঘনাদ', 6]],
  o: [['নুড়ি', 2], ['কাঁকর', 3], ['পাথুরে', 4], ['শিলাবীর', 5], ['পাহাড়ি', 6]],
};
// the ring: s start, g grass (with its element), t trainer, m gym (element), h shop
export const SQ = [
  { k: 's' }, { k: 'g', e: 'g' }, { k: 'g', e: 'b' }, { k: 'm', e: 'r', pow: 3 }, { k: 'g', e: 'y' }, { k: 't' },
  { k: 'h' }, { k: 'g', e: 'r' }, { k: 'g', e: 'o' }, { k: 'm', e: 'b', pow: 4 }, { k: 'g', e: 'g' }, { k: 't' },
  { k: 't' }, { k: 'g', e: 'b' }, { k: 'g', e: 'y' }, { k: 'm', e: 'g', pow: 5 }, { k: 'g', e: 'r' }, { k: 'h' },
  { k: 'h' }, { k: 'g', e: 'o' }, { k: 'g', e: 'g' }, { k: 'm', e: 'y', pow: 6 }, { k: 'g', e: 'b' }, { k: 't' },
];
export const RING = SQ.length, GYM_NAME = { r: 'অগ্নিগিরি জিম', b: 'নদীঘাট জিম', g: 'সুন্দরবন জিম', y: 'মেঘমহল জিম' };
export const catchNeed = pow => Math.min(6, pow); // the die you need with a ball
const bonus = (a, d) => BEATS[a] === d ? 2 : 0;
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class Game {
  constructor({ n = 4, rnd = Math.random, rules = 'classic' } = {}) {
    n = Math.max(2, Math.min(4, n | 0 || 4)); const quick = rules === 'quick';
    Object.assign(this, { n, rnd, rules, need: quick ? 2 : 3, rounds: quick ? 14 : 24, round: 1, over: false, winner: -1, winners: [], gained: 0, prize: 0, phase: 'roll', turn: Math.floor(rnd() * n),
      pos: Array(n).fill(0), balls: Array(n).fill(3), badges: Array.from({ length: n }, () => []), foe: null, die: 0, die2: 0, nextId: 1, last: null });
    const starters = ['r', 'b', 'g', 'y'];
    this.hands = Array.from({ length: n }, (_, p) => [this.make(starters[(p + Math.floor(rnd() * 4)) % 4], 3)]);
  }
  make(e, pow) { const k = KINDS[e].find(x => x[1] === pow) || KINDS[e][0]; return { id: this.nextId++, c: e, v: String(k[1]), name: k[0] }; }
  wild(e) { const r = this.rnd(), pow = r < .34 ? 2 : r < .62 ? 3 : r < .82 ? 4 : r < .95 ? 5 : 6; return this.make(e, pow); }
  power(c) { return +c.v; }
  strength(p) { return this.hands[p].reduce((a, c) => a + this.power(c), 0); }
  roll(p) {
    if (this.over || p !== this.turn || this.phase !== 'roll') return false;
    const d = 1 + Math.floor(this.rnd() * 6), from = this.pos[p], to = (from + d) % RING; this.die = d;
    const res = { die: d, from, to }; if (to < from) { this.balls[p]++; res.lap = true; }
    this.pos[p] = to; const s = SQ[to];
    if (s.k === 'g') { if (this.balls[p] > 0) { this.foe = this.wild(s.e); this.phase = 'catch'; res.wild = this.foe; } else res.noBalls = true; }
    else if (s.k === 't') { const els = Object.keys(EL), e = els[Math.floor(this.rnd() * els.length)]; this.foe = this.make(e, 2 + Math.floor(this.rnd() * 4)); this.foe.trainer = true; this.phase = 'battle'; res.trainer = this.foe; }
    else if (s.k === 'm' && !this.badges[p].includes(s.e)) { this.foe = this.make(s.e, Math.min(6, s.pow)); this.foe.gym = s.e; this.foe.v = String(s.pow); this.phase = 'battle'; res.gym = this.foe; }
    else if (s.k === 'h') { this.balls[p] += 2; res.shop = 2; }
    this.last = { p, ...res }; if (this.phase === 'roll') this.pass();
    return res;
  }
  throwBall(p) {
    if (this.phase !== 'catch' || p !== this.turn || this.balls[p] < 1) return false;
    this.balls[p]--; const d = 1 + Math.floor(this.rnd() * 6), need = catchNeed(this.power(this.foe)); this.die = d;
    const res = { die: d, need, mon: this.foe, caught: d >= need };
    if (res.caught) { const h = this.hands[p]; h.push(this.foe); if (h.length > 5) { const weak = h.reduce((a, c) => this.power(c) < this.power(a) ? c : a, h[0]); h.splice(h.indexOf(weak), 1); res.freed = weak; } }
    this.foe = null; this.last = { p, ...res }; this.pass(); return res;
  }
  run(p) { if (this.phase !== 'catch' || p !== this.turn) return false; this.foe = null; this.last = { p, ran: true }; this.pass(); return { ran: true }; }
  fight(p, k) {
    if (this.phase !== 'battle' || p !== this.turn) return false;
    const me = this.hands[p].find(c => c.id === k); if (!me) return false;
    const f = this.foe, d1 = 1 + Math.floor(this.rnd() * 6), d2 = 1 + Math.floor(this.rnd() * 6); this.die = d1; this.die2 = d2;
    const a = this.power(me) + bonus(me.c, f.c) + d1, b = this.power(f) + bonus(f.c, me.c) + d2, res = { die: d1, die2: d2, mon: me, foe: f, a, b, win: a > b, gym: f.gym, trainer: !!f.trainer };
    if (res.win && f.gym) { this.badges[p].push(f.gym); res.badge = f.gym; }
    if (res.win && f.trainer) { this.balls[p] += 2; res.prize = 2; }
    this.foe = null; this.last = { p, ...res };
    if (this.badges[p].length >= this.need) { this.finish([p]); return res; }
    this.pass(); return res;
  }
  pass() { this.phase = 'roll'; this.turn = (this.turn + 1) % this.n; if (this.turn === 0) this.round++; if (this.round > this.rounds) this.finish(); }
  finish(ws) {
    if (!ws) { const score = p => this.badges[p].length * 100 + this.strength(p); const m = Math.max(...[...Array(this.n).keys()].map(score)); ws = [...Array(this.n).keys()].filter(p => score(p) === m); }
    this.phase = 'over'; this.over = true; this.winners = ws; this.winner = ws[0]; this.turn = this.winner;
    this.gained = this.badges[this.winner].length * 25 + this.strength(this.winner); this.prize = Math.max(20, this.gained);
  }
  snapshot() { const { rnd, ...s } = this; return JSON.parse(JSON.stringify(s)); }
  static fromSnapshot(s, rnd = Math.random) { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(s)), { rnd }); return g; }
}
export const viewFor = g => g.snapshot();
export const adopt = s => Game.fromSnapshot(s);
export function legal(g, p) {
  if (g.over || p !== g.turn) return [];
  if (g.phase === 'catch') return [...(g.balls[p] ? [{ t: 'catch' }] : []), { t: 'run' }];
  if (g.phase === 'battle') return g.hands[p].map(c => ({ t: 'fight', k: c.id }));
  return [{ t: 'roll' }];
}
// the card with the best total against this foe
export const bestFighter = (g, p) => g.hands[p].reduce((a, c) => (+c.v + bonus(c.c, g.foe.c) - bonus(g.foe.c, c.c)) > (+a.v + bonus(a.c, g.foe.c) - bonus(g.foe.c, a.c)) ? c : a, g.hands[p][0]);
export function think(g, rnd = Math.random) {
  if (g.over) return null; const p = g.turn;
  if (g.phase === 'catch') { const pow = +g.foe.v, weakest = Math.min(...g.hands[p].map(c => +c.v)); return { t: g.balls[p] && (pow > weakest || g.hands[p].length < 5) && (catchNeed(pow) <= 5 || g.balls[p] > 2) ? 'catch' : 'run' }; }
  if (g.phase === 'battle') return { t: 'fight', k: bestFighter(g, p).id };
  return { t: 'roll' };
}
export function applyMove(g, p, a) {
  if (!a || typeof a.t !== 'string') return false;
  if (a.t === 'roll') return g.roll(p); if (a.t === 'catch') return g.throwBall(p); if (a.t === 'run') return g.run(p); if (a.t === 'fight') return g.fight(p, a.k);
  return false;
}
export function sanitize(m) { const t = String(m?.t || ''); if (['roll', 'catch', 'run'].includes(t)) return { t }; if (t === 'fight') return { t, k: m.k | 0 }; return null; }
export function waitFor(g, a, res) { if (a.t === 'deal') return 1500; if (a.t === 'roll') return 1000 + (res ? ((res.to - res.from + RING) % RING) * 170 : 600) + (res?.wild || res?.trainer || res?.gym ? 900 : 0); return 1600 + (res?.badge ? 900 : 0); }
export const GAME = { id: 'danob', min: 2, max: 4, modes: [2, 3, 4], mode: 4 };
export const VARIANTS = ['classic', 'quick'];
export const create = ({ n, rnd, rules }) => new Game({ n, rnd, rules });
