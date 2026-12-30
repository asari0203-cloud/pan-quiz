// パンの種類クイズの出題。画面には触れない。
// 1問は { k: 答えのパン, t: 手がかり(pic 絵, c 国, d 特徴, m 名前の意味), r: 0=名前を当てる 1=名前から当てる, o: 選択肢のパン4つ, a: 選んだパン }
const BreadQuiz = (() => {
  const T = { pic: '絵', c: '国', d: '特徴', m: '名前の意味' };
  // 絵だけでは見分けにくい組。絵の問題では一緒に出さない
  const LOOK = [['baguette', 'parisien', 'ficelle', 'batard'], ['painDeMie', 'kakushoku', 'danishLoaf'], ['igirisupan', 'raisinBread', 'blackBread'], ['roggenmisch', 'weizenmisch', 'campagne', 'noixRaisin'],
    ['croissant', 'miniCroissant', 'butterRoll', 'shiopan'], ['chapati', 'khubz', 'tortilla', 'baobing', 'pita'], ['boule', 'sodaBread', 'campagne', 'perunalimppu'], ['coppepan', 'hotdogBuns', 'painAuLait', 'agepan', 'ekmek'],
    ['pumpernickel', 'rugbroed', 'blackBread'], ['cinnamonRoll', 'smorsnegl', 'painAuxRaisins', 'smorkage'], ['pretzel', 'kringle'], ['bagel', 'doughnut'], ['briocheDesRois', 'savarin'], ['broetchen', 'buerli', 'paoDeQueijo', 'fendu', 'shiroPan'],
    ['mushipan', 'muffin', 'panettone', 'cheeseMushi'], ['kouglof', 'pandoro', 'canele', 'brioche'], ['anpan', 'creamPan'], ['danish', 'tebirkes']];
  const NEAR = ['トルコ', 'イラン', '中近東'];   // 中近東はトルコやイランを含むので、国の問題では並べない
  const alike = (a, b) => LOOK.some(g => g.includes(a.k) && g.includes(b.k));
  const mix = (a, rnd) => a.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  // 特徴の文から、自分の名前を伏せる
  const feat = b => [...b.a].sort((x, y) => y.length - x.length).reduce((t, a) => t.split(a).join('○○'), b.d);
  const val = (b, t) => t === 'pic' ? b.k : t === 'd' ? feat(b) : b[t];
  const fits = (b, x, t) => x.k !== b.k && val(x, t) && val(x, t) !== val(b, t) &&
    (t !== 'pic' || !alike(b, x)) && (t !== 'c' || !(NEAR.includes(b.c) && NEAR.includes(x.c))) && (t !== 'd' || !x.a.some(a => b.d.includes(a)) && !b.a.some(a => x.d.includes(a)));

  // list: 出すパン、all: 選択肢に使ってよいパン、t: 手がかり('' はおまかせ)、dir: 'n' 名前を当てる 'r' 名前から当てる '' 両方
  function make(list, all, { t = '', dir = '', n = 0 }, rnd = Math.random) {
    const out = [];
    for (const b of mix(list.filter(b => !t || val(b, t)), rnd)) {
      if (n && out.length >= n) break;
      const can = (t ? [t] : Object.keys(T)).filter(k => val(b, k)), k = can[Math.floor(rnd() * can.length)], r = dir ? +(dir === 'r') : +(rnd() < .5), o = [];
      // 同じ地域のパンを混ぜて、選択肢を近づける。国は同じ国が重ならないようにする
      const near = all.filter(x => fits(b, x, k)).map(x => [(x.g === b.g ? 0 : .7) + rnd(), x]).sort((x, y) => x[0] - y[0]);
      for (const [, x] of near) { if (o.length === 3) break; if (o.every(y => fits(y, x, k))) o.push(x); }
      if (o.length === 3) out.push({ k: b.k, t: k, r, o: mix([b, ...o], rnd).map(x => x.k), a: null });
    }
    return out;
  }
  const ask = (b, it) => it.r ? { pic: `「${b.n}」の絵はどれか。`, c: `「${b.n}」は、どの国や地域のパンか。`, d: `「${b.n}」の特徴はどれか。`, m: `「${b.n}」の、名前の意味はどれか。` }[it.t]
    : { pic: 'この絵のパンはどれか。', c: `次のうち、${b.c}のパンはどれか。`, d: `次の特徴に合うパンはどれか。「${feat(b)}」`, m: `名前に「${b.m}」という意味があるパンはどれか。` }[it.t];
  const opt = (x, it) => !it.r ? x.n : it.t === 'pic' ? null : val(x, it.t);
  return { T, make, ask, opt, val, fits };
})();
