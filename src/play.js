// What Danob shows: badges and balls, your monster cards, the wild one, and the catch / fight buttons
import { EL, catchNeed, bestFighter, legal, GYM_NAME } from './engine.js';
import { SEAT } from './board.js';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const hide = c => ({ id: c.id, c: 'x', v: 'back' });
export default {
  dice: true,
  badge: (G, p) => '★'.repeat(G.badges[p].length) || '০',
  made: (G, p) => G.badges[p].length >= G.need - 1,
  color: (G, p) => SEAT[p],
  status(G, p, me, on) { if (on) return G.phase === 'catch' ? 'ধরছে' : G.phase === 'battle' ? 'লড়ছে' : 'চালছে'; return `${bn(G.hands[p].length)} দানব · ${bn(G.balls[p])} বল`; },
  score(G, name, me) {
    let s = `<b>রাউন্ড ${bn(Math.min(G.round, G.rounds))}/${bn(G.rounds)}</b> · জিততে ${bn(G.need)}টা ব্যাজ<br>তোমার ব্যাজ: ${G.badges[me].map(e => EL[e]).join(', ') || 'নেই'} · বল ${bn(G.balls[me])}`;
    if (G.foe) s += `<br>সামনে: <b>${G.foe.name}</b> (${EL[G.foe.c]}, শক্তি ${bn(G.foe.v)})${G.foe.gym ? ' · ' + GYM_NAME[G.foe.gym] : G.foe.trainer ? ' · ট্রেনারের দানব' : ''}`;
    return s;
  },
  buttons(G, me, mine) {
    if (G.over || G.turn !== me) return [{ label: 'ছক্কা চালো', a: { t: 'roll' }, off: true }];
    if (G.phase === 'catch') return [{ html: `বল ছোড়ো<small>${bn(catchNeed(+G.foe.v))} বা বেশি উঠলে ধরা পড়বে</small>`, a: { t: 'catch' }, off: !G.balls[me], cls: 'green' }, { label: 'ছেড়ে দাও', a: { t: 'run' }, cls: 'alt' }];
    if (G.phase === 'battle') { const b = bestFighter(G, me); return [{ html: `সেরা দানব পাঠাও<small>${b.name} · শক্তি ${bn(b.v)}</small>`, a: { t: 'fight', k: b.id }, cls: 'red' }]; }
    return [{ label: 'ছক্কা চালো', a: { t: 'roll' } }];
  },
  cards(G, me) {
    const L = G.last, trick = G.foe ? [{ p: G.turn, card: G.foe }] : L && (L.mon || L.foe) ? [L.foe, L.mon].filter(Boolean).map(card => ({ p: L.p, card })) : [];
    return { hands: G.hands.map((h, q) => q === me ? h : h.map(hide)), trick };
  },
  cardAct(G, me, i) { const c = G.hands[me]?.[i]; return c && G.turn === me && G.phase === 'battle' ? { t: 'fight', k: c.id } : null; },
  why: G => G.phase === 'battle' ? 'এখন লড়াইয়ের জন্য দানব বাছো' : 'এখন কার্ড দেওয়ার সময় নয়',
  botWait: G => G.phase === 'roll' ? 650 : 950,
  async show(ctx, p, a, res) {
    const { sfx } = ctx; if (!res) return;
    if (a.t === 'roll') {
      if (res.lap) ctx.say(p, 'এক পাক! +১ বল', 'joy');
      if (res.wild) { sfx.special(); ctx.say(p, `বুনো ${res.wild.name}!`); }
      if (res.trainer) { sfx.whoosh(); ctx.toast(`ট্রেনার লড়তে চায়: ${res.trainer.name}`, 2200); }
      if (res.gym) { sfx.boom(); ctx.burst('জিম!', '#ffe14a'); ctx.toast(`${GYM_NAME[res.gym.gym]}: ${res.gym.name}`, 2400); }
      if (res.shop) ctx.say(p, 'দোকান: +২ বল', 'joy'); if (res.noBalls) ctx.say(p, 'বল নেই, ধরতে পারলাম না', 'cry');
      return;
    }
    if (a.t === 'catch') { if (res.caught) { sfx.uno(); ctx.burst('ধরা পড়েছে!', '#7fe0ff'); ctx.act(p, 'joy', 1); if (res.freed) ctx.toast(`দল ভরা: ${res.freed.name} ছেড়ে দেওয়া হলো`); } else { sfx.no(); ctx.say(p, `${res.mon.name} পালিয়ে গেল`, 'cry'); } return; }
    if (a.t === 'run') { ctx.say(p, 'থাক, ছেড়ে দিলাম'); return; }
    if (a.t === 'fight') {
      sfx.hit(2); ctx.say(p, `${res.mon.name}: ${bn(res.a)} বনাম ${bn(res.b)}`);
      if (res.win) { ctx.burst(res.badge ? 'ব্যাজ জিতেছে!' : 'জয়!', '#ffe14a'); ctx.act(p, 'joy', 1.4); if (res.prize) ctx.toast('ট্রেনারকে হারিয়ে +২ বল'); }
      else { ctx.burst('হার', '#ff5a6e'); ctx.act(p, 'cry', 1); }
      await ctx.sleep(300);
    }
  },
  end(G, me, name) {
    const rows = [...Array(G.n).keys()].sort((a, b) => (G.badges[b].length * 100 + G.strength(b)) - (G.badges[a].length * 100 + G.strength(a))).map(p => [p, `${bn(G.badges[p].length)} ব্যাজ`, `${bn(G.hands[p].length)} দানব, মোট শক্তি ${bn(G.strength(p))}`]);
    return { rows, goal: G.badges[G.winner].length >= G.need ? `প্রথমে ${bn(G.need)}টা ব্যাজ` : 'রাউন্ড শেষে সবচেয়ে বেশি ব্যাজ আর শক্তি' };
  },
  auto(G, me) { const l = legal(G, me); return G.phase === 'catch' && l.length === 1 ? l[0] : null; },
};
