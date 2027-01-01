// 学習記録の保存。
// base = データベースで確認済みの記録、pend = まだ保存を確認できていない操作。
// 画面には base に pend を重ねて表示し、保存できた操作から pend を消す。
// 各記録は最近の操作IDを持つので、同じ操作を2回数えることはない。
const Store = (() => {
  const KEY = 'pancier-v1';
  let base = {}, pend = [], col = null, ready = false, busy = false, timer = 0, mode = 'load';
  let onChange = () => {}, onStatus = () => {};
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { base = s.base || {}; pend = s.pend || []; } } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ base, pend })); } catch {} };

  function apply(rec, ev) {
    const r = rec ? { ...rec } : { n: 0, c: 0, s: 0 };
    if ((r.ids || []).includes(ev.id)) return r;
    if (ev.k === 'e') return { ...ev.v, ids: [ev.id] };   // 丸ごと置き換える記録(模擬試験 E-、公式の得点 P-、配分 C-)
    if (ev.k === 'a') {
      r.n = (r.n || 0) + 1;
      if (ev.v) r.c = (r.c || 0) + 1;
      else { r.k = 0; if (ev.w !== undefined) r.w = { ...r.w, [ev.w]: (r.w?.[ev.w] || 0) + 1 }; }   // w: 間違えて選んだ答えと回数
      if (r.first === undefined) r.first = ev.v ? 1 : 0;
      if (!r.t || ev.t >= r.t) { r.last = ev.v ? 1 : 0; r.s = ev.v ? (r.s || 0) + 1 : 0; r.u = 0; r.t = ev.t; }
      r.h = [...(r.h || []), [ev.t, ev.v ? 1 : 0]].sort((a, b) => a[0] - b[0]).slice(-20);
    }
    if (ev.k === 'u') {                      // 自信がなかった。印を付けた時点の回答に残す
      const i = (r.h || []).findLastIndex(e => e[0] <= ev.t);
      if (i >= 0) r.h = r.h.map((e, j) => j === i ? [e[0], e[1], ev.v ? 1 : 0] : e);
      if (i < 0 || i === r.h.length - 1) r.u = ev.v ? 1 : 0;
    }
    if (ev.k === 'r') r.r = ev.v ? 1 : 0;   // テキストの節を読んだ(番号は L3-章-節)
    if (ev.k === 'k') r.k = ev.v ? 1 : 0;   // 間違いノートで「覚えた」を付けた。また間違えると外れる
    if (ev.k === 'l') r.l = ev.v ? 1 : 0;   // 読み物の「あとで読む」(番号は S-001 から)
    if (ev.k === 'f') r.f = ev.v ? 1 : 0;   // 要確認
    r.ids = [...(r.ids || []), ev.id].slice(-20);
    return r;
  }
  // 端末だけで使う人は pend がたまり続けるので、問題ごとにまとめた結果を覚えておく
  let seenB = null, seenP = null, seenN = 0, sum = new Map();
  const get = q => {
    if (seenB !== base || seenP !== pend || pend.length < seenN) { sum = new Map(); seenB = base; seenP = pend; seenN = 0; }
    for (; seenN < pend.length; seenN++) { const e = pend[seenN]; sum.set(e.q, apply(sum.has(e.q) ? sum.get(e.q) : base[e.q], e)); }
    return (sum.has(q) ? sum.get(q) : base[q]) || null;
  };

  function status() {
    onStatus(mode === 'local' ? 'この端末だけに保存' : mode === 'load' ? '記録を読み込み中'
      : mode === 'late' ? '接続待ち。端末に一時保存中' : mode === 'full' ? '保存できません。容量がいっぱいです'
      : pend.length ? '保存中…' : '記録は保存済み');
  }
  const list = head => [...new Set([...Object.keys(base), ...pend.map(e => e.q)])].filter(q => q.startsWith(head)).map(q => ({ id: q, ...get(q) })).filter(r => !r.del);

  // id を渡すと、同じ操作を2回呼んでも1回だけ数える
  function add(q, k, v, id, w) {
    pend.push({ id: id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7), q, k, v, t: Date.now(), ...(w === undefined || w === null ? {} : { w }) });
    keep(); status(); flush();
  }
  // 引っ越し: すべての記録を1つの文字列にする。読み込みは、問題ごとに新しいほうを残す
  function dump() {
    const o = {};
    for (const { id } of list('')) { const { ids, ...r } = get(id); o[id] = r; }
    return JSON.stringify({ app: 'pancier', v: 1, at: Date.now(), recs: o });
  }
  function load(text) {
    let d; try { d = JSON.parse(text); } catch { return -1; }
    const nums = o => o && typeof o === 'object' && Object.values(o).every(v => [v].flat().every(Number.isFinite));
    const ok = r => r && typeof r === 'object' && !Array.isArray(r) && (r.h === undefined || Array.isArray(r.h) && r.h.every(e => Array.isArray(e) && Number.isFinite(e[0]))) && (r.w === undefined || nums(r.w));
    if (d?.app !== 'pancier' || !d.recs || typeof d.recs !== 'object') return -1;
    const kind = { E: r => nums(r.ch) && Array.isArray(r.x) && Number.isFinite(r.ok) && Number.isFinite(r.n), P: r => nums(r.ch), C: r => nums(r.dist) };
    let n = 0;
    for (const [q, r] of Object.entries(d.recs)) {
      if (!/^([23]-[1-7]-\d{2,3}|L[23]-\d+-\d+|[EP]-\d+|C-[23]|B-[A-Za-z]{1,24}|S-\d{3})$/.test(q) || !ok(r) || !(r.del || !kind[q[0]] || kind[q[0]](r))) continue;
      const cur = get(q);
      if (cur && (cur.t || 0) >= (r.t || 0) && !(r.r && !cur.r) && !(r.l && !cur.l)) continue;
      const { ids, ...v } = r;
      pend.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), q, k: 'e', v, t: Date.now() }); n++;
    }
    if (n) { keep(); status(); flush(); }
    return n;
  }
  async function flush() {
    if (!ready || busy || !col) return;
    busy = true;
    try {
      while (pend.length) {
        const q = pend[0].q, evs = pend.filter(e => e.q === q);
        const rec = evs.reduce(apply, base[q]);
        await col.doc(q).set(rec);
        base = { ...base, [q]: rec };
        pend = pend.filter(e => !evs.includes(e));
        mode = 'ok'; keep(); status();
      }
    } catch (e) {
      const c = e && e.code;
      if (c === 'quota_exceeded') mode = 'full';
      else if (c === 'unavailable' || c === 'resource_exhausted') { mode = 'late'; clearTimeout(timer); timer = setTimeout(flush, 5000 + Math.random() * 5000); }
      else mode = 'local';
      status();
    }
    busy = false;
  }
  async function start(change, stat) {
    onChange = change; onStatus = stat; status();
    if (!window.claude || !claude.use) { mode = 'local'; return status(); }
    const late = setTimeout(() => { if (!ready) { mode = 'late'; status(); } }, 10000);
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const uid = user && await user.id();
      if (!db || !uid) { clearTimeout(late); mode = 'local'; return status(); }
      col = db.collection('data/users/' + uid);
      col.onSnapshot(snap => {
        if (snap.metadata.fromCache) return;      // 未確認の写しでは上書きしない
        clearTimeout(late);
        const b = {}; snap.docs.forEach(d => { b[d.id] = d.data(); });
        base = b; ready = true; if (mode !== 'full') mode = 'ok';
        keep(); status(); onChange(); flush();
      }, () => { clearTimeout(late); ready = false; mode = 'local'; status(); });
    } catch { clearTimeout(late); mode = 'local'; status(); }
  }
  return { get, list, add, start, dump, load, local: () => mode === 'local' };
})();
