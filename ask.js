// AIに質問する窓。Claudeの中で開いていれば、その場で会話する。それ以外では、質問文を付けて外のAIを開く
const Ask = (() => {
  const RULE = `あなたは、パンシェルジュ検定の受験者を助ける先生です。次の決まりで答えてください。
・日本語で、やさしい言葉で、300字くらいまでで答える。覚え方のコツがあれば添える。
・下の「学習アプリの内容」を最も確かなものとして扱う。そこにないことを話すときは「アプリの内容にはありませんが、一般的には」と断る。
・確かでないことは言い切らず、公式テキストで確かめるように伝える。
・見出し、表、記号の飾りは使わず、ふつうの文章で書く。`;
  // ネットで調べるとき。検索の言葉は外へ出るので、個人の記録は渡さない
  const WEB = `今日は${new Date().toLocaleDateString('ja-JP')}です。ネットで検索し、新しくて信頼できる情報をもとに、日本語で400字くらいまでで答えてください。
・いつの情報かを書く。古い情報や、はっきりしないことは、そう書く。
・テキスト(試験)の内容と、ネットで分かったことを、分けて書く。`;
  const GONE = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
  const SAY = { rate_limited: '今は、AIの利用が上限に達しているか、混み合っています。しばらくしてから、もう一度お試しください。', session_expired: 'Claudeへのログインが切れています。ログインし直してから、もう一度お試しください。',
    refused: 'この質問には答えられませんでした。聞き方を変えてみてください。', empty_completion: '答えが返ってきませんでした。質問を短くして、もう一度お試しください。', prompt_too_large: '会話が長くなりすぎました。いったん閉じて、新しく質問してください。' };
  let h, sample = null, off = false, canWeb = Promise.resolve(false);
  function init(el) {
    h = el; const c = window.claude;
    if (!c?.use) { off = true; return; }
    sample = c.use('sample').catch(() => null); sample.then(s => { if (!s) off = true; });
    canWeb = sample.then(async s => !!(s?.limits && (await s.limits()).webSearch)).catch(() => false);
  }
  // title: 何についての質問か、data: AIに渡すアプリの内容、chips: すぐ押せる質問、text: 書き始めの文
  function open({ title, data, chips = [], text = '', web = false }) {
    let turns = [], ctl = null, closed = false;
    const log = h('div', { className: 'aklog', 'aria-live': 'polite' }), box = h('textarea', { id: 'akq', rows: 2, value: text, 'aria-label': '質問', placeholder: '例: どうしてそうなるの?' });
    const send = h('button', { id: 'aks', type: 'button', className: 'cta', onclick: () => ctl ? ctl.abort() : ask(box.value) }, '質問する'), foot = h('div', { className: 'akf' });
    const wb = h('input', { id: 'akw', type: 'checkbox', checked: web }), wl = h('label', { className: 'akwl', hidden: true }, wb, 'ネットで最新の情報も調べる');
    canWeb.then(v => { wl.hidden = !v || off; });
    const quick = h('div', { className: 'seg' }, chips.map((c, i) => h('button', { id: 'akc' + i, type: 'button', onclick: () => off ? (box.value = c, outside(), box.focus()) : ask(c) }, c)));
    const d = h('dialog', { className: 'bd ak', 'aria-labelledby': 'akh' }, h('div', { className: 'bdt' },
      h('div', { className: 'akt' }, h('h2', { id: 'akh' }, 'AIに質問する'), h('button', { id: 'akx', type: 'button', className: 'link', onclick: () => d.close() }, '閉じる')),
      h('p', { className: 'src' }, title), log, quick, box, wl, foot));
    const say = (who, t) => { const p = h('div', { className: 'akm ' + who }, t); log.append(p); p.scrollIntoView({ block: 'nearest' }); return p; };
    const plain = t => t.replace(/^#+ */gm, '').split('**').map((x, i) => i % 2 ? h('b', {}, x) : x);

    async function ask(q) {
      q = q.trim(); if (!q || ctl) return;
      ctl = new AbortController(); const me = ctl; box.value = ''; send.textContent = '止める'; quick.hidden = true;
      const mine = say('me', q), out = say('ai wait', '考えています…');
      const done = () => { if (ctl === me) ctl = null; send.textContent = '質問する'; };
      try {
        const s = await sample; if (!s) throw { code: 'not_granted' };
        if (me.signal.aborted) throw { code: 'cancelled' };
        turns.push({ role: 'user', content: q });
        const net = wb.checked && await canWeb; if (net) out.textContent = 'ネットで調べています。少し時間がかかります…';
        const past = turns.slice(-9), r = await s([{ role: 'user', content: `${RULE}\n${net ? WEB : ''}\n\n【学習アプリの内容】\n${data.slice(0, 7000)}` }, ...past.slice(past.findIndex(t => t.role === 'user'))],
          { cache: false, signal: me.signal, ...(net ? { webSearch: true } : {}), onText: ({ text }) => { out.className = 'akm ai'; out.textContent = text; } });
        turns.push({ role: 'assistant', content: r.text });
        out.className = 'akm ai'; out.replaceChildren(...plain(r.text)); 
        const src = (r.sources || []).filter(x => /^https?:\/\//.test(x.url)).slice(0, 6);
        if (src.length) { const box2 = h('div', { className: 'akm nt' }, '参考: ', ...src.flatMap((x, i) => [i ? '、' : '', h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.title || new URL(x.url).hostname)])); log.append(box2); }
        if (r.truncated) say('nt', '答えが長いため、途中で切れました。続きを聞いてみてください。');
      } catch (e) {
        const c = e?.code; if (turns.at(-1)?.role === 'user') turns.pop();
        if (e?.text) { out.className = 'akm ai'; out.textContent = e.text; } else out.remove();
        if (closed) return;
        if (GONE.includes(c)) { off = true; mine.remove(); box.value = q; done(); return outside('アプリの中でAIを使う許可がないため、外のAIで質問できるようにしました。'); }
        if (c === 'cancelled') say('nt', '止めました。'); else { say('nt', SAY[c] || 'うまくつながりませんでした。もう一度お試しください。'); box.value = q; }
      }
      done(); if (!closed) box.focus({ preventScroll: true });
    }
    // 外のAIへ渡す文。長いURLは開けないことがあるので、リンクには短くした内容を入れる
    const words = (n, rule = RULE) => `${rule}\n\n【学習アプリの内容】\n${data.length > n ? data.slice(0, n) + '…' : data}\n\n【質問】\n${box.value.trim() || chips[0] || 'わかりやすく説明してください。'}`;
    function outside(msg) {
      wl.hidden = true;
      const link = (id, name, url) => { const a = h('a', { id, target: '_blank', rel: 'noopener noreferrer' }, name); const set = () => { a.href = url + encodeURIComponent(words(350, 'パンシェルジュ検定の勉強をしています。次の内容をもとに、やさしい日本語で、300字くらいで教えてください。' + (web ? 'ネットで検索して、最新の情報と出典も教えてください。' : ''))); }; set(); a.addEventListener('pointerdown', set); a.addEventListener('focus', set); box.addEventListener('input', set); return a; };
      const st = h('p', { className: 'note', role: 'status' }, msg || '');
      foot.replaceChildren(st, h('p', { className: 'note' }, '質問を書いて、使うAIを選んでください。この画面の内容と質問が、そのAIに渡ります。AIごとのログインが必要なことがあります。'),
        h('div', { className: 'aklk' }, link('akl1', 'Claudeで聞く', 'https://claude.ai/new?q='), link('akl2', 'ChatGPTで聞く', 'https://chatgpt.com/?q=')),
        h('button', { id: 'akcp', type: 'button', className: 'ghost', onclick: () => navigator.clipboard.writeText(words(7000)).then(() => { st.textContent = 'コピーしました。使いたいAIに貼り付けてください。'; }, () => { st.textContent = 'コピーできませんでした。上のリンクをお使いください。'; }) }, '質問文をコピーする'));
      quick.hidden = false;
    }
    if (off) outside(); else foot.replaceChildren(send, h('p', { className: 'note' }, 'AIの答えは、間違うことがあります。大事なところは公式テキストで確かめてください。あなたのClaudeの利用枠を使います。会話は、閉じると消えます。'));
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !off) ask(box.value); });
    d.addEventListener('close', () => { closed = true; ctl?.abort(); d.remove(); });
    document.body.append(d); d.showModal();
  }
  return { init, open, off: () => off };
})();
