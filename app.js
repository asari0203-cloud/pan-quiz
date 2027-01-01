{
const $ = s => document.querySelector(s), app = $('#app');
// 文字は必ず textContent で入れる
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false)); return e;
};
const COUNTS = [10, 20, 0], CAPS = [10, 20, 30, 0];
let QA = [], LA = [], CHS = {}, MK = {}, Q = [], L = [], byId = {}, CH = [], view = 'home', quiz = null, les = null, exam = null, res = null, ask = '', pp = {}, zk = '', bq = null, sn = -1, nw = { tab: '', kind: '' }, nt = { got: false, kind: 'q', ch: 0, hide: false, show: {}, n: 20 };
let set = { ch: [1, 2, 3, 4, 5, 6, 7], n: 10, scope: 'all', cap: 20, g: 3, bt: '', bd: 'n', bs: 'all', bn: 10 };
try { set = { ...set, ...JSON.parse(localStorage.getItem('pancier-set')) }; } catch {}
const saveSet = () => { try { localStorage.setItem('pancier-set', JSON.stringify(set)); } catch {} };
const saveQuiz = () => { try { localStorage.setItem('pancier-quiz', JSON.stringify(quiz)); } catch {} };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const SCOPES = {
  all: ['すべて', () => true],
  new: ['まだ解いていない', q => !Store.get(q.id)?.n],
  miss: ['間違えた・自信なし', q => { const r = Store.get(q.id); return !!r?.n && (!r.last || !!r.u); }],
};
const pool = (scope = set.scope) => Q.filter(q => set.ch.includes(q.ch) && SCOPES[scope][1](q));
function stat(ch) {
  const qs = Q.filter(q => q.ch === ch); let done = 0, good = 0;
  for (const q of qs) { const r = Store.get(q.id); if (r?.n) { done++; if (r.last) good++; } }
  return { all: qs.length, done, good };
}

// Q・L・CH は選んでいる級の分。QA・LA は両方の級の全部
function useGrade(g) { set.g = g; Q = QA.filter(q => q.grade === g); L = LA.filter(x => x.grade === g); CH = CHS[g]; if (!Q.some(q => set.ch.includes(q.ch))) set.ch = CH.map((_, j) => j + 1); saveSet(); }
const chName = q => `${q.grade}級 ${CHS[q.grade][q.ch - 1]}`;
const inLes = x => QA.filter(q => q.grade === x.grade && q.ch === x.ch && q.sec === x.sec);
const lesOf = q => LA.find(x => x.grade === q.grade && x.ch === q.ch && x.sec === q.sec);
const rich = t => t.split('**').map((x, i) => i % 2 ? h('b', {}, x) : x);   // **太字** だけを使う
const go = (v, x = null) => { view = v; les = x; if (x && x.grade !== set.g) useGrade(x.grade); render(true); };
// 画面の色は、今見ている問題や節の級に合わせる
function paint() {
  const g = view === 'exam' ? exam.g || 3 : view === 'quiz' && quiz.items[quiz.i] ? byId[quiz.items[quiz.i].id].grade : view === 'lesson' ? les.grade : view === 'eres' ? Store.get(res)?.g || set.g : set.g;
  document.documentElement.dataset.g = g;
}
function nav() {
  paint();
  if (view === 'exam') { $('#grade').replaceChildren(h('b', {}, `${exam.g || 3}級`)); return $('#nav').replaceChildren(); }
  $('#grade').replaceChildren(...[3, 2].map(g => h('button', { id: 'gr' + g, type: 'button', 'aria-pressed': String(set.g === g), onclick: () => {
    if (set.g === g) return; useGrade(g); go(['zukan', 'note', 'news', 'story'].includes(view) ? view : view === 'lesson' || view === 'text' ? 'text' : view === 'eres' || view === 'stat' ? 'stat' : 'home'); } }, g + '級')));
  const text = ['text', 'lesson', 'zukan', 'news', 'story'].includes(view), nn = newsN('new'), st = view === 'stat' || view === 'eres', nb = view === 'note', qz = !text && !st && !nb, bon = bq && bq.i < bq.items.length, on = quiz && quiz.i < quiz.items.length;
  $('#nav').replaceChildren(
    h('button', { id: 'nv-q', type: 'button', 'aria-current': qz ? 'page' : 'false', onclick: () => go(on ? 'quiz' : bon ? 'bq' : 'home') }, Icon('bagel', '', qz), 'クイズ'),
    h('button', { id: 'nv-t', type: 'button', 'aria-current': text ? 'page' : 'false', onclick: () => go('text') }, Icon('melon', '', text), 'テキスト', nn ? h('i', { className: 'bdg', 'aria-label': `新しい読み物${nn}本` }, String(nn)) : null),
    h('button', { id: 'nv-n', type: 'button', 'aria-current': nb ? 'page' : 'false', onclick: () => go('note') }, Icon('pretzel', '', nb), 'ノート'),
    h('button', { id: 'nv-s', type: 'button', 'aria-current': st ? 'page' : 'false', onclick: () => go('stat') }, Icon('curry', '', st), '模試・分析'));
}
function textView() {
  const read = L.filter(x => Store.get(x.id)?.r).length, first = L.find(x => !Store.get(x.id)?.r);
  return [
    h('section', { className: 'top' }, h('div', { className: 'in' }, h('h1', {}, 'テキストで学ぶ'),
      h('p', { className: 'lead' }, `公式テキスト${set.g}級の目次に合わせた${L.length}節です。${read}節を読み終えました。`),
      first ? h('button', { id: 'cont', type: 'button', className: 'cta', onclick: () => go('lesson', first) }, `${read ? '続き' : '最初'}から読む: ${first.t}`) : null)),
    Stories.total() ? h('div', { className: 'in zkin' }, h('button', { id: 'nwt', type: 'button', className: 'nwl', onclick: () => go('news') }, h('b', {}, 'パンの読み物'), h('small', {}, `毎日9時、12時、18時に届きます。新着${newsN('new')}本、未読${newsN('un')}本`))) : null,
    Breads.all().length ? h('div', { className: 'in zkin' }, h('button', { id: 'zk', type: 'button', onclick: () => go('zukan') },
      h('span', { className: 'zkp' }, ['croissant', 'pretzel', 'kaiser', 'melonpan'].map(k => h('img', { src: `img/${k}.webp`, alt: '', width: 480, height: 360 }))),
      h('span', {}, h('b', {}, 'パン図鑑'), h('small', {}, `${Breads.all().length}種類のパンを絵で見る`)))) : null,
    h('div', { className: 'in toc' }, CH.map((name, i) => h('section', {}, h('h2', {}, Icon('croissant'), `${i + 1}章 ${name}`),
      !L.some(x => x.ch === i + 1) ? h('p', { className: 'note' }, '準備中です。公式テキストで数値や年代を確認してから追加します。') : h('ul', {}, L.filter(x => x.ch === i + 1).map(x => {
        const qs = inLes(x), ok = qs.filter(q => Store.get(q.id)?.last).length, r = Store.get(x.id)?.r;
        return h('li', {}, h('button', { id: x.id, type: 'button', onclick: () => go('lesson', x) },
          h('span', { className: r ? 'dot on' : 'dot', 'aria-label': r ? '読了' : '未読', role: 'img' }, r ? '✓' : ''), h('span', {}, x.t), h('small', {}, `正解 ${ok}/${qs.length}問`)));
      }))))),
  ];
}
function zukanView() {
  const all = Breads.all(), gs = [...new Set(all.map(b => b.g))], pickG = g => () => { zk = g; render(); };
  return [
    h('section', { className: 'top' }, h('div', { className: 'in' }, h('h1', {}, 'パン図鑑'),
      h('p', { className: 'lead' }, `テキストに出てくるパン${all.length}種類のイラストです。押すと、大きな絵と、本物の写真を探すリンクが出ます。`),
      h('div', { className: 'seg' }, ['', ...gs].map((g, i) => h('button', { id: 'zg' + i, type: 'button', 'aria-pressed': String(zk === g), onclick: pickG(g) }, g || 'すべて'))), h('button', { id: 'zkq', type: 'button', className: 'cta', style: 'margin-top:14px', onclick: () => go('bqh') }, 'パンの種類クイズに挑戦'))),
    h('div', { className: 'in zks' }, gs.filter(g => !zk || g === zk).map(g => h('section', {}, h('h2', {}, g), Breads.grid(all.filter(b => b.g === g)))),
      h('p', {}, h('button', { id: 'zkb', type: 'button', className: 'link', onclick: () => go('text') }, 'テキストの目次に戻る'))),
  ];
}
function lessonView() {
  const x = les, i = L.indexOf(x), qs = inLes(x), r = Store.get(x.id)?.r, back = quiz && quiz.i < quiz.items.length;
  const done = () => { if (!Store.get(x.id)?.r) Store.add(x.id, 'r', 1); };
  const fig = Fig.lesson(x), br = Breads.lesson(x.id);
  return h('article', { className: 'in narrow les' },
    h('div', { className: 'qhead' }, h('span', {}, `${x.ch}章 ${CH[x.ch - 1]}`), h('button', { id: 'toc', type: 'button', onclick: () => back ? go('quiz') : go('text') }, back ? 'クイズに戻る' : '目次に戻る')),
    h('h1', {}, x.t), h('p', { className: 'src' }, `公式テキスト ${x.grade}級 改訂新版 ${x.p}ページ`),
    h('section', { className: 'pts' }, h('h2', {}, Icon('loaf'), '要点'), h('ul', {}, x.pt.map(p => h('li', {}, p)))),
    br.length ? h('section', { className: 'brs' }, h('h2', {}, Icon('croissant'), 'この節に出てくるパン'), h('p', { className: 'note' }, '絵を押すと、大きな絵と、本物の写真を探すリンクが出ます。'), Breads.grid(br)) : null,
    fig.figs, x.body.map(p => h('p', {}, rich(p))),
    fig.table,
    x.w.length ? [h('h2', {}, Icon('baguette'), '重要用語'), h('dl', {}, x.w.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))))] : null,
    x.chk ? h('p', { className: 'chk' }, h('b', {}, '公式テキストで見ておくところ'), h('br'), x.chk) : null,
    h('div', { className: 'two' },
      back ? h('button', { id: 'lq', type: 'button', className: 'cta', onclick: () => go('quiz') }, 'クイズに戻る')
        : h('button', { id: 'lq', type: 'button', className: 'cta', onclick: () => { done(); startQuiz(shuffle(qs).map(q => q.id), x.id); } }, `確認問題を解く(${qs.length}問)`),
      h('button', { id: 'lr', type: 'button', className: 'ghost', 'aria-pressed': String(!!r), onclick: () => { Store.add(x.id, 'r', r ? 0 : 1); render(); } }, r ? '✓ 読み終えた' : '読み終えた印を付ける')),
    h('div', { className: 'akst' }, askBtn(() => askL(x), 'わからない所をAIに質問')),
    h('div', { className: 'pn' }, i ? h('button', { id: 'lp', type: 'button', onclick: () => go('lesson', L[i - 1]) }, '← ' + L[i - 1].t) : h('span'),
      i < L.length - 1 ? h('button', { id: 'ln', type: 'button', onclick: () => { done(); go('lesson', L[i + 1]); } }, L[i + 1].t + ' →') : null));
}

const NS = 'http://www.w3.org/2000/svg';
const s = (t, a, ...k) => { const e = document.createElementNS(NS, t); for (const i in a) e.setAttribute(i, a[i]); e.append(...k); return e; };
Fig.init(h, s);
const SHAPE = 'M22 92Q15 92 15 85V46Q4 41 4 28Q4 7 32 7H68Q96 7 96 28Q96 41 85 46V85Q85 92 78 92Z';
// 2級はバゲット。正解した割合だけ、左の端から焼き色が付く
function baguette(ch, rate) {
  const box = { x: 2, y: 32, width: 96, height: 34, rx: 17 };
  return s('svg', { viewBox: '0 9 100 80', 'aria-hidden': 'true' }, s('g', { transform: 'rotate(32 50 49)' },
    s('clipPath', { id: 'c' + ch }, s('rect', box)),
    s('rect', { ...box, style: 'fill:var(--crumb)' }),
    s('rect', { x: 2, y: 32, width: 96 * rate, height: 34, 'clip-path': `url(#c${ch})`, style: 'fill:var(--toast)' }),
    s('path', { d: 'M17 40L29 58M35 40L47 58M53 40L65 58M71 40L83 58', 'stroke-width': 5, 'stroke-linecap': 'round', style: 'fill:none;stroke:var(--cut)' }),
    s('rect', { ...box, 'stroke-width': 6, style: 'fill:none;stroke:var(--crust)' })));
}
function slice(ch, rate) { // 3級は食パン。正解した割合だけ、下から焼き色が付く
  if (set.g === 2) return baguette(ch, rate);
  const y = 92 - 85 * rate;
  return s('svg', { viewBox: '0 0 100 98', 'aria-hidden': 'true' },
    s('clipPath', { id: 'c' + ch }, s('path', { d: SHAPE })),
    s('path', { d: SHAPE, style: 'fill:var(--crumb)' }),
    s('rect', { x: 0, y, width: 100, height: 98 - y, 'clip-path': `url(#c${ch})`, style: 'fill:var(--toast)' }),
    s('path', { d: SHAPE, 'stroke-width': 7, style: 'fill:none;stroke:var(--crust)' }));
}

function reviewBox() {
  const t = Review.today(QA.map(q => ({ id: q.id, ch: q.grade * 10 + q.ch })), Store.get, set.cap), ids = [...t.redo, ...t.due], soon = Object.keys(t.next).map(Number).sort((a, b) => a - b);
  const week = Array.from({ length: 7 }, (_, i) => { const d = t.day + 1 + i; return [d, (t.next[d] || 0) + (i ? 0 : t.over)]; }); // 上限で回る分は明日に足す
  const max = Math.max(1, ...week.map(x => x[1]));
  const known = ids.length || t.done || t.over || soon.length;
  const why = [t.redo.length ? `今日間違えた問題 ${t.redo.length}問` : '', t.due.length ? `復習日が来た問題 ${t.due.length}問` : ''].filter(Boolean).join('、');
  return h('section', { className: 'rev', 'aria-labelledby': 'revh' }, h('div', { className: 'in' },
    h('div', { className: 'revtop' },
      h('div', {}, h('h2', { id: 'revh' }, Icon('baguette'), ids.length ? `今日の復習 ${ids.length}問` : t.over ? '今日の上限まで復習しました' : t.done ? '今日の復習は終わりました' : '今日の復習はありません'),
        h('p', {}, ids.length ? why + 'です。' + (new Set(ids.map(i => byId[i].grade)).size > 1 ? '3級と2級の両方を含みます。' : '') : soon.length ? `次の復習は${Review.label(soon[0], t.day)}の${t.next[soon[0]]}問です。` : t.over ? '' : '間違えた問題と「自信がなかった」を付けた問題が、ここに出ます。',
          t.over ? `ほかに${t.over}問が、上限を超えたため明日以降に回ります。` : '')),
      ids.length ? h('button', { id: 'rev', type: 'button', className: 'cta', onclick: () => startQuiz([...shuffle(t.due), ...shuffle(t.redo)]) }, '復習を始める') : null),
    known ? h('details', {}, h('summary', {}, '復習の予定と上限'),
      h('div', { className: 'week' }, week.map(([d, n]) => h('div', {}, h('b', {}, String(n)), h('i', { style: `height:${48 * n / max}px` }), h('span', {}, d === t.day + 1 ? '明日' : Review.label(d, t.day).replace('月', '/').replace('日', ''))))),
      h('p', { className: 'note' }, '間違えた問題は、その日のうちと翌日にもう一度出ます。その後は正解するたびに、3日、7日、14日、30日と間隔が延びます。試験日を過ぎる分は、試験前の1週間に出します。'),
      h('fieldset', {}, h('legend', {}, '1日に復習する数の上限'), h('div', { className: 'seg' }, CAPS.map(c =>
        h('button', { id: 'cap-' + c, type: 'button', 'aria-pressed': String(set.cap === c), onclick: () => { set.cap = c; saveSet(); render(); } }, c ? c + '問' : 'なし')))),
      h('p', { className: 'note' }, '上限を超える日は、正答率の低い章から出します。今日間違えた問題は上限に数えません。')) : null));
}
function home() {
  const days = Review.EXAM - Review.day(Date.now()), st = CH.map((_, i) => stat(i + 1));
  const done = st.reduce((a, x) => a + x.done, 0), good = st.reduce((a, x) => a + x.good, 0);
  const allOn = set.ch.length === CH.length;
  const pick = f => () => { f(); saveSet(); render(); };
  const n = pool().length, take = set.n ? Math.min(set.n, n) : n;
  const flagged = Q.filter(q => Store.get(q.id)?.f);
  const btn = (id, on, label, f, dis) => h('button', { id, type: 'button', 'aria-pressed': String(on), disabled: !!dis, onclick: pick(f) }, label);
  return [
    reviewBox(),
    newsBox(),
    h('section', { className: 'top' }, h('div', { className: 'in' },
      h('h1', {}, 'どの章を解きますか'),
      h('p', { className: 'lead' }, h('span', {}, '正解した分だけ、パンに焼き色が付きます。'), days > 0 ? h('span', {}, `第34回試験(3月7日)まで、あと${days}日です。`) : null),
      h('div', { className: 'loaf' },
        CH.map((name, i) => h('button', { id: 'ch' + (i + 1), type: 'button', className: 'slice', 'aria-pressed': String(!!st[i].all && set.ch.includes(i + 1)), disabled: !st[i].all,
          onclick: pick(() => { const c = i + 1; set.ch = allOn ? [c] : set.ch.includes(c) ? set.ch.filter(x => x !== c) : [...set.ch, c].sort(); if (!set.ch.length) set.ch = CH.map((_, j) => j + 1); }) },
          slice(i + 1, st[i].good / (st[i].all || 1)), h('span', {}, name.split('コンビネ').flatMap((x, k) => k ? ['コンビ', h('wbr'), 'ネ' + x] : [x]), h('small', {}, st[i].all ? `${st[i].good} / ${st[i].all}問` : '準備中')))),
        h('button', { id: 'chall', type: 'button', className: 'slice', 'aria-pressed': String(allOn), onclick: pick(() => { set.ch = CH.map((_, j) => j + 1); }) },
          slice(0, good / Q.length), h('span', {}, 'すべての章', h('small', {}, `${good} / ${Q.length}問`)))))),
    h('section', { className: 'in set' },
      h('fieldset', {}, h('legend', {}, '出題する問題'), h('div', { className: 'seg' },
        Object.entries(SCOPES).map(([k, [label]]) => btn('sc-' + k, set.scope === k, `${label} ${pool(k).length}`, () => { set.scope = k; })))),
      h('fieldset', {}, h('legend', {}, '問題数'), h('div', { className: 'seg' },
        COUNTS.map(c => btn('n-' + c, set.n === c, c ? c + '問' : '全部', () => { set.n = c; })))),
      h('div', { className: 'go' }, h('button', { id: 'go', type: 'button', className: 'cta', disabled: !n, onclick: () => startQuiz(shuffle(pool()).slice(0, take).map(q => q.id)) },
        n ? `${take}問を始める` : 'この条件の問題はありません'))),
    Breads.all().length ? breadEntry() : null,
    h('section', { className: 'in rec' }, h('h2', {}, '章ごとの記録'),
      done ? CH.map((name, i) => h('div', { className: 'row' }, h('span', {}, Icon('croissant'), name),
        h('div', { className: 'bar' }, h('i', { style: `width:${st[i].done ? 100 * st[i].good / st[i].done : 0}%` })),
        h('span', {}, st[i].done ? `正答 ${Math.round(100 * st[i].good / st[i].done)}%(${st[i].done}問)` : '未回答')))
        : h('p', { className: 'note' }, 'クイズを解くと、ここに章ごとの正答率が出ます。'),
      done ? h('p', { className: 'note' }, '正答率は、解いた問題の最新の結果で計算しています。') : null,
      flagged.length ? h('details', {}, h('summary', {}, `「要確認」を付けた問題 ${flagged.length}`), h('ul', { className: 'miss' }, flagged.map(q => missItem(q)))) : null,
      h('details', {}, h('summary', {}, 'このアプリの問題について'),
        h('p', {}, `問題はすべて独自に作ったもので、公式の問題ではありません。${Q.every(q => q.ok) ? (n => n === Q.length ? `${set.g}級の${n}問は、すべて公式テキストの内容を確認して作りました。解説に、確認したページを示しています。` : `${set.g}級の${Q.length}問のうち${n}問は公式テキスト、${Q.length - n}問は公的機関や製パン団体などの資料で確認して作りました。どちらかは、解説の資料名で分かります。`)(Q.filter(q => q.src.startsWith('公式テキスト')).length) : `${set.g}級の${Q.length}問のうち${Q.filter(q => q.ok).length}問は、解説に示した資料をもとにしています。残りの${Q.filter(q => !q.ok).length}問は一般的な知識によるもので、「公式テキストで確認」と表示します。`}`),
        h('p', {}, '個人が作った非公式のアプリです。検定の主催者や、公式テキストの出版社とは関係ありません。学習には、公式テキストもあわせてお使いください。'),
        h('p', {}, '公式テキストと違う内容を見つけたら、テキストを正解として、「要確認」を付けてください。')),
      moveBox()),
  ];
}
// 記録の引っ越し。書きかけの文字は再描画でも残す
let mv = { out: '', inp: '', msg: '', open: false };
function moveBox() {
  const say = m => { mv.msg = m; render(); };
  return h('details', { id: 'mvd', open: mv.open, ontoggle: e => { if (e.target.isConnected) mv.open = e.target.open; } }, h('summary', {}, '学習記録の保存先と引っ越し'),
    h('p', {}, Store.local() ? '今の記録は、この端末のこのブラウザだけに残っています。ブラウザのデータを消すと、記録も消えます。ときどき、下の方法で控えを取ってください。' : '記録は、あなたのアカウントに保存しています。同じアカウントなら、スマホでもPCでも続きから使えます。ほかの人からは見えません。'),
    h('p', {}, 'ほかの端末へ移すときは、記録をコピーしてメモやメールで送り、移す先のこの欄に貼り付けます。'),
    h('div', { className: 'two' }, h('button', { id: 'mvo', type: 'button', className: 'ghost', onclick: () => { mv.out = Store.dump(); say('下の文字をコピーしてください。'); } }, '記録を書き出す'),
      mv.out ? h('button', { id: 'mvc', type: 'button', className: 'ghost', onclick: () => navigator.clipboard.writeText(mv.out).then(() => say('コピーしました。'), () => { $('#mvt').select(); say('自動でコピーできませんでした。文字を選んでコピーしてください。'); }) }, 'コピーする') : null),
    mv.out ? h('textarea', { id: 'mvt', readOnly: true, rows: 3, value: mv.out, 'aria-label': '書き出した記録', onfocus: e => e.target.select() }) : null,
    h('label', { htmlFor: 'mvi' }, 'ほかの端末の記録を貼り付ける'),
    h('textarea', { id: 'mvi', rows: 3, value: mv.inp, autocomplete: 'off', oninput: e => { mv.inp = e.target.value; } }),
    h('button', { id: 'mvl', type: 'button', className: 'ghost', onclick: () => { const n = Store.load(mv.inp.trim()); if (n > 0) mv.inp = ''; say(n < 0 ? '読み込めませんでした。書き出した文字を、最初から最後まで貼り付けてください。' : n ? `${n}件の記録を読み込みました。` : 'この端末の記録のほうが新しいため、変更はありません。'); } }, '貼り付けた記録を読み込む'),
    h('p', { role: 'status', className: 'note' }, mv.msg));
}
// 「間違っているもの」を選ぶ問題は、読み落とさないように印を付ける(模擬試験では本番に合わせて付けない)
const qText = q => q.ng ? q.q.split(/(間違っている|正しくない|ではないもの|ふさわしくない)/).map((t, i) => i % 2 ? h('mark', {}, t) : t) : q.q;
const ansLabel = q => q.ng && /間違っている|正しくない/.test(q.q) ? '間違っているのは' : q.ng ? '答えは' : '正解';
const missItem = (q, a = null) => h('li', {}, h('p', { className: 'src' }, `${q.id} ${chName(q)}`), h('p', {}, h('b', {}, qText(q))), h('p', {}, ansLabel(q) + ': ' + q.o[0]), h('p', { className: 'note' }, q.ex), (f => f.length ? h('details', { className: 'figd' }, h('summary', {}, '図で確認'), f) : null)([Breads.quiz(q), ...Fig.explain(q, lesOf(q), a)].filter(Boolean)), h('p', {}, askBtn(() => askQ(q, a))));

function startQuiz(ids, from) {
  quiz = { items: ids.map(id => ({ id, ord: shuffle([0, 1, 2, 3]), a: null })), i: 0, from };
  view = 'quiz'; saveQuiz(); render(true);
}
function answer(k) {
  const it = quiz.items[quiz.i]; if (it.a !== null) return;
  it.a = it.ord[k]; Store.add(it.id, 'a', it.a === 0 ? 1 : 0, undefined, it.a || undefined); saveQuiz(); render();
  const e = $('.exp'); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', behavior: 'auto' });
}
function next() { quiz.i++; if (quiz.i >= quiz.items.length) view = 'result'; saveQuiz(); render(true); }
function quit() { const x = LA.find(x => x.id === quiz?.from); const f = quiz?.from; quiz = null; saveQuiz(); x ? go('lesson', x) : go(f === 'note' ? 'note' : 'home'); }

function quizView() {
  const it = quiz.items[quiz.i], q = byId[it.id], open = it.a !== null, r = Store.get(q.id), pl = open && Review.plan(r, q.id), total = quiz.items.length;
  const mark = (id, k, on, label) => h('button', { id, type: 'button', 'aria-pressed': String(!!on), onclick: () => { Store.add(q.id, k, on ? 0 : 1); render(); } }, label);
  return h('div', { className: 'in narrow' },
    h('div', { className: 'qhead' }, h('span', {}, `${quiz.i + 1} / ${total}問　${chName(q)}`), h('button', { id: 'quit', type: 'button', onclick: quit }, 'やめる')),
    h('div', { className: 'prog' }, h('i', { style: `width:${100 * (quiz.i + (open ? 1 : 0)) / total}%` })),
    h('h1', { className: 'q' }, qText(q)),
    h('ol', { className: 'opts' }, it.ord.map((o, k) => {
      const cls = !open ? '' : o === 0 ? 'ok' : o === it.a ? 'ng' : '';
      return h('li', {}, h('button', { id: 'o' + k, type: 'button', className: cls, disabled: open, onclick: () => answer(k) },
        h('span', { className: 'no' }, String(k + 1)), h('span', {}, q.o[o]), h('em', {}, cls === 'ok' ? '正解' : cls === 'ng' ? 'あなたの回答' : '')));
    })),
    open ? h('section', { className: 'exp', tabIndex: -1 },
      h('h2', { className: it.a === 0 ? 'y' : 'n' }, it.a === 0 ? '正解です' : ['不正解です。', h('span', { style: 'white-space:nowrap' }, q.ng ? ansLabel(q) : '正解は'), `「${q.o[0]}」`]),
      h('p', {}, q.ex), Breads.quiz(q), Fig.explain(q, lesOf(q), it.a), h('h3', {}, 'ほかの選択肢'), h('p', {}, q.ot),
      h('p', { className: 'src' }, q.ok ? ['資料: ', q.url ? h('a', { href: q.url, target: '_blank', rel: 'noopener' }, q.src) : q.src] : '一般的な知識による問題です。公式テキストで確認してください。', `　問題番号 ${q.id}`),
      h('div', { className: 'marks' }, it.a === 0 ? mark('mu', 'u', r?.u, '自信がなかった') : null, mark('mf', 'f', r?.f, '要確認')),
      lesOf(q) ? h('p', {}, h('button', { id: 'toles', type: 'button', className: 'link', onclick: () => go('lesson', lesOf(q)) }, `テキストで確認: ${lesOf(q).t}`)) : null,
      h('p', {}, askBtn(() => askQ(q, it.a))),
      it.a !== 0 ? h('p', { className: 'note' }, 'この問題を、間違いノートに入れました。') : null,
      pl ? h('p', { className: 'when' }, '次の復習: ', h('b', {}, Review.label(pl.due, Review.day(Date.now())))) : null,
      h('button', { id: 'next', type: 'button', className: 'cta', onclick: next }, quiz.i + 1 < total ? '次の問題へ' : '結果を見る')) : null);
}
function resultView() {
  const good = quiz.items.filter(x => x.a === 0).length, n = quiz.items.length, miss = quiz.items.filter(x => x.a !== 0);
  return [
    h('section', { className: 'score' }, h('div', { className: 'in' }, h('h1', {}, h('b', {}, String(good)), ` / ${n}問 正解`),
      h('p', { style: 'margin:8px 0 0' }, `正答率 ${Math.round(100 * good / n)}%。本番の合格基準は70%です。`))),
    h('div', { className: 'in narrow' },
      h('div', { className: 'two' },
        miss.length ? h('button', { id: 'again', type: 'button', className: 'cta', onclick: () => startQuiz(shuffle(miss.map(x => x.id)), quiz.from) }, `間違えた${miss.length}問を解き直す`) : null,
        h('button', { id: 'back', type: 'button', className: miss.length ? 'ghost' : 'cta', onclick: quit }, quiz.from === 'note' ? 'ノートに戻る' : quiz.from ? 'テキストに戻る' : '章の選択に戻る')),
      miss.length ? [h('h2', {}, '間違えた問題'), h('ul', { className: 'miss' }, miss.map(x => missItem(byId[x.id], x.a)))] : h('p', {}, '全問正解です。')),
  ];
}
// ── 間違いノート ──
// 一度でも間違えたものが自動で入る。続けて2回正解するか、自分で印を付けると「覚えた」に移る
const missed = r => !!r?.n && r.n > (r.c || 0), got = r => !!r.k || (r.s || 0) >= 2;
const breadPool = () => set.g === 2 ? Breads.all() : Breads.all().filter(b => b.l.some(i => i.startsWith('L3-')));   // 2級は3級の範囲も含む
const brec = b => Store.get('B-' + b.k);
const topW = (r, ok) => Object.entries(r?.w || {}).filter(([k]) => ok(k)).sort((a, b) => b[1] - a[1])[0]?.[0];   // いちばん多く選んだ間違い
const askBtn = (f, t = 'AIに質問する') => h('button', { type: 'button', className: 'akb', onclick: f }, t);
const ltext = x => `節: ${x.t}(公式テキスト${x.grade}級 ${x.p}ページ)\n要点: ${x.pt.join(' / ')}\n${x.body.join('\n')}\n${x.tb.map(r => r.join(' | ')).join('\n')}\n${x.w.map(w => w.join(': ')).join('\n')}`.replaceAll('**', '');
function askQ(q, a = null) {
  const x = lesOf(q), br = [...new Set([q.q, ...q.o].flatMap(Breads.find))];
  Ask.open({ title: q.q, chips: [a ? `「${q.o[a]}」は、どうして違うの?` : 'どうしてこれが正解なの?', '覚え方のコツを教えて', 'もっとくわしく教えて'],
    data: `問題: ${q.q}\n選択肢: ${q.o.join(' / ')}\n${ansLabel(q)}: ${q.o[0]}\n${a ? `わたしが選んだ答え: ${q.o[a]}\n` : ''}解説: ${q.ex}${q.ot}\n${br.map(Breads.text).join('\n')}\n\n${x ? ltext(x) : ''}` });
}
function askL(x) {
  const t = String(getSelection()).trim().replace(/\s+/g, ' ').slice(0, 120);   // 文字を選んでから押すと、その部分について聞ける
  Ask.open({ title: x.t, data: ltext(x), text: t ? `「${t}」について、わかりやすく教えて` : '', chips: ['この節の大事な所を教えて', '覚え方のコツを教えて', '間違えやすい所はどこ?'] });
}
function askB(b, x = null) {
  Ask.open({ title: b.n, data: Breads.text(b) + (x ? '\n\nわたしが間違えて選んだパン\n' + Breads.text(x) : '') + '\n\n' + b.l.map(i => LA.find(l => l.id === i)).filter(Boolean).slice(0, 2).map(ltext).join('\n\n'),
    chips: [x ? `${x.n}との違いを教えて` : `${b.n}はどんなパン?`, '名前の由来と覚え方を教えて', '似ているパンとの見分け方は?'] });
}
function noteView() {
  const bs = breadPool().filter(b => missed(brec(b))), qs = Q.filter(q => missed(Store.get(q.id)));
  const qk = nt.kind === 'q', rec = x => qk ? Store.get(x.id) : brec(x), base = (qk ? qs : bs).filter(x => got(rec(x)) === nt.got), chs = [...new Set(base.map(x => x.ch))].sort();
  if (qk && nt.ch && !chs.includes(nt.ch)) nt.ch = 0;
  const list = base.filter(x => !qk || !nt.ch || x.ch === nt.ch).sort((a, b) => (rec(b).n - rec(b).c) - (rec(a).n - rec(a).c) || (rec(b).t || 0) - (rec(a).t || 0));
  const N = g => (qk ? qs : bs).filter(x => got(rec(x)) === g).length;
  const put = (o, id) => h('button', { id, type: 'button', 'aria-pressed': String(Object.entries(o).every(([k, v]) => nt[k] === v)), onclick: () => { Object.assign(nt, { show: {}, n: 20 }, o); render(); } });
  const seg = (rows) => h('div', { className: 'seg' }, rows.map(([id, o, t]) => { const b = put(o, id); b.append(t); return b; }));
  return [
    h('section', { className: 'top' }, h('div', { className: 'in' }, h('h1', {}, '間違いノート'),
      h('p', { className: 'lead' }, h('span', {}, 'クイズや模擬試験で間違えたものが、自動で入ります。'), h('span', {}, '続けて2回正解すると、「覚えた」に移ります。')),
      seg([['nk-q', { kind: 'q' }, `問題 ${qs.length}`], ['nk-b', { kind: 'b' }, `パンの種類 ${bs.length}`]]))),
    h('div', { className: 'in narrow nt' },
      seg([['ng-0', { got: false }, `これから覚える ${N(false)}`], ['ng-1', { got: true }, `覚えた ${N(true)}`]]),
      qk && chs.length > 1 ? h('label', { className: 'ntc' }, '章 ', h('select', { id: 'nch', onchange: e => { nt.ch = +e.target.value; nt.n = 20; render(); } }, h('option', { value: 0, selected: !nt.ch }, 'すべての章'), chs.map(c => h('option', { value: c, selected: nt.ch === c }, `${c}章 ${CH[c - 1]}`)))) : null,
      list.length ? h('div', { className: 'two' }, h('button', { id: 'ntq', type: 'button', className: 'cta', onclick: () => qk ? startQuiz(shuffle(list.map(q => q.id)).slice(0, 20), 'note') : startBread(list, true) }, `${Math.min(20, list.length)}問を解き直す`),
        h('button', { id: 'nth', type: 'button', className: 'ghost', 'aria-pressed': String(nt.hide), onclick: () => { nt.hide = !nt.hide; nt.show = {}; render(); } }, nt.hide ? '答えをすべて出す' : '答えを隠して覚える')) : null,
      list.length ? h('ul', { className: 'miss' }, list.slice(0, nt.n).map(x => qk ? noteQ(x, rec(x)) : noteB(x, rec(x))))
        : h('p', { className: 'ntn' }, nt.got ? 'まだありません。解き直して、続けて2回正解すると、ここに移ります。' : N(true) ? '間違えたものは、すべて覚えました。' : qk ? `${set.g}級で間違えた問題は、まだありません。` : 'パンの種類クイズで間違えたパンは、まだありません。'),
      list.length > nt.n ? h('button', { id: 'ntm', type: 'button', className: 'ghost', style: 'width:100%;margin-bottom:40px', onclick: () => { nt.n += 20; render(); } }, `さらに表示する(残り${list.length - nt.n}件)`) : null,
      !qk && !list.length && !nt.got ? h('p', {}, h('button', { id: 'ntb', type: 'button', className: 'cta', onclick: () => go('bqh') }, 'パンの種類クイズに挑戦')) : null),
  ];
}
const cover = (id, body) => nt.hide && !nt.show[id] ? h('button', { id: 'sh-' + id, type: 'button', className: 'ghost shw', onclick: () => { nt.show[id] = 1; render(); } }, '答えを見る') : body;
const gotBtn = (id, r) => h('button', { id: 'gt-' + id, type: 'button', 'aria-pressed': String(got(r)), disabled: !r.k && got(r), onclick: () => { Store.add(id, 'k', r.k ? 0 : 1); render(); } }, got(r) ? '✓ 覚えた' : '覚えた印を付ける');
function noteQ(q, r) {
  const w = +topW(r, k => /^[1-3]$/.test(k)) || null, has = Breads.find(q.o[0]), bad = w ? Breads.find(q.o[w]).filter(b => !has.includes(b)) : [], x = lesOf(q), neg = /間違っている|正しくない/.test(q.q);
  const bl = [...new Set([...has, ...(has.length ? [] : Breads.find(q.q))])].slice(0, 2), fig = Fig.explain(q, x, w);
  return h('li', {}, h('p', { className: 'src' }, `${CH[q.ch - 1]}　${r.n - r.c}回間違えた`), h('p', { className: 'ntq' }, qText(q)), cover(q.id, [
    h('p', { className: 'nta' }, h('span', {}, ansLabel(q)), h('b', {}, q.o[0])),
    w ? h('p', { className: 'ntw' }, h('span', {}, 'あなたが選んだ答え'), q.o[w]) : null,
    h('p', {}, q.ex), h('p', {}, q.ot),
    bl.map(b => Breads.learn(b, neg ? '' : has.includes(b) ? '正解のパン' : '', neg ? '' : 'hit')), bad.slice(0, 1).map(b => Breads.learn(b, neg ? '' : 'あなたが選んだパン', neg ? '' : 'mis')),
    fig.length ? h('details', { className: 'figd' }, h('summary', {}, '図で確認'), fig) : null,
    h('div', { className: 'marks' }, gotBtn(q.id, r), x ? h('button', { type: 'button', onclick: () => go('lesson', x) }, 'テキストで確認') : null, askBtn(() => askQ(q, w)))]));
}
function noteB(b, r) {
  const w = Breads.get(topW(r, k => Breads.get(k)));
  const hint = nt.hide && !nt.show['B-' + b.k];
  return h('li', {}, h('p', { className: 'src' }, `${r.n - r.c}回間違えた`), hint ? h('div', { className: 'bl' }, h('div', { className: 'blp' }, h('img', { src: Breads.src(b), alt: 'パンの絵', width: 480, height: 360 })), h('p', {}, 'このパンの名前と国、特徴を思い出しましょう。')) : null,
    cover('B-' + b.k, [Breads.learn(b), w ? h('p', { className: 'src', style: 'margin-top:10px' }, '間違えて選んだパン') : null, w ? Breads.learn(w, '', 'mis') : null, h('div', { className: 'marks' }, gotBtn('B-' + b.k, r), askBtn(() => askB(b, w)))]));
}
// ── 読み物 ──
const ST = { new: '新着', un: '未読', read: '既読' };
const srec = n => Store.get(Stories.id(n)), sst = n => Stories.state(n, srec(n));
const newsAll = () => Array.from({ length: Stories.count() }, (_, i) => Stories.count() - 1 - i);
const newsN = t => newsAll().filter(n => sst(n) === t).length;
function openStory(n) { sn = n; if (!srec(n)?.r) Store.add(Stories.id(n), 'r', 1); go('story'); }
const laterBtn = (n, id) => { const on = !!srec(n)?.l; return h('button', { id, type: 'button', className: 'ltr', 'aria-pressed': String(on), onclick: () => { Store.add(Stories.id(n), 'l', on ? 0 : 1); render(); } }, on ? '✓ あとで読む' : 'あとで読む'); };
const thumb = x => x.sc?.k === '+' || x.sc?.k === '/' ? h('span', { className: 'tsc' }, Scene.draw({ k: '+', r: [x.sc.r[0]].map(([, k]) => ['', k, null]) }).querySelector('.scv')) : x.br.length ? h('img', { src: `img/${x.br[0]}.webp`, alt: '', width: 480, height: 360, loading: 'lazy' }) : h('span', { className: 'nph' }, Icon('loaf'));
const sTag = n => h('em', { className: 'stg ' + sst(n) }, ST[sst(n)]);
const newsItem = (n, later = true) => { const x = Stories.get(n); return h('li', {}, h('button', { id: 'st' + n, type: 'button', className: 'nwi', onclick: () => openStory(n) }, thumb(x), h('span', {}, h('small', {}, sTag(n), ` ${Stories.when(n)}　${x.k}${x.again ? '　おさらい' : ''}`), h('b', {}, x.t))), later ? laterBtn(n, 'lt' + n) : null); };
function newsBox() {
  const d = Stories.today(), c = Stories.count(); if (!d.length) return Stories.count() ? h('section', { className: 'in nwb' }, h('button', { id: 'nwa', type: 'button', className: 'link', onclick: () => go('news') }, 'パンの読み物の一覧')) : null;
  return h('section', { className: 'in nwb', 'aria-labelledby': 'nwh' }, h('h2', { id: 'nwh' }, Icon('melon'), '今日の読み物'),
    h('ul', { className: 'nws' }, d.map(n => n < c ? newsItem(n, false) : h('li', { className: 'nwx' }, `${[9, 12, 18][n % 3]}時に届きます`))),
    h('button', { id: 'nwa', type: 'button', className: 'link', onclick: () => go('news') }, `一覧を見る(新着${newsN('new')}、未読${newsN('un')}、あとで読む${newsAll().filter(n => srec(n)?.l).length})`));
}
function newsView() {
  const all = newsAll().filter(n => !nw.kind || Stories.get(n).k === nw.kind), is = { new: n => sst(n) === 'new', un: n => sst(n) === 'un', later: n => !!srec(n)?.l, read: n => sst(n) === 'read', all: () => true };
  const tab = nw.tab || (all.some(is.new) ? 'new' : all.some(is.un) ? 'un' : 'all'), list = all.filter(is[tab]), left = Stories.total() - Stories.count();
  const seg = (k, rows, cur) => h('div', { className: 'seg' }, rows.map(([v, t]) => h('button', { id: `nw-${k}-${v}`, type: 'button', 'aria-pressed': String(cur === v), onclick: () => { nw[k] = v; if (k === 'kind') nw.tab = ''; render(); } }, t)));
  return [
    h('section', { className: 'top' }, h('div', { className: 'in' }, h('h1', {}, 'パンの読み物'), h('p', { className: 'lead' }, h('span', {}, '毎日9時、12時、18時に1本ずつ届きます。'), h('span', {}, '届いて24時間は「新着」、その後は「未読」です。')),
      seg('kind', [['', 'すべて'], ['パン', 'パン'], ['国', '国'], ['飲み物', '飲み物'], ['マナー', 'マナー'], ['歴史', '歴史'], ['文化', '文化']], nw.kind))),
    h('div', { className: 'in narrow nt' }, seg('tab', [['new', '新着'], ['un', '未読'], ['later', 'あとで読む'], ['read', '既読'], ['all', 'すべて']].map(([v, t]) => [v, `${t} ${all.filter(is[v]).length}`]), tab),
      list.length ? h('ul', { className: 'nwf' }, list.slice(0, 60).map(n => newsItem(n))) : h('p', { className: 'ntn' }, { new: '新着はありません。次の時刻に届きます。', un: '未読はありません。', later: 'あとで読みたいものに印を付けると、ここに並びます。', read: '読んだものが、ここに並びます。', all: 'まだ届いていません。' }[tab]),
      h('p', { className: 'note' }, left ? `試験の前日まで、あと${left}本届きます。` : '配信は終わりました。いつでも読み直せます。')),
  ];
}
function storyView() {
  const n = sn, x = Stories.get(n), br = x.br.map(Breads.get).filter(Boolean), ls = x.l.map(i => LA.find(l => l.id === i)).filter(Boolean), all = newsAll(), next = all.filter(i => sst(i) !== 'read').at(-1);
  const mapBox = h('div', { className: 'mpb' });
  if (x.m) Stories.load(() => window.loadData ? loadData('map.json') : fetch('map.json').then(r => r.json())).then(() => mapBox.replaceChildren(Stories.draw(x.m))).catch(() => mapBox.remove());
  const askS = web => Ask.open({ title: x.t, web, chips: web ? [`「${x.t}」について、最近の話題を調べて`, 'おすすめの組み合わせや、新しい流行を調べて', '海外ではどう楽しまれている?'] : ['もう少しくわしく教えて', '覚え方のコツを教えて', '試験ではどう問われる?'], data: `${x.t}\n${x.b.join('\n')}\n${x.w ? `ネットの話: ${x.w}\n` : ''}覚える点: ${x.pt}\n${br.map(Breads.text).join('\n')}\n\n${ls.map(ltext).join('\n\n')}` });
  const quiz = () => { const o = breadPool(), pool = [...new Set([...o, ...br])], items = [...BreadQuiz.make(br, pool, { t: 'pic', dir: 'n' }), ...BreadQuiz.make(br, pool, {})]; if (!items.length) return; bq = { items, i: 0, from: 'story' }; view = 'bq'; saveBq(); render(true); };
  return h('article', { className: 'in narrow les sty' },
    h('div', { className: 'qhead' }, h('span', {}, `${Stories.when(n)}　${x.k}${x.again ? '　おさらい' : ''}`), h('button', { id: 'stb', type: 'button', onclick: () => go('news') }, '一覧に戻る')),
    h('h1', {}, x.t),
    x.sc ? Scene.draw({ ...x.sc, r: x.sc.r?.map(([t, k, b, m]) => [t, k, b ? `img/${b}.webp` : null, m]) }) : br.length ? h('div', { className: 'sth n' + Math.min(4, br.length) }, br.slice(0, 4).map(b => h('figure', {}, h('img', { src: Breads.src(b), alt: b.n + 'のイラスト', width: 480, height: 360 }), h('figcaption', {}, b.n)))) : null,
    h('p', {}, x.b[0]), x.m ? mapBox : null, ...x.b.slice(1).map(p => h('p', {}, p)), x.f ? Fig.mini(x.f) : null,
    x.w ? h('section', { className: 'web' }, h('h2', {}, 'ネットで広げる'), h('p', {}, x.w), h('p', { className: 'note' }, x.u.length ? ['2027年1月1日に調べました。試験の範囲の外の話も含みます。参考: ', ...x.u.flatMap(([t, u], i) => [i ? '、' : '', h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t)])] : '2級のテキストの内容と、組み合わせの考え方をもとにしています。'),
      h('button', { id: 'stw', type: 'button', className: 'akb', onclick: () => askS(true) }, '最新の情報をAIで調べる')) : h('p', {}, h('button', { id: 'stw', type: 'button', className: 'akb', onclick: () => askS(true) }, '最新の情報をAIで調べる')),
    h('section', { className: 'pts' }, h('h2', {}, Icon('loaf'), 'ここだけ覚える'), h('p', { style: 'margin:0;font-weight:700' }, x.pt)),
    br.length ? [h('h2', {}, Icon('croissant'), 'パンのカード'), ...br.map(b => Breads.learn(b)), h('p', { className: 'note' }, '絵を押すと、大きな絵と、本物の写真を探すリンクが出ます。'),
      h('button', { id: 'stq', type: 'button', className: 'cta', onclick: quiz }, `クイズで確かめる(${br.length * 2}問)`)] : null,
    h('div', { className: 'marks' }, laterBtn(n, 'stl'), h('button', { id: 'stu', type: 'button', onclick: () => { Store.add(x.id, 'r', 0); go('news'); } }, '未読に戻す'), askBtn(() => askS(false))),
    ls.map(l => h('p', {}, h('button', { type: 'button', className: 'link', onclick: () => go('lesson', l) }, `テキストで確認: ${l.grade}級 ${l.t}`))),
    next !== undefined && next !== n ? h('button', { id: 'stn', type: 'button', className: 'ghost stn', onclick: () => openStory(next) }, `次の未読: ${Stories.get(next).t}`) : null);
}
// ── パンの種類クイズ ──
const saveBq = () => { try { bq ? localStorage.setItem('pancier-bq', JSON.stringify(bq)) : localStorage.removeItem('pancier-bq'); } catch {} };
const BS = { all: ['すべて', () => true], new: ['まだ解いていない', b => !brec(b)?.n], miss: ['間違えた', b => { const r = brec(b); return missed(r) && !got(r); }] };
const breadList = (s = set.bs) => breadPool().filter(BS[s][1]).filter(b => !set.bt || BreadQuiz.val(b, set.bt));
function breadEntry() {
  const p = breadPool(), ok = p.filter(b => brec(b)?.last).length;
  return h('div', { className: 'in zkin' }, h('button', { id: 'bqe', type: 'button', className: 'zkb', onclick: () => go('bqh') },
    h('span', { className: 'zkp' }, ['epi', 'tigerbrot', 'pretzel', 'zopf'].map(k => h('img', { src: `img/${k}.webp`, alt: '', width: 480, height: 360 }))),
    h('span', {}, h('b', {}, 'パンの種類クイズ'), h('small', {}, `絵・国・特徴・名前の意味で覚える。正解 ${ok} / ${p.length}種類`))));
}
function startBread(list, again) {
  const items = BreadQuiz.make(list, breadPool(), { t: again ? '' : set.bt, dir: again ? '' : set.bd, n: again ? 20 : set.bn });
  if (!items.length) return; bq = { items, i: 0, from: again ? 'note' : '' }; view = 'bq'; saveBq(); render(true);
}
function breadHome() {
  const pick = o => () => { Object.assign(set, o); saveSet(); render(); }, n = breadList().length, take = set.bn ? Math.min(set.bn, n) : n;
  const seg = (name, rows) => h('fieldset', {}, h('legend', {}, name), h('div', { className: 'seg' }, rows.map(([id, k, v, t]) => h('button', { id, type: 'button', 'aria-pressed': String(set[k] === v), onclick: pick({ [k]: v }) }, t))));
  return [
    h('section', { className: 'top' }, h('div', { className: 'in' }, h('h1', {}, 'パンの種類クイズ'), h('p', { className: 'lead' }, h('span', {}, `図鑑のパン${breadPool().length}種類から出します。`), h('span', {}, '間違えたパンは、ノートに入ります。')))),
    h('section', { className: 'in set' },
      seg('手がかり', [['bt-', 'bt', '', 'おまかせ'], ...Object.entries(BreadQuiz.T).map(([k, t]) => ['bt-' + k, 'bt', k, t])]),
      seg('答え方', [['bd-n', 'bd', 'n', '名前を当てる'], ['bd-r', 'bd', 'r', '名前から当てる'], ['bd-', 'bd', '', '両方']]),
      seg('出すパン', Object.entries(BS).map(([k, [t]]) => ['bs-' + k, 'bs', k, `${t} ${breadList(k).length}`])),
      seg('問題数', COUNTS.map(c => ['bn-' + c, 'bn', c, c ? c + '問' : '全部'])),
      h('div', { className: 'go' }, h('button', { id: 'bgo', type: 'button', className: 'cta', disabled: !n, onclick: () => startBread(breadList()) }, n ? `${take}問を始める` : 'この条件のパンはありません'))),
    h('p', { className: 'in' }, h('button', { id: 'bzk', type: 'button', className: 'link', onclick: () => go('zukan') }, 'パン図鑑を見る')),
  ];
}
function breadAnswer(k) {
  const it = bq.items[bq.i]; if (it.a !== null) return;
  it.a = k; Store.add('B-' + it.k, 'a', k === it.k ? 1 : 0, undefined, k === it.k ? undefined : k); saveBq(); render();
  const e = $('.exp'); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', behavior: 'auto' });
}
function breadNext() { bq.i++; if (bq.i >= bq.items.length) view = 'bres'; saveBq(); render(true); }
function breadQuit() { const f = bq?.from; bq = null; saveBq(); go(f === 'story' && sn < 0 ? 'news' : f || 'bqh'); }
function breadView() {
  const it = bq.items[bq.i], b = Breads.get(it.k), open = it.a !== null, good = it.a === it.k, w = open && !good ? Breads.get(it.a) : null, pic = it.t === 'pic';
  return h('div', { className: 'in narrow' },
    h('div', { className: 'qhead' }, h('span', {}, `${bq.i + 1} / ${bq.items.length}問　手がかり: ${BreadQuiz.T[it.t]}`), h('button', { id: 'bquit', type: 'button', onclick: breadQuit }, 'やめる')),
    h('div', { className: 'prog' }, h('i', { style: `width:${100 * (bq.i + (open ? 1 : 0)) / bq.items.length}%` })),
    h('h1', { className: 'q' }, BreadQuiz.ask(b, it)),
    pic && !it.r ? h('img', { className: 'bqp', src: Breads.src(b), alt: 'パンの絵', width: 480, height: 360 }) : null,
    h('ol', { className: 'opts' + (pic && it.r ? ' pics' : '') }, it.o.map((k, i) => { const x = Breads.get(k), cls = !open ? '' : k === it.k ? 'ok' : k === it.a ? 'ng' : '';
      return h('li', {}, h('button', { id: 'b' + i, type: 'button', className: cls, disabled: open, onclick: () => breadAnswer(k) },
        h('span', { className: 'no' }, String(i + 1)), pic && it.r ? h('span', {}, h('img', { src: Breads.src(x), alt: `${i + 1}番の絵`, width: 480, height: 360 }), open ? x.n : null) : h('span', {}, BreadQuiz.opt(x, it)), h('em', {}, cls === 'ok' ? '正解' : cls === 'ng' ? 'あなたの回答' : '')));
    })),
    open ? h('section', { className: 'exp', tabIndex: -1 }, h('h2', { className: good ? 'y' : 'n' }, good ? '正解です' : it.r && it.t !== 'c' ? `不正解です。${b.n}は、次のとおりです` : `不正解です。正解は「${BreadQuiz.opt(b, it)}」`),
      Breads.learn(b, w ? '正解のパン' : '', 'hit'), w ? Breads.learn(w, 'あなたが選んだパン', 'mis') : null,
      b.l.map(i => LA.find(l => l.id === i)).filter(l => l && (l.grade === set.g || b.l.length === 1)).slice(0, 1).map(l => h('p', {}, h('button', { type: 'button', className: 'link', onclick: () => go('lesson', l) }, `テキストで確認: ${l.t}`))),
      h('p', {}, askBtn(() => askB(b, w))), w ? h('p', { className: 'note' }, 'このパンを、間違いノートに入れました。') : null,
      h('button', { id: 'bnext', type: 'button', className: 'cta', onclick: breadNext }, bq.i + 1 < bq.items.length ? '次の問題へ' : '結果を見る')) : null);
}
function breadResult() {
  const n = bq.items.length, miss = bq.items.filter(i => i.a !== i.k), bs = miss.map(i => Breads.get(i.k));
  return [
    h('section', { className: 'score' }, h('div', { className: 'in' }, h('h1', {}, h('b', {}, String(n - miss.length)), ` / ${n}問 正解`))),
    h('div', { className: 'in narrow' }, h('div', { className: 'two' },
      miss.length ? h('button', { id: 'bagain', type: 'button', className: 'cta', onclick: () => { const f = bq.from; startBread(bs, true); bq.from = f; saveBq(); } }, `間違えた${miss.length}種類を解き直す`) : null,
      h('button', { id: 'bback', type: 'button', className: miss.length ? 'ghost' : 'cta', onclick: breadQuit }, bq.from === 'story' ? '読み物に戻る' : bq.from ? 'ノートに戻る' : 'パンの種類クイズに戻る')),
      miss.length ? [h('h2', {}, '間違えたパン'), h('ul', { className: 'miss' }, miss.map(i => h('li', {}, Breads.learn(Breads.get(i.k)))))] : h('p', {}, '全問正解です。')),
  ];
}
// ── 模擬試験と分析 ──
const saveExam = () => { try { exam ? localStorage.setItem('pancier-exam', JSON.stringify(exam)) : localStorage.removeItem('pancier-exam'); } catch {} };
const dist = () => ({ ...Stats.DIST[set.g], ...Store.get('C-' + set.g)?.dist });
// 模擬試験の範囲。2級には3級の範囲を「8章」として混ぜる
const exPool = (g = set.g) => QA.filter(q => q.grade === g || g === 2).map(q => ({ id: q.id, ch: q.grade === g ? q.ch : 8, sec: q.sec, ng: q.ng }));
const exCh = c => c === 8 ? '3級の範囲' : CH[c - 1], exNo = c => c === 8 ? '3級の範囲' : `${c}章 ${CH[c - 1]}`;
const chCount = c => exPool().filter(q => q.ch === c).length;
const mine = r => (r.g || 3) === set.g, byT = (a, b) => a.t - b.t;
const exams = () => Store.list('E-').filter(mine).sort(byT), pasts = () => Store.list('P-').filter(mine).sort(byT);
const md = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
const pct = x => Math.round(100 * x);
const left = () => Math.max(0, Math.ceil((exam.end - Date.now()) / 1000));
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// 過去問型の模試。k は A か B、なければおまかせ
const MOCK = { A: '第31回型', B: '第32回型' }, mockName = r => MOCK[r.k2] ? `模試 ${MOCK[r.k2]}` : '模擬試験';
function startExam(k) {
  const g3 = set.g === 3, ids = MK[set.g]?.[k] || Stats.pick(exPool(), Store.get, dist(), Math.random, g3 ? 0.2 : 0, g3);
  const now = Date.now();
  exam = { id: 'E-' + now, g: set.g, start: now, end: now + Stats.EXAM.min * 6e4, i: 0, k2: MK[set.g]?.[k] ? k : '', items: ids.map(id => ({ id, ord: shuffle([0, 1, 2, 3]), a: null, m: 0 })) };
  ask = ''; view = 'exam'; saveExam(); render(true);
}
function finishExam() {
  const g = exam.g || 3, r = { ...Stats.grade(exam, Object.fromEntries(exPool(g).map(q => [q.id, q])), Date.now()), g, k2: exam.k2 || '' };
  if (set.g !== g) useGrade(g);
  Store.add(exam.id, 'e', r, exam.id);
  for (const it of exam.items) if (it.a !== null) Store.add(it.id, 'a', it.a === 0 ? 1 : 0, exam.id + it.id, it.a || undefined);  // 復習にも反映する
  res = exam.id; exam = null; ask = ''; saveExam(); go('eres');
}
setInterval(() => {
  if (!exam) return;
  if (!left()) return finishExam();
  const e = $('#clock'); if (e) { e.textContent = clock(left()); e.className = left() <= 300 ? 'late' : ''; }
}, 1000);
function move(i) { exam.i = i; ask = ''; saveExam(); render(true); }
function examView() {
  const it = exam.items[exam.i], q = byId[it.id], n = exam.items.length, done = exam.items.filter(x => x.a !== null).length, marked = exam.items.filter(x => x.m).length;
  const act = f => () => { f(); saveExam(); render(); };
  return [
    h('div', { className: 'exbar' }, h('div', { className: 'in narrow' }, h('span', {}, '残り ', h('b', { id: 'clock', className: left() <= 300 ? 'late' : '' }, clock(left()))),
      h('span', {}, `回答 ${done} / ${n}`), h('button', { id: 'exend', type: 'button', onclick: () => { ask = 'end'; render(true); } }, '提出する'))),
    h('div', { className: 'in narrow' },
      ask ? h('section', { className: 'pts', role: 'alertdialog', 'aria-labelledby': 'askh' },
        h('h2', { id: 'askh' }, ask === 'end' ? '提出して採点しますか' : '試験をやめますか'),
        h('p', {}, ask === 'end' ? (done < n ? `まだ${n - done}問が未回答です。未回答は不正解になります。` : 'すべて回答済みです。') + (marked ? `見直しの印が${marked}問に付いています。` : '') : 'ここまでの回答は消えます。学習記録にも残りません。'),
        h('div', { className: 'two' },
          ask === 'end' ? h('button', { id: 'yes', type: 'button', className: 'cta', onclick: finishExam }, '提出して採点する')
            : h('button', { id: 'yes', type: 'button', className: 'cta', onclick: () => { exam = null; ask = ''; saveExam(); go('stat'); } }, 'やめて記録を消す'),
          h('button', { id: 'no', type: 'button', className: 'ghost', onclick: () => { ask = ''; render(true); } }, '試験に戻る')),
        ask === 'end' ? h('button', { id: 'giveup', type: 'button', className: 'link', onclick: () => { ask = 'quit'; render(true); } }, '採点せずに試験をやめる') : null) : null,
      h('h1', { className: 'q' }, h('small', {}, `問${exam.i + 1}`), q.q),
      h('ol', { className: 'opts' }, it.ord.map((o, k) => h('li', {}, h('button', { id: 'e' + k, type: 'button', className: it.a === o ? 'sel' : '', 'aria-pressed': String(it.a === o), onclick: act(() => { it.a = it.a === o ? null : o; }) },
        h('span', { className: 'no' }, String(k + 1)), h('span', {}, q.o[o]), h('em', {}, it.a === o ? '選択中' : ''))))),
      h('div', { className: 'marks' }, h('button', { id: 'exm', type: 'button', 'aria-pressed': String(!!it.m), onclick: act(() => { it.m = it.m ? 0 : 1; }) }, 'あとで見直す')),
      h('div', { className: 'two' },
        h('button', { id: 'exn', type: 'button', className: 'cta', onclick: () => exam.i < n - 1 ? move(exam.i + 1) : (ask = 'end', render(true)) }, exam.i < n - 1 ? '次の問題' : '提出に進む'),
        h('button', { id: 'exp', type: 'button', className: 'ghost', disabled: !exam.i, onclick: () => move(exam.i - 1) }, '前の問題')),
      h('details', {}, h('summary', {}, '問題の一覧'), h('p', { className: 'note' }, '色つきは回答済み、★は「あとで見直す」です。'),
        h('div', { className: 'grid' }, exam.items.map((x, i) => h('button', { id: 'g' + i, type: 'button', className: x.a !== null ? 'on' : '', 'aria-current': i === exam.i ? 'true' : 'false',
          'aria-label': `問${i + 1} ${x.a !== null ? '回答済み' : '未回答'}${x.m ? ' 見直し' : ''}`, onclick: () => move(i) }, `${x.m ? '★' : ''}${i + 1}`))))),
  ];
}
const chRows = (rows) => rows.map(([c, ok, n]) => h('div', { className: 'row' }, h('span', {}, Icon('croissant'), exCh(c)), h('div', { className: 'bar' }, h('i', { style: `width:${n ? 100 * ok / n : 0}%` })), h('span', {}, `${ok} / ${n}問`)));
function examResult() {
  const r = Store.get(res), miss = r.x.filter(e => byId[e.i]), ng = miss.filter(e => e.a !== null), pass = r.ok >= Stats.EXAM.pass * r.n / 100;
  return [
    h('section', { className: 'score' }, h('div', { className: 'in' }, h('h1', {}, h('b', {}, String(r.ok)), ` / ${r.n}点`),
      h('p', { style: 'margin:8px 0 0' }, `${pass ? '合格基準の70点を超えました' : `合格基準の70点まで、あと${Math.ceil(Stats.EXAM.pass * r.n / 100) - r.ok}点です`}。${MOCK[r.k2] ? mockName(r) + '、' : ''}${md(r.t)}実施、所要時間${Math.ceil(r.ms / 6e4)}分。`.replace('超えました', r.ok === 70 ? '満たしました' : '超えました')))),
    h('div', { className: 'in narrow' },
      h('div', { className: 'two' }, miss.length ? h('button', { id: 'exre', type: 'button', className: 'cta', onclick: () => startQuiz(shuffle(miss.map(e => e.i))) }, `間違えた${miss.length}問を解き直す`) : null,
        h('button', { id: 'exst', type: 'button', className: 'ghost', onclick: () => go('stat') }, '分析を見る')),
      h('h2', {}, '章ごとの得点'), chRows(Object.entries(r.ch).map(([c, [ok, n]]) => [+c, ok, n])),
      h('p', { className: 'note' }, `間違えた${ng.length}問は「今日の復習」に入りました。${miss.length > ng.length ? `未回答の${miss.length - ng.length}問は、復習には入りません。` : ''}`),
      miss.length ? [h('h2', { style: 'margin-top:26px' }, '間違えた問題'), h('ul', { className: 'miss' }, miss.map(e => { const q = byId[e.i], li = missItem(q, e.a);
        li.children[2].after(h('p', {}, 'あなたの回答: ' + (e.a === null ? '未回答' : q.o[e.a])));
        if (lesOf(q)) li.append(h('button', { type: 'button', className: 'link', onclick: () => go('lesson', lesOf(q)) }, `テキストで確認: ${lesOf(q).t}`)); return li; }))] : null),
  ];
}
function statView() {
  const D = dist(), sum = Object.values(D).reduce((a, b) => a + b, 0), e = Stats.estimate(exPool(), Store.get, pasts(), D), ex = exams(), ps = pasts();
  const weak = [...e.ch].filter(c => c.n && chCount(c.ch)).sort((a, b) => b.loss - a.loss);
  const cs = Object.keys(D).map(Number), lack = cs.filter(c => D[c] > chCount(c));
  const secs = c => (c === 8 ? LA.filter(x => x.grade === 3) : L.filter(x => x.ch === c)).map(x => { const a = inLes(x).map(q => Store.get(q.id)).filter(r => r?.n); return { x, n: a.length, bad: a.filter(r => !r.last || !r.first).length }; })
    .filter(s => s.bad).sort((a, b) => b.bad / b.n - a.bad / a.n || b.bad - a.bad).slice(0, 2);
  const setD = (c, v) => { Store.add('C-' + set.g, 'e', { k: 'conf', dist: { ...dist(), [c]: v } }); render(); };
  const hist = [...ex.map(r => ({ t: r.t, s: r.ok / r.n, l: `${r.ok}点`, id: r.id, nm: mockName(r) })), ...ps.map(r => { const a = Object.values(r.ch).reduce((x, [o, n]) => [x[0] + o, x[1] + n], [0, 0]); return { t: r.t, s: a[0] / a[1], l: `${a[0]} / ${a[1]}`, past: r.id }; })].sort((a, b) => a.t - b.t);
  const running = exam && left();
  return [
    h('section', { className: 'top' }, h('div', { className: 'in' }, h('h1', {}, `${set.g}級の模擬試験`),
      h('p', { className: 'lead' }, h('span', {}, '本番と同じ100問・70分です。試験中は解説が出ません。'), h('span', {}, '途中で閉じても時間は進み、時間切れで自動採点します。'), set.g === 3 ? h('span', {}, '第31回型と第32回型は、公式過去問と同じ範囲と順番で出します。問題文はこのアプリのものです。') : null),
      !running && MK[set.g] ? h('div', { className: 'mocks' }, Object.keys(MK[set.g]).map(k => { const a = ex.filter(r => r.k2 === k).map(r => r.ok);
        return h('button', { id: 'mk' + k, type: 'button', onclick: () => startExam(k) }, h('b', {}, `模試 ${MOCK[k]}`), h('span', {}, a.length ? `${a.length}回受験、最高${Math.max(...a)}点` : 'まだ受けていません')); }),
        h('button', { id: 'exgo', type: 'button', disabled: sum !== 100, onclick: () => startExam() }, h('b', {}, 'おまかせ'), h('span', {}, sum === 100 ? '毎回ちがう100問' : '出題数の合計を100問にしてください'))) :
      h('button', { id: 'exgo', type: 'button', className: 'cta', disabled: !running && (sum !== 100 || lack.length > 0), onclick: () => running ? go('exam') : startExam() }, running ? '試験の続きに戻る' : lack.length ? '問題を準備中です' : sum === 100 ? '模擬試験を始める' : '出題数の合計を100問にしてください'),
      lack.length && !running ? h('p', { className: 'lead', style: 'margin:12px 0 0' }, `${lack.map(exNo).join('、')}の問題がまだ足りません。追加すると受けられます。`) : null)),
    h('div', { className: 'in stat' },
      h('section', {}, h('h2', {}, '合格率の目安'),
        e.enough && !lack.length ? [h('p', { className: 'big' }, h('b', {}, `約${pct(e.p)}%`)), h('p', {}, `${e.hi - e.lo >= 0.05 ? `${pct(e.lo)}〜${pct(e.hi)}%の幅があります。` : ''}予想される得点は${Math.round(e.mu)}点前後で、合格基準は70点です。`)]
          : [h('p', { className: 'big' }, h('b', {}, 'データ不足')), h('p', {}, lack.length ? 'すべての章の問題がそろうと表示します。' : [e.need ? `あと${e.need}問` : '', e.few.length ? `${e.few.map(c => c === 8 ? '3級の範囲' : c + '章').join('・')}は3問以上` : ''].filter(Boolean).join('、') + '解くと表示します。模擬試験を1回受けると、まとめて集まります。')],
        h('p', { className: 'note' }, `このアプリの問題をもとにした目安です。初めて解いたときの正誤と、最近の結果を重く見ています。${e.official ? `公式の${e.official}問の得点で補正しました。` : '公式の過去問などの得点を入れると、幅が狭まります。'}`)),
      h('section', {}, h('h2', {}, '得点の推移'),
        hist.length ? h('div', { className: 'hist' }, hist.map(r => h(r.id ? 'button' : 'div', r.id ? { type: 'button', id: r.id, className: 'row', onclick: () => { res = r.id; go('eres'); } } : { className: 'row' },
          h('span', {}, `${md(r.t)} ${r.id ? r.nm : '公式'}`), h('div', { className: 'bar pass' }, h('i', { style: `width:${100 * r.s}%` })), h('span', {}, r.l)))) : h('p', { className: 'note' }, '模擬試験を受けると、ここに得点が並びます。'),
        hist.length ? h('p', { className: 'note' }, `縦の線が合格基準の70%です。${ex.length ? '模擬試験は、押すと結果を見直せます。' : ''}`) : null),
      h('section', { className: 'wide' }, h('h2', {}, '復習する章'),
        e.total ? [h('p', { className: 'note' }, '100問のうち、失点しそうな数の多い順です。正答率が低く、出題数の多い章ほど上に来ます。'),
          h('ol', { className: 'weak' }, weak.map(c => h('li', {}, h('div', { className: 'row' }, h('span', {}, Icon('croissant'), exNo(c.ch)), h('div', { className: 'bar' }, h('i', { style: `width:${100 * c.p}%` })),
            h('span', {}, c.seen < 3 ? '回答が少ない' : `失点 約${Math.round(c.loss)} / ${c.n}問`)),
            secs(c.ch).map(s => h('button', { type: 'button', className: 'link', onclick: () => go('lesson', s.x) }, `${s.x.t}(${s.n}問中${s.bad}問で間違い)`)))))]
          : h('p', { className: 'note' }, 'クイズを解くと、苦手な章と読み直す節が出ます。')),
      h('section', { className: 'wide' },
        h('details', {}, h('summary', {}, '公式の過去問・模擬問題の得点を入れる'),
          h('p', { className: 'note' }, '章ごとの得点が分からないときは、「合計だけ」の行に入れてください。'),
          h('form', { id: 'ppf', onsubmit: ev => { ev.preventDefault(); const ch = {}; let bad = '';
            for (const c of [...cs, 0]) { const a = pp[c + 'a'] || '', n = pp[c + 'n'] || ''; if (!a && !n) continue; if (!/^\d+$/.test(a) || !/^\d+$/.test(n) || !+n || +a > +n || +n > 300) bad = c ? exNo(c) : '合計だけ'; else ch[c] = [+a, +n]; }
            const err = bad ? `${bad}の行を確認してください。正解数は問題数以下の数字で入れます。` : !Object.keys(ch).length ? '得点を入れてください。' : ch[0] && Object.keys(ch).length > 1 ? '章ごとの行と「合計だけ」は、どちらか一方に入れてください。' : '';
            if (err) { $('#pperr').textContent = err; return; }
            Store.add('P-' + Date.now(), 'e', { k: 'past', g: set.g, t: Date.now(), ch }); pp = {}; render(); } },
            [...cs, 0].map(c => h('div', { className: 'ppr' }, h('span', {}, c ? exNo(c) : '合計だけ'),
              ['a', 'n'].map(k => h('label', {}, h('input', { id: 'pp' + c + k, inputMode: 'numeric', autocomplete: 'off', value: pp[c + k] || '', 'aria-label': `${c ? exNo(c) : '合計'}の${k === 'a' ? '正解数' : '問題数'}`, oninput: ev => { pp[c + k] = ev.target.value.normalize('NFKC').trim(); } }), k === 'a' ? '問正解 /' : '問')))),
            h('p', { id: 'pperr', role: 'alert' }), h('button', { id: 'ppok', type: 'submit', className: 'cta' }, '得点を保存する')),
          ps.length ? h('ul', { className: 'miss' }, ps.map(r => { const a = Object.values(r.ch).reduce((x, [o, n]) => [x[0] + o, x[1] + n], [0, 0]);
            return h('li', {}, `${md(r.t)} ${a[0]} / ${a[1]}問 `, h('button', { id: 'del' + r.id, type: 'button', className: 'link', onclick: () => { Store.add(r.id, 'e', { del: 1 }); render(); } }, 'この得点を消す')); })) : null),
        h('details', {}, h('summary', {}, `章ごとの出題数を変える(合計 ${sum}問)`),
          h('p', { className: 'note' }, set.g === 3 ? '初めの数は、公式過去問の第31回と第32回で数えた配分です。変えた数は「おまかせ」の模擬試験と、合格率の目安に使います。' : '公式の出題数は公表されていないため、公式テキストのページ数に合わせた仮の配分です。3級の範囲の10問も仮の数です。過去問で確かめた数に変えられます。'),
          cs.map(c => { const v = D[c]; return h('div', { className: 'ppr' }, h('span', {}, exNo(c)), h('div', { className: 'step' },
            h('button', { id: 'dm' + c, type: 'button', 'aria-label': `${exNo(c)}を減らす`, disabled: v <= 0, onclick: () => setD(c, v - 1) }, '−'), h('b', {}, `${v}問`),
            h('button', { id: 'dp' + c, type: 'button', 'aria-label': `${exNo(c)}を増やす`, disabled: chCount(c) > 0 && v >= chCount(c), onclick: () => setD(c, v + 1) }, '＋'))); }),
          sum !== 100 ? h('p', { className: 'late' }, `合計を100問にすると、模擬試験を始められます(今は${sum}問)。`) : null,
          h('button', { id: 'dreset', type: 'button', className: 'link', onclick: () => { Store.add('C-' + set.g, 'e', { k: 'conf', dist: { ...Stats.DIST[set.g] } }); render(); } }, '初めの配分に戻す')))),
  ];
}
function render(top) {
  if (view === 'eres' && !Store.get(res)?.x) view = 'stat';
  if (view === 'exam' && !exam) view = 'stat';
  const id = document.activeElement?.id, open = [...app.querySelectorAll('details')].map(d => d.open);
  app.replaceChildren(...[view === 'exam' ? examView() : view === 'eres' ? examResult() : view === 'stat' ? statView() : view === 'zukan' ? zukanView() : view === 'note' ? noteView() : view === 'news' ? newsView() : view === 'story' ? storyView() : view === 'bqh' ? breadHome() : view === 'bq' ? breadView() : view === 'bres' ? breadResult() : view === 'text' ? textView() : view === 'lesson' ? lessonView() : view === 'quiz' ? quizView() : view === 'result' ? resultView() : home()].flat());
  nav();
  if (top) { scrollTo(0, 0); app.focus({ preventScroll: true }); return; }
  app.querySelectorAll('details').forEach((d, i) => { if (open.length === app.querySelectorAll('details').length) d.open = open[i]; });
  if (id && id !== 'app') document.getElementById(id)?.focus({ preventScroll: true });
}
addEventListener('keydown', e => {
  if (view === 'exam' && !ask && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
    if (/^[1-4]$/.test(e.key)) $('#e' + (e.key - 1)).click();
    if (e.key === 'ArrowRight' && exam.i < exam.items.length - 1) move(exam.i + 1);
    if (e.key === 'ArrowLeft' && exam.i) move(exam.i - 1);
    return;
  }
  if (view === 'bq' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !document.querySelector('dialog[open]')) {
    const it = bq.items[bq.i];
    if (it.a === null && /^[1-4]$/.test(e.key)) breadAnswer(it.o[e.key - 1]);
    else if (it.a !== null && e.key === 'Enter' && !['BUTTON', 'A'].includes(document.activeElement?.tagName)) breadNext();
    return;
  }
  if (view !== 'quiz' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const it = quiz.items[quiz.i];
  if (it.a === null && /^[1-4]$/.test(e.key)) answer(+e.key - 1);
  else if (it.a !== null && e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') next();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['home', 'text', 'stat', 'news'].includes(view) && Q.length) render(); }); // 日付が変わっていれば復習を出し直す
const valid = z => z && Array.isArray(z.items) && z.items.length && z.items.every(x => byId[x.id] && x.ord?.length === 4) && z.i <= z.items.length;
async function boot(hot) {
  try {
    const [d, l] = await Promise.all(['questions.json', 'lessons.json'].map(async f => window.loadData ? loadData(f) : (await fetch(f)).json()));
    LA = l; QA = d.questions; CHS = d.chapters; MK = d.mocks || {}; byId = Object.fromEntries(QA.map(q => [q.id, q]));
    const br = await (window.loadData ? loadData('breads.json') : fetch('breads.json').then(r => r.json())).catch(() => []);   // 絵がなくても学習は続けられる
    const ss = await (window.loadData ? loadData('stories.json') : fetch('stories.json').then(r => r.json())).catch(() => []); Stories.init(ss, h, s); Scene.init(h);
    Breads.init(br, h, { lesson: id => LA.find(x => x.id === id), go: x => go('lesson', x), ask: askB }); Ask.init(h); useGrade(set.g === 2 ? 2 : 3);
  } catch (e) { if (e?.gate) return e.gate(app, h); app.replaceChildren(h('p', { className: 'in load' }, '問題を読み込めませんでした。ページを開き直してください。')); return; }
  let z = hot?.quiz; if (!z) try { z = JSON.parse(localStorage.getItem('pancier-quiz')); } catch {}
  if (valid(z)) { quiz = z; view = z.i < z.items.length ? 'quiz' : 'result'; }
  let x = hot?.exam; if (!x) try { x = JSON.parse(localStorage.getItem('pancier-exam')); } catch {}
  if (x?.end && valid(x)) { exam = x; view = 'exam'; if (!left()) finishExam(); }
  pp = hot?.pp || {}; if (hot?.res && !exam) { res = hot.res; view = 'eres'; }
  if (hot?.les && (les = LA.find(x => x.id === hot.les))) { useGrade(les.grade); view = 'lesson'; }
  let y = hot?.bq; if (!y) try { y = JSON.parse(localStorage.getItem('pancier-bq')); } catch {}
  if (y && Array.isArray(y.items) && y.items.length && y.i <= y.items.length && y.items.every(i => Breads.get(i.k) && BreadQuiz.T[i.t] && i.o?.length === 4 && i.o.every(Breads.get))) { bq = y; if (hot?.bv && ['home', 'result'].includes(view)) view = hot.bv; else if (y.i < y.items.length && ['home', 'result'].includes(view)) view = 'bq'; }
  if (['news', 'story'].includes(hot?.bv) && view === 'home') { sn = hot.sn ?? -1; view = hot.bv === 'story' && (sn < 0 || sn >= Stories.count()) ? 'news' : hot.bv; }
  render();
  let seen = Stories.count(); setInterval(() => { if (Stories.count() !== seen) { seen = Stories.count(); ['home', 'text', 'news'].includes(view) && !document.querySelector('dialog[open]') ? render() : view !== 'exam' && nav(); } }, 20000);   // 時刻になったら新着を出す
  Store.start(() => { if (['home', 'text', 'lesson', 'stat', 'note', 'bqh', 'news'].includes(view) && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) render(); }, t => { $('#sync').textContent = t; });
}
window.claude?.hot?.snapshot?.(() => ({ quiz, les: view === 'lesson' ? les.id : null, exam, pp, bq, bv: ['bq', 'bres', 'bqh', 'note', 'news', 'story'].includes(view) ? view : null, sn, res: view === 'eres' ? res : null }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
