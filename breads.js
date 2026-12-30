// パンの絵と図鑑。絵は img/ にある独自のイラスト。データは breads.json(k: 絵の名前、a: 本文や問題で探す名前、l: 出てくる節)
const Breads = (() => {
  let all = [], names = [], h, open;
  // 名前の一部がほかの言葉と重なるもの。先に取り除いてから探す
  const SKIP = ['パネトーネ種', 'エピソード', 'ナンバー', 'ギルデナン', 'ウズベキナン', 'ブレッチェン棒', '蒸しパンの技術', 'ブリオッシュ型', 'マフィンカップ', 'サバラン型', 'コロネ型'];
  const init = (list, el, go) => {
    all = list; h = el; open = go;
    names = [...SKIP.map(a => [a, null]), ...all.flatMap(b => b.a.map(a => [a, b]))].sort((x, y) => y[0].length - x[0].length);
  };
  // 文の中に出てくるパン。長い名前から順に探し、同じ文字を2回数えない
  function find(text) {
    const out = [];
    for (const [a, b] of names) { const i = text.indexOf(a); if (i < 0) continue; text = text.split(a).join('　'); if (b && !out.some(o => o[1] === b)) out.push([i, b]); }
    return out.sort((x, y) => x[0] - y[0]).map(x => x[1]);
  }
  const src = b => `img/${b.k}.webp`;
  const photo = b => 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(b.q === b.n || /[ぁ-ん]/.test(b.q) ? b.q : `${b.n} ${b.q}`);
  function show(b) {
    const d = h('dialog', { className: 'bd', 'aria-label': b.n }), close = () => d.close();
    d.append(h('img', { src: src(b), alt: b.n + 'のイラスト', width: 480, height: 360 }), h('div', { className: 'bdt' }, h('h2', {}, b.n), h('p', { className: 'src' }, b.p), b.m ? h('p', {}, h('b', {}, '名前の意味: '), b.m) : null, h('p', {}, b.d),
      h('p', {}, h('a', { href: photo(b), target: '_blank', rel: 'noopener' }, '本物の写真を画像検索で見る')),
      b.l.map(id => open.lesson(id)).filter(Boolean).map(x => h('button', { type: 'button', className: 'link', onclick: () => { close(); open.go(x); } }, `${x.grade}級テキスト: ${x.t}`)),
      h('button', { id: 'bda', type: 'button', className: 'link', onclick: () => { close(); open.ask(b); } }, 'このパンについてAIに質問する'),
      h('button', { id: 'bdx', type: 'button', className: 'ghost', onclick: close }, '閉じる')));
    d.addEventListener('click', e => { if (e.target === d) close(); });
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  const card = (b, tag, desc = true) => h('button', { type: 'button', className: 'bc1' + (tag ? ' hit' : ''), 'aria-haspopup': 'dialog', onclick: () => show(b) },
    h('img', { src: src(b), alt: '', width: 480, height: 360, loading: 'lazy' }), h('b', {}, b.n, tag ? h('em', { className: 'tagok' }, '正解') : null), desc ? h('span', {}, b.d) : null);
  const grid = (list, tag = () => false) => h('div', { className: 'bg1' }, list.map(b => card(b, tag(b))));
  // 解説用。選択肢と問題文に出てくるパンを、正解から順に4つまで
  function quiz(q) {
    const ok = find(q.o[0]), rest = q.o.slice(1).flatMap(find), inQ = find(q.q);
    const list = [...new Set([...ok, ...inQ, ...(ok.length ? rest : [])])].slice(0, 4);
    return list.length ? h('figure', { className: 'fg' }, h('figcaption', {}, h('h3', {}, list.length > 1 ? 'パンの形を見比べる' : 'パンの形')), grid(list, b => list.length > 1 && ok.includes(b) && !/間違っている|正しくない/.test(q.q))) : null;
  }
  // 覚えるためのカード。名前、国、名前の意味、特徴をまとめて見せる。cls は 'hit' 正解、'mis' 間違えて選んだもの
  const learn = (b, label = '', cls = '') => h('div', { className: 'bl ' + cls }, h('button', { type: 'button', className: 'blp', 'aria-label': b.n + 'の大きな絵と説明', 'aria-haspopup': 'dialog', onclick: () => show(b) }, h('img', { src: src(b), alt: '', width: 480, height: 360, loading: 'lazy' })),
    h('div', {}, label ? h('em', {}, label) : null, h('b', {}, b.n), h('dl', {}, [['国など', b.p], ['名前の意味', b.m], ['特徴', b.d]].filter(x => x[1]).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))));
  const text = b => `パンの名前: ${b.n}\n国や地域: ${b.p}\n${b.m ? `名前の意味: ${b.m}\n` : ''}特徴: ${b.d}`;
  const lesson = id => all.filter(b => b.l.includes(id));
  return { init, find, quiz, lesson, grid, learn, text, src, all: () => all, get: k => all.find(b => b.k === k) };
})();
