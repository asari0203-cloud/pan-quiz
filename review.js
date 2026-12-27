// 復習の予定。保存済みの回答履歴 h = [時刻, 正誤, 自信なし] から毎回計算する。
// 予定そのものは保存しないので、段階1の記録もそのまま使える。
const Review = (() => {
  const IV = [0, 1, 3, 7, 14, 30];                       // 段階ごとの間隔(日)。0は「今日もう一度」
  const day = t => Math.floor((t + 9 * 36e5) / 864e5);   // 日本時間の日付を通し番号にする
  const EXAM = day(Date.parse('2027-03-07T00:00:00+09:00'));
  const hash = id => { let a = 7; for (const c of id) a = Math.imul(a ^ c.charCodeAt(0), 16777619); a ^= a >>> 15; a = Math.imul(a, 2246822519); return (a ^ a >>> 13) >>> 0; };

  // 試験日以降になる復習は、試験前の7日間に振り分ける。その7日間に解いた問題は動かさない
  const dueOf = (st, id) => st.due < EXAM || st.last >= EXAM - 7 ? st.due : EXAM - 7 + hash(id) % 7;

  // 復習の対象でなければ null。lv: 段階、due: 次の復習日、last: 最後に解いた日、rev: 最後に予定どおり復習した日
  function plan(r, id) {
    const h = r?.h || [];
    if (!h.length) return null;
    // 履歴は20回分だけ残る。それより前に間違えていれば、対象として始める
    const lost = (r.n - r.c) - h.filter(e => !e[1]).length;
    let st = lost > 0 ? { lv: 1, due: day(h[0][0]), last: day(h[0][0]), rev: 0 } : null;
    h.forEach(([t, ok, u], i) => {
      const d = day(t), unsure = u ?? (i === h.length - 1 ? r.u : 0);
      const rev = st && st.last < d && dueOf(st, id) <= d ? d : st?.rev || 0;
      if (!ok) st = { lv: 0, due: d };
      else if (!st) { if (unsure) st = { lv: 1, due: d + 1 }; }
      else if (unsure) { const lv = Math.max(st.lv, 1), due = d + IV[lv]; st = { lv, due: d < st.due ? Math.min(st.due, due) : due }; }
      else if (d >= st.due) { const lv = Math.min(st.lv + 1, 5); st = { lv, due: d + IV[lv] }; }
      if (st) st = { lv: st.lv, due: st.due, last: d, rev };
    });
    return st && { ...st, due: dueOf(st, id) };
  }

  // 今日の復習。redo = 今日間違えた問題(上限の外)、due = 復習日が来た問題(苦手な章から上限まで)
  function today(qs, get, cap, now = Date.now()) {
    const d = day(now), redo = [], wait = [], ch = {}, next = {};
    let done = 0;
    for (const q of qs) {
      const r = get(q.id), st = plan(r, q.id);
      if (r?.n) { const c = ch[q.ch] ||= { n: 0, ok: 0 }; c.n++; c.ok += r.last ? 1 : 0; }
      if (!st) continue;
      if (st.rev === d) done++;
      if (st.due > d) next[st.due] = (next[st.due] || 0) + 1;
      else if (st.last === d) redo.push(q.id);
      else wait.push({ id: q.id, ch: q.ch, due: st.due, lv: st.lv });
    }
    const rate = c => (ch[c].ok + 1) / (ch[c].n + 2);     // 回答が少ない章を極端に扱わない
    wait.sort((a, b) => rate(a.ch) - rate(b.ch) || a.ch - b.ch || a.due - b.due || a.lv - b.lv);
    const room = cap ? Math.max(0, cap - done) : wait.length;
    return { day: d, redo, due: wait.slice(0, room).map(x => x.id), over: Math.max(0, wait.length - room), done, next };
  }
  const label = (due, d) => {
    if (due <= d) return '今日';
    if (due === d + 1) return '明日';
    const x = new Date(due * 864e5); return `${x.getUTCMonth() + 1}月${x.getUTCDate()}日`;
  };
  return { plan, today, label, day, EXAM };
})();
