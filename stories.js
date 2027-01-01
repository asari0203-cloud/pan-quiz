// 読み物の配信。毎日9時、12時、18時(日本時間)に1本ずつ届く。通信はせず、時刻から計算する
// 番号 n は届いた順(0から)。記録の番号は S-001 から。何番目にどれを届けるかは stories.json の q で決める
const Stories = (() => {
  let START = Date.parse('2027-01-01T00:00:00+09:00');   // 試験用ページでは、stories.json の ahead(日数)だけ早く届ける
  const DAYS = 65, HOURS = [9, 12, 18], DAY = 864e5, HOUR = 36e5;
  let list = [], order = [], map = null, h, s;
  const init = (d, el, sv) => { list = d?.s || []; order = d?.q || []; START -= (d?.ahead || 0) * DAY; h = el; s = sv; };
  const total = () => order.length;
  const at = n => START + Math.floor(n / 3) * DAY + HOURS[n % 3] * HOUR;
  const id = n => 'S-' + String(n + 1).padStart(3, '0');
  const get = n => { const [i, again] = order[n]; return { ...list[i], n, id: id(n), at: at(n), again: !!again }; };
  // 届いた本数
  const count = (now = Date.now()) => { let n = Math.max(0, Math.floor((now - START) / DAY)) * 3; while (n < total() && at(n) <= now) n++; return Math.min(n, total()); };
  const state = (n, rec, now = Date.now()) => rec?.r ? 'read' : now - at(n) < DAY ? 'new' : 'un';
  const today = (now = Date.now()) => { const d = Math.floor((now - START) / DAY); return d < 0 || d >= DAYS ? [] : [0, 1, 2].map(i => d * 3 + i); };
  const when = n => { const d = new Date(at(n) + 9 * HOUR); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${d.getUTCHours()}時`; };

  // ── 地図。経度と緯度の範囲 [西, 南, 東, 北]
  const VIEW = { eu: [-11, 35.5, 26, 59], nord: [-3, 53, 33, 70.5], eun: [-11, 35.5, 32, 68], ru: [15, 38, 110, 74], am: [-128, -36, -33, 52], jp: [127.5, 30, 147, 46], as: [64, 5, 148, 54], asw: [42, 5, 92, 42], me: [24, 11, 64, 43], med: [-8, 19, 54, 50], af: [20, -2, 62, 34], eux: [-11, 33, 46, 60], eaj: [-12, 14, 150, 66], atl: [-122, 4, 14, 61], world: [-128, -38, 152, 70] };
  const ME = ['sy', 'jo', 'lb', 'iq', 'sa', 'ye', 'om', 'ae', 'kw', 'qa', 'il', 'ps'];
  const load = f => map ? Promise.resolve(map) : f().then(d => map = d);
  function draw(m) {
    const [w, b, e, t] = VIEW[m.v], cos = Math.cos((b + t) / 2 * Math.PI / 180), W = 640, k = W / ((e - w) * cos), H = Math.round((t - b) * k), x = lo => (lo - w) * cos * k, y = la => (t - la) * k;
    const on = new Set(m.c.flatMap(c => c === 'me' ? ME : [c])), path = (d, cl) => s('path', { d, class: cl, 'vector-effect': 'non-scaling-stroke' });
    const g = s('g', { transform: `scale(${k * cos / 10} ${k / 10}) translate(${-w * 10} ${t * 10})` }, path(map._, 'ld'), ...Object.keys(map).filter(c => c !== '_' && !on.has(c)).map(c => path(map[c], 'ld')), ...[...on].map(c => path(map[c], 'on')));
    const text = (str, X, Y, cl, a = 'middle') => s('text', { x: X, y: Y, 'text-anchor': a, class: cl }, str);
    const arrows = m.a.map(([a, c, d, f], i) => { const X1 = x(a), Y1 = y(c), X2 = x(d), Y2 = y(f), L = Math.hypot(X2 - X1, Y2 - Y1) || 1, q = Math.min(90, L * .28), cx = (X1 + X2) / 2, cy = (Y1 + Y2) / 2 - q, u = Math.hypot(X2 - cx, Y2 - cy) || 1, ex = X2 - (X2 - cx) / u * 9, ey = Y2 - (Y2 - cy) / u * 9, r = Math.atan2(Y2 - cy, X2 - cx);
      return s('g', {}, s('path', { d: `M${X1} ${Y1}Q${cx} ${cy} ${ex} ${ey}`, class: 'ar' }), s('path', { d: `M${ex} ${ey}l${-17 * Math.cos(r - .5)} ${-17 * Math.sin(r - .5)}M${ex} ${ey}l${-17 * Math.cos(r + .5)} ${-17 * Math.sin(r + .5)}`, class: 'ar' })); });
    // 街の名前は、重ならないように上下へずらす
    const cs = [], put = []; const pts = [...m.p].sort((a, b) => b[2] - a[2]).map(([n, lo, la]) => { const X = x(lo), Y = y(la), left = X > W - n.length * 25 - 20; let ty = Y + 9; for (const [px, py] of put) if (Math.abs(px - X) < 190 && ty - py < 29) ty = py + 29; put.push([X, ty]);
      return s('g', {}, s('circle', { cx: X, cy: Y, r: 7, class: 'dt' }), text(n, X + (left ? -13 : 13), ty, 'pn2', left ? 'end' : 'start')); });
    return h('figure', { className: 'fg mapf' }, h('figcaption', {}, h('h3', {}, '地図で見る')), s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `地図。${m.n}の場所` }, s('rect', { width: W, height: H, class: 'sea' }), g, ...arrows, ...m.l.map(([n, lo, la]) => { const hw = n.length * 15, X = Math.min(W - hw, Math.max(hw, x(lo))); let Y = y(la) + 9; for (const [px, py, pw] of cs.sort((a, b) => a[1] - b[1])) if (Math.abs(px - X) < pw + hw && Math.abs(Y - py) < 28) Y = py + 28; cs.push([X, Y, hw]); return text(n, X, Y, 'cn'); }), ...pts), h('p', { className: 'note' }, m.n));
  }
  return { init, total, at, id, get, count, state, today, when, load, draw, days: DAYS };
})();
