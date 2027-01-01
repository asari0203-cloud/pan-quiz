// 飲み物、チーズ、テーブルマナーの絵。1つ120×120。文字は h() で入れ、絵だけを決まった文字列から作る
const Scene = (() => {
  const K = '#6b3a12', G = '#8a7766', B = '#dd9434', C = '#fff1cf', W = '#fffdf8', T = '#a5a9ad';
  const p = (d, f = 'none', s = K, w = 3) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const e = (x, y, rx, ry, f = W, s = K, w = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const dots = (a, r, f) => a.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q || r}" fill="${f}"/>`).join('');
  const g = (t, ...k) => `<g transform="${t}">${k.join('')}</g>`;
  // グラス
  const wine = (f, l = 46) => p(`M${38} ${l}H82Q82 70 60 72Q38 70 38 ${l}Z`, f, 'none', 0) + p('M40 16Q32 44 40 58Q47 72 60 72Q73 72 80 58Q88 44 80 16Z', 'none', G) + p('M60 72V102M42 104H78', 'none', G, 4);
  const wineBody = f => p('M37 38H83Q84 50 79 58Q72 71 60 71Q48 71 41 58Q36 50 37 38Z', f, 'none', 0) + p('M40 16Q32 44 40 58Q47 72 60 72Q73 72 80 58Q88 44 80 16Z', 'none', G) + p('M60 72V102M42 104H78', 'none', G, 4);
  const cup = (f, x = '') => e(60, 100, 44, 8, W) + p('M26 46H88Q88 92 57 92Q26 92 26 46Z', W) + p('M88 54Q106 52 104 66Q101 78 84 76', 'none') + e(57, 46, 31, 9, f) + x;
  const mug = (f, x = '') => p('M34 30H86V100H34Z', f) + p('M86 44Q106 44 106 64Q106 84 86 84', 'none', K, 5) + x;
  const tall = (f, x = '') => p('M39 34H81L76 104H44Z', f, 'none', 0) + p('M36 16H84L77 106H43Z', 'none', G) + x;
  const steam = p('M46 30Q40 22 46 14M60 30Q54 20 60 10M74 30Q68 22 74 14', 'none', '#b9a58f', 3);
  // 食べもの、道具
  const loafAt = (t, cut = '') => g(t, p('M14 74Q8 40 46 34Q92 28 106 56Q112 78 92 84Q40 92 14 74Z', B), p('M38 46L48 70M58 42L68 68M78 42L88 66', 'none', C, 5), cut);
  const piece = (t, f = C) => g(t, p('M4 22Q0 6 16 4Q32 0 38 12Q42 28 28 32Q8 36 4 22Z', B), p('M8 21Q6 10 17 8Q29 6 33 14Q35 25 26 28Q11 30 8 21Z', f, 'none', 0));
  const plate = (y = 92, r = 50) => e(60, y, r, 12, W, G) + e(60, y - 1, r * .66, 7, 'none', '#d9cdbd', 2);
  const fork = t => g(t, p('M0 0V58M-7 -22V-8Q-7 0 0 0Q7 0 7 -8V-22M0 -22V0', 'none', T, 4));
  const knife = t => g(t, p('M-4 8V-34Q8 -28 8 -6V8Z', '#d6d9dc', T, 2), p('M1 8V52', 'none', T, 7));
  const wedge = (f, x = '', rind = W) => p('M14 78L92 44Q106 54 106 74V92H14Z', f) + p('M14 78L92 44Q106 54 106 74Z', rind) + x;
  const ng = p('M84 84L110 110M110 84L84 110', 'none', '#b0123f', 7), ok = `<circle cx="97" cy="97" r="13" fill="none" stroke="#1c6b3a" stroke-width="7"/>`;
  const D = {
    red: wineBody('#8d1f3a'), white: wineBody('#f3e08a'), rose: wineBody('#f2a0a3'),
    spark: p('M49 34H71L69 78Q66 84 60 84Q54 84 51 78Z', '#f6df8d', 'none', 0) + p('M47 12L50 76Q53 85 60 85Q67 85 70 76L73 12Z', 'none', G) + p('M60 85V104M46 106H74', 'none', G, 4) + dots([[57, 72], [63, 62], [56, 52], [64, 46], [59, 40]], 2.2, '#fff'),
    coffee: cup('#4a2510', steam), latte: cup('#d8b08a', p('M44 46Q57 38 70 46Q57 53 44 46Z', '#f7e6cf', 'none', 0) + steam), tea: cup('#c8641d', steam), milktea: cup('#d9a877', steam), cocoa: cup('#6d3a22', dots([[48, 45, 5], [60, 42, 5], [67, 48, 5]], 5, '#fff') + steam),
    chai: tall('#c98d55', p('M52 22L48 6M58 24L62 4', 'none', '#8a4a1c', 4) + dots([[54, 50], [64, 62], [56, 78]], 2.5, '#7a4317')),
    beer: mug('#efb02e', p('M30 32Q28 18 42 20Q48 8 60 16Q74 8 79 20Q92 20 88 34Z', '#fffaf0') + p('M48 48V86M60 48V86M72 48V86', 'none', '#fbd77c', 4)),
    milk: tall('#fffdf6'), strawb: tall('#f6a9b8', p('M70 14L62 60', 'none', '#d14b6a', 5)),
    matcha: p('M22 48H98Q96 98 60 98Q24 98 22 48Z', '#7c6a58') + e(60, 48, 38, 12, '#8db04a') + dots([[50, 46], [62, 50], [70, 45], [58, 43]], 2.5, '#c9de94'),
    sake: p('M46 20H70V32Q84 42 84 62V100H32V62Q32 42 46 32Z', '#f4efe4') + p('M40 62H76V84H40Z', '#fff', '#b9a58f', 2) + p('M86 84H112L108 104H90Z', '#f4efe4'),
    camem: wedge('#fbeec2', dots([[40, 84], [66, 80], [86, 84]], 3, '#ecd796')), blue: wedge('#f5efd6', dots([[34, 84, 4], [52, 80, 5], [70, 86, 4], [88, 78, 5], [60, 68, 4], [84, 60, 4]], 4, '#5d7f96'), '#efe8cd'),
    chevre: p('M20 58V82Q20 92 30 92H92Q100 92 100 82V58Z', '#fffaf0') + e(60, 58, 40, 13, '#f3eee4') + dots([[46, 56], [60, 60], [74, 55]], 2.5, '#9aa07c'),
    jam: p('M34 42H86V94Q86 102 78 102H42Q34 102 34 94Z', '#ef9a2b') + p('M30 26H90V42H30Z', '#c0392b') + p('M44 62H76V82H44Z', W, '#d9b98a', 2),
    creamjam: p('M10 62H56Q54 92 33 92Q12 92 10 62Z', W) + p('M14 60Q20 42 33 48Q46 40 53 60Z', '#fff6dc') + p('M64 62H110Q108 92 87 92Q66 92 64 62Z', W) + e(87, 62, 21, 7, '#b5213f'),
    // マナー。線の下に○×の印を重ねる
    tear: plate(96) + piece('translate(12 40) scale(1.15)') + piece('translate(66 44) scale(.95)') + p('M56 34L60 46M64 30L62 44', 'none', '#b9a58f', 3),
    bite: loafAt('translate(-2 14)', '') + `<circle cx="102" cy="58" r="13" fill="#efe6d6"/><circle cx="92" cy="74" r="10" fill="#efe6d6"/><circle cx="104" cy="78" r="12" fill="#efe6d6"/>` + p('M90 48Q86 60 84 66Q84 76 92 84', 'none', K, 3),
    faceme: plate(74, 54) + g('translate(34 40)', p('M0 28Q0 4 26 2Q52 4 52 28Z', B), p('M4 30H48Q48 38 26 38Q4 38 4 30Z', C)) + p('M60 90V112M50 103L60 113L70 103', 'none', '#1c6b3a', 5),
    butterbit: plate(98) + piece('translate(20 46) scale(1.1)', '#f7d95a') + g('translate(92 46) rotate(42)', p('M-5 6V-26Q7 -22 7 -4V6Z', '#d6d9dc', T, 2), p('M1 6V46', 'none', T, 7)),
    butterall: plate(98) + p('M12 78Q12 50 60 50Q108 50 108 78Z', '#f7d95a') + p('M12 78Q12 90 24 90H96Q108 90 108 78Z', B),
    crumbs: plate(56, 42) + piece('translate(42 22)') + dots([[20, 92], [38, 100], [58, 94], [78, 102], [96, 92], [28, 108], [70, 84]], 3.5, B),
    sweep: dots([[74, 92], [84, 84], [88, 98], [98, 90], [92, 106], [80, 102], [104, 102]], 4, B) + p('M12 66Q20 52 40 56L64 66Q72 72 64 78L52 76L66 88Q66 98 54 94L30 88Q12 84 12 66Z', '#f6cfa8') + p('M70 64L82 72M70 80L80 84', 'none', '#b9a58f', 3),
    forksauce: plate(92) + e(66, 91, 26, 5, '#a2431d', 'none', 0) + piece('translate(48 58) scale(.85)') + fork('translate(58 62) rotate(210) scale(.95)'),
    handsauce: plate(92) + e(56, 91, 28, 5, '#a2431d', 'none', 0) + piece('translate(40 56) scale(.95)') + p('M62 54Q64 38 80 34L108 24V52L86 66Q72 72 62 54Z', '#f6cfa8') + p('M30 84Q22 88 16 84M30 94Q20 98 14 94', 'none', '#b9a58f', 3),
    soupdip: p('M12 66H108Q104 104 60 104Q16 104 12 66Z', W) + e(60, 66, 48, 12, '#e39a3a') + piece('translate(40 26) scale(1.1)') + p('M34 58Q30 50 34 44M90 58Q94 50 90 44', 'none', '#b9a58f', 3),
    aftersoup: p('M6 62H58Q56 88 32 88Q8 88 6 62Z', W) + e(32, 62, 26, 7, '#f1ebe0') + p('M62 54L74 66L62 78', 'none', '#1c6b3a', 6) + piece('translate(78 48) scale(.95)'),
    knifehalf: plate(98) + g('translate(10 44)', p('M0 40Q-2 10 40 8L44 40Z', B), p('M40 8Q50 24 44 40', C, K, 3)) + g('translate(62 44)', p('M4 8Q48 10 46 40H2Z', B), p('M4 8Q-4 24 2 40', C, K, 3)) + knife('translate(58 40) scale(.85)'),
    knifeslice: plate(98) + [0, 1, 2, 3].map(i => g(`translate(${12 + i * 21} 56)`, p('M0 30V10Q0 0 9 0Q18 0 18 10V30Z', C, B, 4))).join('') + knife('translate(104 46) rotate(24) scale(.8)'),
    onepick: p('M12 60H78L70 98H20Z', '#c98d4a') + e(34, 56, 17, 10, B) + e(58, 58, 15, 9, B) + e(98, 38, 15, 10, B) + p('M72 46Q80 40 84 40', 'none', '#1c6b3a', 5),
    manypick: plate(96) + [[36, 78], [60, 80], [84, 78], [48, 62], [72, 62], [60, 46]].map(([x, y]) => e(x, y, 16, 11, B)).join(''),
    cheeseside: p('M14 60L104 24V96Z', '#fbeec2') + p('M14 60L104 24M14 60L104 96', 'none', '#fff', 7) + p('M14 60L104 24V96Z', 'none') + p('M22 57L106 44', 'none', '#1c6b3a', 5) + p('M26 67L104 76', 'none', '#1c6b3a', 5),
    cheesetip: p('M14 60L104 24V96Z', '#fbeec2') + p('M44 34V86', 'none', '#b0123f', 6),
    stem: wineBody('#8d1f3a') + p('M8 98Q30 76 56 82L66 84Q70 90 62 93L48 94L34 110H8Z', '#f6cfa8'), bowl: wineBody('#8d1f3a') + p('M6 84Q8 46 32 42Q62 40 84 46Q92 50 84 56Q90 60 82 66Q84 72 74 74L46 78L30 104H6Z', '#f6cfa8'),
    smorre: plate(88, 46) + p('M28 78H92V88H28Z', '#6d3d1f') + p('M30 78Q40 64 52 74Q62 60 74 72Q86 64 90 78Z', '#f2a27e') + dots([[42, 70], [60, 68], [78, 72]], 4, '#7da34a') + fork('translate(10 50) scale(.9)') + knife('translate(108 56) scale(.9)'),
  };
  // 席のならび(横長)
  const BMW = `<svg viewBox="0 0 340 170">${p('M4 4H336V166H4Z', '#fbf5ea', '#d9cdbd', 2)}${e(50, 56, 36, 27, W, G)}${g('translate(29 38) scale(1.05)', p('M4 22Q0 6 16 4Q32 0 38 12Q42 28 28 32Q8 36 4 22Z', B))}${e(176, 92, 62, 54, W, G)}${e(176, 92, 40, 34, 'none', '#d9cdbd', 2)}${g('translate(103 96) scale(1.15)', p('M0 0V40M-7 -28V-10Q-7 0 0 0Q7 0 7 -10V-28M0 -28V0', 'none', T, 4))}${g('translate(250 98) scale(1.15)', p('M-4 8V-34Q8 -28 8 -6V8Z', '#d6d9dc', T, 2), p('M1 8V40', 'none', T, 7))}${g('translate(252 2) scale(.72)', p('M39 50H81L76 104H44Z', '#bfe0ea', 'none', 0), p('M36 16H84L77 106H43Z', 'none', G))}</svg>`;
  let h; const init = el => { h = el; };
  const svg = s => { const d = h('div', { className: 'scv', 'aria-hidden': 'true' }); d.innerHTML = s; return d; };
  const has = k => !!D[k] || k === 'bmw';
  // items: [名前, 絵の名前] か [名前, null, パンの絵のURL]。+ でつなぐ合わせ方と、○×の見本
  function draw(v) {
    if (v.k === 'W') return h('figure', { className: 'fg scw' }, svg(BMW), h('ol', { className: 'bmw' }, [['B', 'パンは左'], ['M', '料理は中央'], ['W', '水は右']].map(([a, t]) => h('li', {}, h('b', {}, a), t))));
    return h('figure', { className: 'fg scn ' + (v.k === '+' ? 'pair' : 'rule'), style: `--n:${v.r.length}` }, v.r.map(([t, k, src, mark]) => h('div', { className: 'sci ' + (mark === '○' ? 'ok' : mark === '×' ? 'no' : '') }, src ? h('div', { className: 'scv' }, h('img', { src, alt: '', width: 480, height: 360 })) : svg(`<svg viewBox="0 0 120 120">${D[k]}</svg>`), h('figcaption', {}, mark ? h('b', { className: 'mk', 'aria-label': mark === '○' ? 'よい例' : 'よくない例' }, mark) : null, t))));
  }
  return { init, draw, has, keys: Object.keys(D) };
})();
