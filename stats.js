// 模擬試験の出題、採点と、合格率の計算。画面には触れない。
const Stats = (() => {
  const EXAM = { n: 100, min: 70, pass: 70 };
  // 3級は公式過去問(第31回・第32回)で数えた配分。2回の差は2章と3章の1問だけだった
  // 2級は仮の配分。「8 = 3級の範囲」を10問混ぜ、残りをページ数で分ける
  const DIST = { 3: { 1: 6, 2: 20, 3: 34, 4: 8, 5: 23, 6: 5, 7: 4 }, 2: { 1: 13, 2: 13, 3: 13, 4: 8, 5: 17, 6: 14, 7: 12, 8: 10 } };
  const DAY = 864e5, HALF = 30, K = 6;

  // 章ごとに決めた数だけ選ぶ。まだ解いていない問題、次に長く解いていない問題を優先する
  // ng は「間違っているもの」を選ぶ問題の割合。inOrder なら本番と同じくテキストの順に並べる
  function pick(qs, get, dist, rnd = Math.random, ng = 0, inOrder = false) {
    const out = [];
    for (const c in dist) {
      const a = qs.filter(q => q.ch === +c).map(q => ({ id: q.id, ng: q.ng, t: get(q.id)?.t || 0, r: rnd() }));
      a.sort((x, y) => x.t - y.t || x.r - y.r);
      const k = Math.min(Math.round(dist[c] * ng), a.filter(x => x.ng).length), head = a.filter(x => x.ng).slice(0, k), rest = a.filter(x => !head.includes(x));
      out.push(...[...head, ...(ng ? [...rest.filter(x => !x.ng), ...rest.filter(x => x.ng)] : rest)].slice(0, dist[c]).map(x => x.id));
    }
    if (inOrder) { const at = Object.fromEntries(qs.map(q => [q.id, q.ch * 100 + (q.sec || 0)])); return out.map(id => [at[id], rnd(), id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); }
    return out.map(id => [rnd(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }

  // 採点。a は選んだ選択肢の元の番号(0が正解)、未回答は null
  function grade(ex, byId, now) {
    const ch = {}, x = []; let ok = 0;
    for (const it of ex.items) {
      const c = ch[byId[it.id].ch] ||= [0, 0]; c[1]++;
      if (it.a === 0) { ok++; c[0]++; } else x.push({ i: it.id, a: it.a });
    }
    return { k: 'exam', t: ex.start, ms: Math.min(now, ex.end) - ex.start, ok, n: ex.items.length, ch, x };
  }

  const phi = z => { // 標準正規分布の累積確率
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const p = Math.exp(-z * z / 2) * 0.3989423 * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  };

  // past: 公式の過去問などの得点 [{ t, ch: { 章(0は章不明): [正解, 問題数] } }]
  function estimate(qs, get, past, dist, now = Date.now()) {
    const chs = Object.keys(dist).map(Number), ev = {}, seen = {}; let official = 0;
    const put = (c, ok, ng) => { const e = ev[c] ||= [0, 0]; e[0] += ok; e[1] += ng; };
    const w = t => 0.5 ** (Math.max(0, now - t) / DAY / HALF);          // 30日で重みが半分になる
    for (const q of qs) {
      const r = get(q.id); if (!r?.n) continue;
      seen[q.ch] = (seen[q.ch] || 0) + 1;
      const first = r.first ?? r.last, a = w(r.h?.[0]?.[0] ?? r.t);     // 初めて見たときの成績を重く見る
      put(q.ch, first ? a : 0, first ? 0 : a);
      if (r.n > 1) { const b = 0.3 * w(r.t); put(q.ch, r.last ? b : 0, r.last ? 0 : b); }
    }
    for (const p of past) for (const c in p.ch) {
      const [ok, n] = p.ch[c], a = 1.5 * w(p.t); official += n;
      if (+c) { put(+c, ok * a, (n - ok) * a); seen[c] = (seen[c] || 0) + n; }
    }
    // 全体の正答率を求め、回答の少ない章はそれに近づける
    const sum = i => 1 + Object.values(ev).reduce((s, e) => s + e[i], 0), A = sum(0), B = sum(1), m = A / (A + B);
    let mu = 0, bin = 0, v = 0, lean = 0;
    const ch = chs.map(c => {
      const [a, b] = ev[c] || [0, 0], N = K + a + b, p = (K * m + a) / N, n = dist[c];
      mu += n * p; bin += n * p * (1 - p); v += n * n * p * (1 - p) / (N + 1); lean += n * K / N;
      return { ch: c, p, n, seen: seen[c] || 0, loss: n * (1 - p) };
    });
    v += lean * lean * m * (1 - m) / (A + B + 1);
    // 本番との難易度のずれ。初めは±6点ほどと見て、公式の得点があれば実際の差で補正する
    let prec = 1 / 36, off = 0;
    for (const p of past) {
      let ok = 0, n = 0, exp = 0;
      for (const c in p.ch) { ok += p.ch[c][0]; n += p.ch[c][1]; exp += p.ch[c][1] * (ch.find(x => x.ch === +c)?.p ?? mu / 100); }
      const e = exp / n, a = w(p.t) / (1e4 * e * (1 - e) / n + 9);
      prec += a; off += a * 100 * (ok - exp) / n;
    }
    off /= prec; mu = Math.min(EXAM.n, Math.max(0, mu + off)); v += 1 / prec;
    const cut = EXAM.pass - 0.5, at = (x, s) => Math.min(0.99, Math.max(0.01, phi((x - cut) / Math.sqrt(s))));
    const total = Object.values(seen).reduce((a, b) => a + b, 0), few = chs.filter(c => dist[c] && (seen[c] || 0) < 3);
    const p = at(mu, bin + v), lo = Math.min(p, at(mu - Math.sqrt(v), bin)), hi = Math.max(p, at(mu + Math.sqrt(v), bin));
    return { mu, p, lo, hi,
      ch, total, few, need: Math.max(0, 60 - total), enough: total >= 60 && !few.length, official };
  }
  return { EXAM, DIST, pick, grade, estimate };
})();
