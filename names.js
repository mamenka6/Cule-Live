/* Finding a name while you type: ignores accents, apostrophes and small spelling mistakes. Used by career.html and grid.html */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[ıøłđðßæœþ]/g, c => ({ 'ı': 'i', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'þ': 'th' })[c]).replace(/[^a-z0-9]+/g, ' ').trim();
const loose = x => x.replace(/([aou])e/g, '$1').replace(/y/g, 'i').replace(/([a-z])\1+/g, '$1');
const index = names => names.map((n, i) => { const x = norm(n), y = norm(n.replace(/['’.-]/g, '')); return [i, x === y ? x : x + ' ' + y, x, n]; });
function search(list, text, max = 6) {
  const w = norm(text).split(' ').filter(Boolean), all = w.join(' '); if (w.join('').length < 2) return null;
  const find = f => { const v = w.map(f); return list.filter(([, k]) => { const t = f(k).split(' '); return v.every(x => t.some(y => y.startsWith(x))); }); };
  let h = find(x => x); if (!h.length) h = find(loose);
  return h.sort((a, b) => (b[2] === all) - (a[2] === all)).slice(0, max);
}
function finder(inp, box, list, pick) { // list: from index(); pick gets the name's number
  inp.oninput = () => {
    snd.play('key'); const h = search(list, inp.value); if (!h) { box.innerHTML = ''; return; }
    box.innerHTML = h.length ? h.map(([, , , n]) => `<li><button type="button">${esc(n)}</button></li>`).join('') : '<li class="none">No name like that in our list. Check the spelling or try another player.</li>';
    $$('button', box).forEach((b, k) => b.onclick = () => pick(h[k][0], h[k][3]));
  };
  inp.onkeydown = e => { if (e.key === 'Enter') { const b = $$('button', box); if (b.length === 1) b[0].click(); } };
}
const shareText = async (text, btn) => {
  if (APP && post({ type: 'share', text })) return;
  try { if (navigator.share) { await navigator.share({ text }); return; } await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch (e) { if (e.name !== 'AbortError') btn.textContent = "Couldn't share"; }
};
document.head.insertAdjacentHTML('beforeend', `<style>
.in{width:100%;height:60px;border-radius:16px;border:0;background:#fff;color:#10152c;padding:0 18px;font:700 21px var(--c);outline:0;box-shadow:0 6px 0 rgba(0,0,0,.35)}.in::placeholder{color:#66708f}.in:focus{box-shadow:0 0 0 4px var(--hi),0 6px 0 4px rgba(0,0,0,.35)}
.sug{list-style:none;margin:14px 0 0;padding:0}.sug button{width:100%;text-align:left;min-height:52px;background:var(--pn);border:0;border-left:6px solid var(--hi);border-radius:12px;padding:10px 16px;margin-bottom:8px;font:700 20px var(--c)}.sug button:active{background:var(--hi);color:#10152c}.sug .none{color:var(--mut);padding:4px 2px}
h1.ttl{font:800 clamp(60px,19vw,92px)/.8 var(--d);margin:4px 0 14px}h1.ttl span{display:block;animation:drop .5s cubic-bezier(.2,1.5,.4,1) both}h1.ttl span+span{color:var(--hi);animation-delay:.12s}
.xp{margin:0 0 16px;font-size:17px}.xp b{font:800 26px/1 var(--d);color:var(--hi)}
h2{font:800 30px/1 var(--d);margin:28px 0 10px}
</style>`);
