// テキストと解説の図。色は1色の濃淡と、正解の緑・誤答の赤だけ。文字は h() の textContent で入れる
{
let h, s;
const V = c => `fill:var(--${c})`, ST = (c, w = 3, f = 'none') => `fill:${f === 'none' ? 'none' : `var(--${f})`};stroke:var(--${c});stroke-width:${w};stroke-linejoin:round;stroke-linecap:round`;
const num = (n, x, y, tx, ty) => s('g', {}, tx === undefined ? '' : s('line', { x1: x, y1: y, x2: tx, y2: ty, style: ST('ink', 1.5) }),
  tx === undefined ? '' : s('circle', { cx: tx, cy: ty, r: 3, style: V('ink') }),
  s('circle', { cx: x, cy: y, r: 12, style: V('btn') }), s('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, style: V('btnt') }, String(n)));
const P = (d, st) => s('path', { d, style: st }), C = (cx, cy, r, st) => s('circle', { cx, cy, r, style: st }), E = (cx, cy, rx, ry, st) => s('ellipse', { cx, cy, rx, ry, style: st });
const bread = ST('crust', 3, 'toast'), cut = ST('crumb', 4);
const LOAF = 'M110 150Q96 150 96 138V76Q76 68 76 46Q76 16 122 16H198Q244 16 244 46Q244 68 224 76V138Q224 150 210 150Z';
const ART = {
  loaf: () => [330, 168, [P(LOAF, ST('crust', 9, 'crumb')), ...[[130, 60, 6], [160, 44, 4], [186, 66, 7], [150, 88, 5], [198, 104, 5], [124, 116, 6], [170, 120, 4], [206, 44, 4]].map(([x, y, r]) => C(x, y, r, V('toast'))),
    num(1, 292, 40, 243, 46), num(2, 292, 88, 180, 92), num(3, 292, 136, 198, 104)]],
  grain: () => [330, 210, [P('M150 10Q92 74 92 130Q92 200 150 200Q208 200 208 130Q208 74 150 10Z', ST('crust', 10, 'crumb')), P('M118 186Q150 158 182 186Q150 200 118 186Z', V('toast')),
    num(1, 284, 70, 160, 104), num(2, 284, 124, 209, 128), num(3, 284, 178, 164, 180)]],
  egg: () => [330, 200, [P('M150 10Q88 40 88 112Q88 190 150 190Q212 190 212 112Q212 40 150 10Z', ST('crust', 6, 'crumb')), C(150, 118, 34, V('field')), C(150, 118, 34, ST('toast', 3)),
    num(1, 284, 56, 172, 60), num(2, 284, 110, 162, 118), num(3, 284, 164, 202, 158)]],
  finger: () => [340, 130, [0, 1, 2].flatMap(i => { const x = 60 + i * 110;
    const top = [`M${x - 38} 60Q${x - 30} 30 ${x - 9} 32L${x - 7} 62Q${x} 72 ${x + 7} 62L${x + 9} 32Q${x + 30} 30 ${x + 38} 60`, `M${x - 38} 60Q${x - 30} 30 ${x - 12} 31Q${x} 40 ${x + 12} 31Q${x + 30} 30 ${x + 38} 60`, `M${x - 38} 74Q${x - 24} 66 ${x - 10} 72Q${x} 78 ${x + 10} 72Q${x + 24} 66 ${x + 38} 74`][i];
    return [P(top + `Q${x + 34} 92 ${x} 92Q${x - 34} 92 ${x - 38} ${i === 2 ? 74 : 60}Z`, ST('toast', 2, 'crumb')), P(`M${x - 46} 40Q${x - 46} 98 ${x} 98Q${x + 46} 98 ${x + 46} 40`, ST('crust', 4)),
      i === 2 ? P(`M${x - 14} 56q-6 -8 0 -16q6 -8 0 -16M${x + 14} 56q-6 -8 0 -16q6 -8 0 -16`, ST('sub', 2)) : '', num(i + 1, x, 116)]; })],
  shape: () => [340, 150, [0, 1, 2].flatMap(i => { const x = 60 + i * 110, two = i > 0;
    const spiral = (cx, r) => P(`M${cx} ${76}a${r / 3} ${r / 3} 0 1 1 ${-r / 2} ${r / 4}a${r / 1.5} ${r / 1.5} 0 1 1 ${r} ${r / 6}`, ST('crust', 2));
    return [two ? P(`M${x - 40} 112V${i === 1 ? 50 : 58}Q${x - 40} ${i === 1 ? 24 : 36} ${x - 20} ${i === 1 ? 24 : 36}Q${x} ${i === 1 ? 24 : 36} ${x} 52Q${x} ${i === 1 ? 24 : 36} ${x + 20} ${i === 1 ? 24 : 36}Q${x + 40} ${i === 1 ? 24 : 36} ${x + 40} ${i === 1 ? 50 : 58}V112Z`, bread) : P(`M${x - 40} 112V62Q${x - 40} 40 ${x} 40Q${x + 40} 40 ${x + 40} 62V112Z`, bread),
      i === 0 ? spiral(x + 2, 26) : i === 1 ? [spiral(x - 18, 18), spiral(x + 22, 18)] : [C(x - 20, 82, 15, ST('crust', 2)), C(x + 20, 82, 15, ST('crust', 2))],
      num(i + 1, x, 134)].flat(); })],
  france: () => { const n = [], at = i => [44 + (i % 4) * 84, i < 4 ? 46 : 146];
    const long = (x, y, w, t, k) => { const a = [E(x, y, t, w, bread)]; for (let i = 0; i < k; i++) { const yy = y - w * .62 + i * (w * 1.24) / Math.max(1, k - 1); a.push(P(`M${x - t * .45} ${yy + 4}L${x + t * .45} ${yy - 4}`, cut)); } return a; };
    [[40, 17, 5], [40, 12, 6], [32, 16, 3], [38, 6, 5]].forEach(([w, t, k], i) => { const [x, y] = at(i); n.push(...long(x, y, w, t, k)); });
    { const [x, y] = at(4); for (let i = 0; i < 6; i++) n.push(E(x + (i % 2 ? 9 : -9), y - 30 + i * 12, 12, 7, bread)); }
    { const [x, y] = at(5); n.push(C(x, y, 30, bread), P(`M${x - 16} ${y}H${x + 16}M${x} ${y - 16}V${y + 16}`, cut)); }
    { const [x, y] = at(6); n.push(C(x, y + 8, 24, bread), E(x, y - 14, 28, 10, bread)); }
    { const [x, y] = at(7); n.push(E(x, y, 30, 22, bread), P(`M${x} ${y - 18}V${y + 18}`, ST('crust', 5))); }
    for (let i = 0; i < 8; i++) { const [x] = at(i); n.push(num(i + 1, x - 30, i < 4 ? 14 : 114)); }
    return [340, 190, n]; },
};
const fmt = x => String(+x), rng = (v, r) => v.k === 'bar' || r[1] === r[2] ? fmt(r[1]) : `${fmt(r[1])}〜${fmt(r[2])}`;
const tag = on => on ? h('em', { className: 'tagok' }, '正解はここ') : null, cl = (b, on) => on ? b + ' hit' : b;
const BODY = {
  flow: (v, ok) => h('ol', { className: 'fl', style: `counter-reset:n ${v.off || 0}` }, v.r.map((r, i) => h('li', { className: cl('', i === ok) }, h('b', {}, r[0], tag(i === ok)), h('span', {}, r[1])))),
  time: (v, ok) => h('ol', { className: 'tl' }, v.r.map((r, i) => h('li', { className: cl('', i === ok) }, h('b', {}, r[0]), h('span', {}, r[1], tag(i === ok))))),
  bar: (v, ok) => h('ul', { className: 'bc' }, v.r.map((r, i) => h('li', { className: cl('', i === ok) }, h('span', { className: 'l' }, r[0], tag(i === ok)), h('b', {}, r[2] && +r[1] < 1 ? r[2] : fmt(r[1]) + v.x[1]),
    h('div', { className: 'tr' }, h('i', { style: `width:${100 * r[1] / v.x[0]}%` })), r[2] && +r[1] >= 1 ? h('small', {}, r[2]) : null))),
  range: (v, ok) => { const [a, b, u] = v.x, p = x => 100 * (x - a) / (b - a), t = [0, .25, .5, .75, 1].map(f => +a + f * (b - a)), step = t.every(Number.isInteger) ? t : [t[0], t[2], t[4]].map(x => Math.round(x));
    return h('div', { className: 'rg' }, h('ul', { className: 'bc' }, v.r.map((r, i) => h('li', { className: cl('', i === ok) }, h('span', { className: 'l' }, r[0], tag(i === ok)), h('b', {}, r[3] && /[0-9]/.test(r[3]) && u === '時間' ? r[3] : rng(v, r) + u),
      h('div', { className: 'tr ax' }, h('i', { className: r[1] === r[2] ? 'pt' : '', style: r[1] === r[2] ? `left:${p(r[1])}%` : `left:${p(r[1])}%;width:${p(r[2]) - p(r[1])}%` })), r[3] && !(u === '時間' && /[0-9]/.test(r[3])) ? h('small', {}, r[3]) : null))),
      h('div', { className: 'tk', 'aria-hidden': 'true' }, step.map(x => h('span', { style: `left:${p(x)}%` }, x + (x === step.at(-1) ? u : ''))))); },
  tree: (v, ok) => h('ul', { className: 'tr2' }, v.r.map((r, i) => h('li', { className: cl('', i === ok) }, h('b', {}, r[0], tag(i === ok)), h('div', {}, r[1].split('、').map(x => h('span', {}, x)))))),
  cards: (v, ok) => h('div', { className: 'cd', style: `--n:${Math.min(3, v.r.length)}` }, v.r.map((r, i) => h('div', { className: cl('', i === ok) }, h('b', {}, r[0], tag(i === ok)), h('ul', {}, r[1].split('／').map(x => h('li', {}, x)))))),
  art: (v, ok) => { const [w, hh, kids] = ART[v.x[0]](); return h('div', { className: 'art' }, s('svg', { viewBox: `0 0 ${w} ${hh}`, role: 'img', 'aria-label': v.t + 'の絵。番号の説明は下にあります' }, ...kids.flat()),
    h('ol', {}, v.r.map((r, i) => h('li', { className: cl('', i === ok) }, h('b', {}, r[0], tag(i === ok)), h('span', {}, r[1]))))); },
};
const draw = (v, ok = -1) => h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, v.t), v.c ? h('p', {}, v.c) : null), BODY[v.k](v, ok));
const table = (tb, ok = -1) => h('div', { className: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, tb[0].map(c => h('th', { scope: 'col' }, c)))),
  h('tbody', {}, tb.slice(1).map((row, i) => h('tr', { className: cl('', i === ok) }, row.map((c, j) => h(j ? 'td' : 'th', j ? {} : { scope: 'row' }, c, j ? null : tag(i === ok))))))));
const asFig = x => ({ k: x.as, t: '表で確認', c: '', r: x.tb.slice(1).map(r => [r[0], r.length === 2 ? r[1] : r.slice(1).filter(c => c !== '−').join('。')]) });
// 長い図表は、正解の行の前後だけを見せる
const near = (rows, i, n = 5) => { if (rows.length <= 6) return [rows, i, 0]; const a = Math.max(0, Math.min(rows.length - n, i - 2)); return [rows.slice(a, a + n), i - a, a]; };
const T = { chain: '流れで確認', pair: '見比べて確認' };

const lesson = x => ({
  figs: x.fg.map(v => draw(v)),
  table: !x.tb.length || x.as === 'hide' ? null : x.as === 'table' ? table(x.tb) : draw({ ...asFig(x), t: x.as === 'time' ? '年表' : '順番にそって見る' }),
});
// 解説の図。a は選んだ選択肢の番号(0 が正解、null は未回答)
function explain(q, x, a) {
  const out = [];
  if (q.cp) out.push(h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, '選択肢を比べる')), h('dl', { className: 'cp' }, q.cp.map(([i, d]) =>
    h('div', { className: i === 0 ? 'hit' : i === a ? 'mis' : '' }, h('dt', {}, q.o[i], i === 0 ? h('em', { className: 'tagok' }, '正解') : i === a ? h('em', { className: 'tagng' }, 'あなたの回答') : null), h('dd', {}, d))))));
  if (q.mv) {
    const m = q.mv, on = r => r.at(-1);
    out.push(h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, T[m.k])), m.k === 'chain' ? h('ol', { className: 'ch' }, m.r.map(r => h('li', { className: on(r) ? 'hit' : '' }, r[0])))
      : h('div', { className: 'cd', style: `--n:${Math.min(3, m.r.length)}` }, m.r.map(r => h('div', { className: on(r) ? 'hit' : '' }, h('b', {}, r[0]), h('p', {}, r[1]))))));
  } else if (q.vi && x) {
    const [vi, ri] = q.vi, n = x.fg.length;
    if (vi < n) { const v = x.fg[vi], [r, i, off] = ['flow', 'time'].includes(v.k) ? near(v.r, ri) : [v.r, ri]; out.push(draw({ ...v, r, off }, i)); }
    else if (!q.cp) {
      const tb = vi === n ? x.tb : [['用語', '意味'], ...x.w], [r, i, off] = near(tb.slice(1), ri);
      const f = vi === n && (x.as === 'flow' || x.as === 'time');
      out.push(f ? draw({ ...asFig({ ...x, tb: [tb[0], ...r] }), t: x.t, off }, i) : h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, vi === n ? `表で確認: ${tb[0][0]}` : '用語で確認')), table([tb[0], ...r], i)));
    }
  }
  return out;
}
// 読み物の図
const mini = m => m.k === 'chain' ? h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, '流れで見る')), h('ol', { className: 'ch' }, m.r.map(r => h('li', { className: r[1] ? 'hit' : '' }, r[0]))))
  : m.k === 'pair' ? h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, '見比べて覚える')), h('div', { className: 'cd', style: `--n:${Math.min(3, m.r.length)}` }, m.r.map(r => h('div', { className: r[2] ? 'hit' : '' }, h('b', {}, r[0]), h('p', {}, r[1])))))
  : draw({ t: m.k === 'time' ? '年表で見る' : m.t, k: m.k, r: m.r, x: m.x });
window.Fig = { mini, init: (a, b) => { h = a; s = b; }, lesson, explain };
}
