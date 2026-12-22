// The Danob board: a ring of 24 squares (grass of five elements, trainers, four gyms, shops) round an element wheel,
// one pawn per player and a die. The wild monster and the fighters show as the table's 3D cards.
import { THREE, PI, V, INK, lights, slab, piece, clock, hop, pulse, boardRoot, inkText, star, die as makeDie, toScreen } from './kit3d.js';
import { SQ, RING, EL, BEATS, GYM_NAME } from './engine.js';

export const SEAT = ['#e5233a', '#21a447', '#f6c915', '#1f78e0'];
export const ELC = { r: '#e5482f', b: '#1f78e0', g: '#2fa84f', y: '#f2c014', o: '#9a6a3a' };
const SIZE = 6.3, CELLS = 7, C = SIZE / CELLS;
export function cell(i) { i %= RING; if (i <= 6) return [6 - i, 6]; if (i <= 12) return [0, 12 - i]; if (i <= 18) return [i - 12, 0]; return [6, i - 18]; }
const side = i => (i % RING) < 6 ? 0 : i < 12 ? 1 : i < 18 ? 2 : 3;
function paint(g, w) {
  const c = w / CELLS; g.fillStyle = '#cfeec0'; g.fillRect(0, 0, w, w);
  const mid = g.createRadialGradient(w / 2, w / 2, 30, w / 2, w / 2, w * .4); mid.addColorStop(0, '#3a2a5c'); mid.addColorStop(1, '#1d1433'); g.fillStyle = mid; g.fillRect(c, c, w - 2 * c, w - 2 * c);
  // the element wheel: who beats whom
  const els = ['r', 'g', 'b', 'y', 'o'], R = c * 1.45, cx = w / 2, cy = w / 2 + c * .25, at = k => [cx + Math.cos(k / 5 * PI * 2 - PI / 2) * R, cy + Math.sin(k / 5 * PI * 2 - PI / 2) * R];
  g.lineWidth = 7; g.strokeStyle = '#fff8';
  els.forEach((e, k) => { const t = els.indexOf(BEATS[e]), [x0, y0] = at(k), [x1, y1] = at(t), a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(a); g.beginPath(); g.moveTo(c * .45, 0); g.lineTo(L - c * .5, 0); g.stroke(); g.beginPath(); g.moveTo(L - c * .5, 0); g.lineTo(L - c * .68, -c * .1); g.lineTo(L - c * .68, c * .1); g.closePath(); g.fillStyle = '#fff8'; g.fill(); g.restore(); });
  els.forEach((e, k) => { const [x, y] = at(k); g.beginPath(); g.arc(x, y, c * .4, 0, 7); g.fillStyle = ELC[e]; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.font = `700 ${c * .19}px "Anek Bangla",sans-serif`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EL[e], x, y); });
  inkText(g, 'RUNO দানব', w / 2, c * 1.45, c * .55, '#fff06a', '"Lilita One","Anek Bangla",sans-serif');
  SQ.forEach((s, i) => {
    const [cx2, cy2] = cell(i), x = cx2 * c, y = cy2 * c; g.save();
    g.fillStyle = s.k === 'g' ? '#7ccf5f' : s.k === 't' ? '#ffb36b' : s.k === 'm' ? ELC[s.e] : s.k === 'h' ? '#8fd3ff' : '#ffe14a'; g.fillRect(x, y, c, c); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x, y, c, c);
    g.translate(x + c / 2, y + c / 2); g.rotate([0, PI / 2, PI, -PI / 2][side(i)]);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK;
    if (s.k === 'g') { g.strokeStyle = '#2d7a2a'; g.lineWidth = 5; for (let t = -2; t <= 2; t++) { g.beginPath(); g.moveTo(t * c * .14, c * .2); g.lineTo(t * c * .14 - c * .05, -c * .05); g.moveTo(t * c * .14, c * .2); g.lineTo(t * c * .14 + c * .06, -c * .02); g.stroke(); } g.beginPath(); g.arc(0, -c * .25, c * .13, 0, 7); g.fillStyle = ELC[s.e]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.font = `700 ${c * .14}px "Anek Bangla",sans-serif`; g.fillStyle = INK; g.fillText('ঘাস', 0, c * .36); }
    if (s.k === 't') { g.font = `${c * .4}px serif`; g.fillText('⚔️', 0, -c * .08); g.font = `700 ${c * .15}px "Anek Bangla",sans-serif`; g.fillText('ট্রেনার', 0, c * .33); }
    if (s.k === 'h') { g.font = `${c * .4}px serif`; g.fillText('🎒', 0, -c * .08); g.font = `700 ${c * .15}px "Anek Bangla",sans-serif`; g.fillText('দোকান +২', 0, c * .33); }
    if (s.k === 's') { inkText(g, 'GO', 0, -c * .08, c * .34, '#e5233a'); g.font = `700 ${c * .13}px "Anek Bangla",sans-serif`; g.fillStyle = INK; g.fillText('পার হলে +১ বল', 0, c * .3); }
    if (s.k === 'm') { star(g, 0, -c * .1, c * .25, '#fff06a'); g.font = `700 ${c * .12}px "Anek Bangla",sans-serif`; g.fillStyle = '#fff'; g.fillText(GYM_NAME[s.e], 0, c * .3); g.fillText('শক্তি ' + '০১২৩৪৫৬৭'[s.pow], 0, c * .42); }
    g.restore();
  });
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, w - 10); g.strokeRect(c, c, w - 2 * c, w - 2 * c);
}
export function createBoard({ scene, camera }) {
  lights(scene);
  const root = boardRoot(scene, .35), K = clock(), B = slab(root, SIZE, SIZE, paint, { px: 1792, edge: '#24183d' });
  const center = i => { const [cx, cy] = cell(i); return B.at((cx + .5) / CELLS, (cy + .5) / CELLS, 0); };
  const spotOf = (i, k, n) => { const p = center(i); if (n > 1) { const a = k / n * PI * 2; p.x += Math.cos(a) * .2; p.z += Math.sin(a) * .2; } return p; };
  const pawns = [], dice = makeDie(root, K, { size: .34 }); dice.mesh.position.set(1.7, .4, 1.6);
  function place(G) { const at = new Map(); G.pos.forEach((i, p) => at.set(i, [...(at.get(i) || []), p])); G.pos.forEach((i, p) => { const l = at.get(i); pawns[p].position.copy(spotOf(i, l.indexOf(p), l.length)); pawns[p].scale.setScalar(l.length > 1 ? .62 : .78); }); }
  return {
    root,
    async sync(G, me, { instant = false, res, a, p } = {}) {
      for (let q = 0; q < 4; q++) { if (q < G.n) { if (!pawns[q]) { pawns[q] = piece(SEAT[q], 'pawn', { scale: .78 }); root.add(pawns[q]); } pawns[q].visible = true; } else if (pawns[q]) pawns[q].visible = false; }
      if (!instant && a?.t === 'roll' && res && p >= 0) { let i = res.from; while (i !== res.to) { i = (i + 1) % RING; await hop(K, pawns[p], spotOf(i, 0, 1), { dur: .15, h: .3 }); } }
      place(G);
    },
    hilite(G, me, on) { pawns.forEach((o, q) => { if (o) o.userData.ring.visible = on && q === me; }); },
    async roll(v, ms) { await dice.roll(v, ms); },
    show(v) { dice.show(v); },
    update(dt, T) { K.update(dt); pulse(pawns, T); },
    clear() { pawns.forEach(o => { if (o) o.userData.ring.visible = false; }); },
    screen(i) { return toScreen(camera, center(i)); },
  };
}
