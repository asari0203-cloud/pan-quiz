// 招待リンク版の入口。問題とテキストは暗号化してあり、リンクの # より後ろにある鍵で読む。
// # より後ろはサーバーに送られない。鍵は端末に覚えておき、2回目からは普通のURLでも開ける
{
const KEY = 'pancier-key'; const ver = document.currentScript.src.split('?')[1] || '';
let raw = location.hash.slice(1), old = '';
try { old = localStorage.getItem(KEY) || ''; } catch {}
if (!/^[\w-]{22}$/.test(raw)) raw = old;
const bytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
window.loadData = async f => {
  const ask = msg => { const e = new Error('gate'); e.gate = (app, h) => form(app, h, msg); return e; };
  if (!raw) throw ask('このアプリは、招待された人だけが使えます。受け取った招待リンクから開いてください。');
  const res = await fetch(f.replace('.json', '.bin') + '?' + ver);
  if (!res.ok) throw new Error('load');
  const b = new Uint8Array(await res.arrayBuffer());
  let z;
  try { z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await crypto.subtle.importKey('raw', bytes(raw), 'AES-GCM', false, ['decrypt']), b.slice(12)); }
  catch { try { if (old === raw) localStorage.removeItem(KEY); } catch {} throw ask('この招待リンクでは開けませんでした。リンクが途中で切れていないか、確かめてください。'); }
  try { localStorage.setItem(KEY, raw); } catch {}
  return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
};
function form(app, h, msg) {
  app.replaceChildren(h('div', { className: 'in narrow load' }, h('h1', {}, '招待リンクが必要です'), h('p', { style: 'margin-top:14px', role: 'alert' }, msg),
    h('form', { onsubmit: e => { e.preventDefault(); const m = e.target.elements.k.value.trim().match(/(?:#|^)([\w-]{22})$/); if (m) { location.hash = m[1]; location.reload(); } else e.target.querySelector('.note').textContent = '招待リンクを、最初から最後まで貼り付けてください。'; } },
      h('label', { htmlFor: 'k', style: 'font-weight:700' }, '招待リンクを貼り付ける'), h('textarea', { id: 'k', name: 'k', rows: 3, autocomplete: 'off' }),
      h('p', { className: 'note', role: 'status' }), h('button', { type: 'submit', className: 'cta' }, '開く'))));
}
addEventListener('hashchange', () => { if (/^#[\w-]{22}$/.test(location.hash) && location.hash.slice(1) !== raw) location.reload(); });
navigator.storage?.persist?.();   // ブラウザが記録を自動で消しにくくする
}
