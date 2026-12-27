// What the menu, the rules page and the monster cards of RUNO Danob say and look like
import { KINDS, EL } from './engine.js';
const COLOR = { r: 'r', b: 'b', g: 'g', y: 'y', o: 'o' };
// a little monster of each element, drawn round (0, 0) for the card's comic extrusion
const beast = e => (g, ink) => {
  g.save(); g.beginPath(); g.ellipse(0, 18, 108, 96, 0, 0, 7);
  if (e === 'r') { g.moveTo(-60, -50); g.quadraticCurveTo(-40, -150, 0, -120); g.quadraticCurveTo(30, -170, 60, -50); }
  if (e === 'g') { g.moveTo(-20, -70); g.quadraticCurveTo(-90, -170, 10, -150); g.quadraticCurveTo(40, -110, 10, -70); }
  if (e === 'y') { g.moveTo(-70, -40); g.lineTo(-100, -130); g.lineTo(-40, -70); g.moveTo(70, -40); g.lineTo(100, -130); g.lineTo(40, -70); }
  if (e === 'o') { g.rect(-80, -100, 160, 60); }
  if (e === 'b') { g.moveTo(90, 30); g.quadraticCurveTo(170, -20, 150, 70); g.quadraticCurveTo(130, 60, 100, 70); }
  if (ink) { g.lineWidth = 16; g.stroke(); g.fill(); g.restore(); return; }
  g.fill(); g.lineWidth = 8; g.stroke();
  g.fillStyle = '#17161a'; for (const x of [-38, 38]) { g.beginPath(); g.ellipse(x, 0, 17, 24, 0, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; for (const x of [-32, 44]) { g.beginPath(); g.arc(x, -8, 6, 0, 7); g.fill(); }
  g.strokeStyle = '#17161a'; g.lineWidth = 7; g.beginPath(); g.arc(0, 40, 26, .2, PI - .2); g.stroke(); g.restore();
};
const PI = Math.PI;
export default {
  // the menu's mood (vibe.js) and the game's own place (public/home)
  vibe: { name: 'danob', motif: 'leaves', start: 'দানব ডাকো', line: 'মাঠের ঘাসে লুকিয়ে আছে তোমার দানব', vars: { hot: '#ffd21f', ink: '#251a00', r: '22px', skew: '0deg', track: '.01em' }, keys: [['Enter', 'শুরু'], ['← →', 'কতজন'], ['Esc', 'মেনু']] },
  home: { bg: '#07070a', ember: '#ffe27a', glow: [0.6, 0.9, 0.2], core: [1, 1, 0.6] },
  key: 'danob', tag: 'DANOB', top: 'CATCH · BATTLE', piece: 'দানব',
  trick: [.17, .55],
  showcase: [['r', '4'], ['b', '3'], ['g', '5'], ['y', '6'], ['o', '2'], ['r', '6'], ['b', '5'], ['g', '2'], ['y', '3'], ['x', 'back']],
  toss: [['r', '4'], ['b', '3'], ['g', '5'], ['y', '6'], ['o', '2'], ['r', '6'], ['b', '5'], ['g', '3']],
  face(g, c, v, K) { const k = (KINDS[c] || KINDS.r).find(x => x[1] === +v) || KINDS[c]?.[4] || ['দানব', v]; K.card(COLOR[c] || 'k', beast(c), String(v), k[0]); },
  modes: { 2: 'দুই ট্রেনার', 3: 'তিন ট্রেনার', 4: 'চার ট্রেনার' },
  look: {
    classic: {
      2: { title: 'RIVALS', chip: 'দুই ট্রেনারের লড়াই', light: ['#e5482f', '#1f78e0'], extra: ['ধরা', 'ঘাসে বুনো দানব, বল ছুড়ে ধরো।'] },
      3: { title: 'QUEST', chip: 'তিনজনের অভিযান', light: ['#2fa84f', '#f2c014'], extra: ['জিম', 'চার জিমে লড়ে ব্যাজ জেতো।'] },
      4: { title: 'LEAGUE', chip: 'চার ট্রেনার, এক চ্যাম্পিয়ন', light: ['#1559c9', '#e0561a'], extra: ['উপাদান', 'আগুন পাতাকে, পাতা পানিকে, পানি আগুনকে হারায়।'] },
    },
    quick: {
      2: { title: 'DASH', chip: 'দ্রুত অভিযান · দুজন', light: ['#0f86b8', '#c21f6e'], extra: ['২ ব্যাজ', 'দুটো ব্যাজ পেলেই জয়।'] },
      3: { title: 'RUSH', chip: 'দ্রুত অভিযান · তিনজন', light: ['#0c8f8a', '#e3a808'], extra: ['১৪ রাউন্ড', 'ছোট খেলা, দ্রুত সিদ্ধান্ত।'] },
      4: { title: 'BLITZ', chip: 'দ্রুত লিগ · চারজন', light: ['#d11f2a', '#1a8f3c'], extra: ['২ ব্যাজ', 'দুটো ব্যাজ পেলেই জয়।'] },
    },
  },
  variants: {
    classic: { name: 'ক্লাসিক', cards: 'একটা শুরুর দানব, ৩টা বল, ২৪ ঘরের পথ।', last: ['জয়', 'আগে ৩টা জিম ব্যাজ, বা ২৪ রাউন্ড শেষে সবচেয়ে বেশি।'], word: 'DANOB' },
    quick: { name: 'দ্রুত', cards: 'একটা শুরুর দানব, ৩টা বল, ২৪ ঘরের পথ।', last: ['জয়', 'আগে ২টা জিম ব্যাজ, বা ১৪ রাউন্ড শেষে সবচেয়ে বেশি।'], word: 'DASH' },
  },
  rules: `<li>ছক্কা চেলে পথ ধরে এগোও। শুরুর ঘর পার হলে ১টা বল পাও।</li>
<li><b>ঘাস</b>: সেই উপাদানের বুনো দানব আসে। বল ছুড়লে ছক্কায় দানবের শক্তির সমান বা বেশি উঠলে ধরা পড়ে। দলে ৫টা পর্যন্ত দানব; বেশি হলে সবচেয়ে দুর্বলটা চলে যায়।</li>
<li><b>ট্রেনার</b>: লড়াই। জিতলে ২টা বল।</li>
<li><b>জিম</b> (আগুন, পানি, পাতা, বিদ্যুৎ): লিডারের দানবকে হারালে সেই জিমের <b>ব্যাজ</b>।</li>
<li><b>লড়াই</b>: হাতের একটা দানব-কার্ড বাছো। দানবের শক্তি + ছক্কা, আর সুবিধার উপাদান হলে +২। যার মোট বেশি সে জেতে।</li>
<li>উপাদান: আগুন পাতাকে, পাতা পানিকে, পানি আগুনকে, বিদ্যুৎ পানিকে, পাথর বিদ্যুৎকে হারায়।</li>
<li><b>দোকান</b>: ২টা বল।</li>
<li class="rm">ক্লাসিক: আগে ৩টা ব্যাজ, নয়তো ২৪ রাউন্ড।</li><li class="rc">দ্রুত: আগে ২টা ব্যাজ, নয়তো ১৪ রাউন্ড।</li>
<li>রাউন্ড শেষ হলে যার ব্যাজ বেশি, সমান হলে যার দানবদের মোট শক্তি বেশি, সে জেতে। সব দানব আর নাম RUNO-র নিজের।</li>`,
};
