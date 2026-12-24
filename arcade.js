/* Culé Arcade engine: the look, HUD, animations and sounds shared by arcade.html and cullion.html */
'use strict';
const P = new URLSearchParams(location.search), APP = P.get('app') === '1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem('cule:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cule:' + k, JSON.stringify(v)); } catch (e) {} } };
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, CALM ? Math.min(ms, 120) : ms));
const link = (page, extra = '') => page + '?' + [APP ? 'app=1' : '', extra].filter(Boolean).join('&');
const post = o => { try { if (window.CuleApp) { window.CuleApp.postMessage(JSON.stringify(o)); return true; } } catch (e) {} return false; };

document.head.insertAdjacentHTML('beforeend', `<style>
:root{--a:#1B4FD6;--b:#B0124A;--hi:#FFD23F;--ink:#F3F6FF;--mut:#A9B4D6;--ln:rgba(255,255,255,.14);--pn:rgba(10,16,40,.72);--ok:#2EE58A;--no:#FF4D67;
--d:"Big Shoulders Display","Arial Narrow",sans-serif;--c:"Barlow Condensed","Arial Narrow",sans-serif}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{-webkit-text-size-adjust:100%;background:#050817}
body{margin:0;color:var(--ink);font:500 16px/1.4 "Barlow",system-ui,sans-serif;min-height:100dvh;overflow-x:hidden}
button,input{font:inherit;color:inherit}button{cursor:pointer;touch-action:manipulation}
:focus-visible{outline:3px solid var(--hi);outline-offset:2px}
#sky{position:fixed;inset:0;z-index:-1;overflow:hidden;background:radial-gradient(120% 60% at 50% 108%,var(--b),transparent 70%),radial-gradient(130% 70% at 50% -12%,var(--a),transparent 72%),#050817;transition:background .5s}
#sky i{position:absolute;top:-12%;width:46vmin;height:135%;opacity:.16;background:linear-gradient(#fff,transparent 78%);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);transform-origin:50% 0;animation:beam 7s ease-in-out infinite alternate}
#sky i:nth-child(1){left:-6vmin;--r:-26deg}#sky i:nth-child(2){right:-6vmin;--r:26deg;animation-delay:-3s}#sky i:nth-child(3){left:calc(50% - 23vmin);--r:8deg;opacity:.09;animation-duration:11s}
@keyframes beam{from{transform:rotate(calc(var(--r)*-1 - 6deg))}to{transform:rotate(calc(var(--r)*-.25))}}
#sky b{position:absolute;inset:auto -10% 0;height:34%;opacity:.35;background:repeating-linear-gradient(90deg,transparent 0 9%,rgba(255,255,255,.07) 9% 18%);transform:perspective(300px) rotateX(48deg);transform-origin:50% 100%}
#fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}
#flash{position:fixed;inset:0;pointer-events:none;z-index:49;opacity:0}
main{max-width:480px;margin:0 auto;min-height:100dvh;padding:calc(10px + env(safe-area-inset-top)) 16px calc(22px + env(safe-area-inset-bottom));display:flex;flex-direction:column}
.hud{display:flex;align-items:center;gap:10px;min-height:48px;margin-bottom:12px}
.hud .ic{flex:none;width:44px;height:44px;border:0;border-radius:13px;background:var(--pn);display:grid;place-items:center;padding:0;text-decoration:none;color:inherit}.hud .ic svg{width:22px;height:22px}
.hud .nm{flex:1;min-width:0;font:800 24px/1 var(--d);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip{flex:none;display:flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:13px;background:var(--pn);font:800 23px/1 var(--d);font-variant-numeric:tabular-nums}
.chip.hot{background:var(--hi);color:#10152c}.chip small{font:700 14px var(--c);opacity:.75}
.pop{animation:pop .4s cubic-bezier(.2,2.2,.4,1)}@keyframes pop{0%{transform:scale(1)}35%{transform:scale(1.35)}100%{transform:none}}
.steps{display:flex;gap:6px;margin-bottom:16px}.steps i{flex:1;height:10px;border-radius:3px;background:rgba(255,255,255,.15);transform:skewX(-18deg);transition:background .3s}.steps i.now{background:#fff;animation:blink 1s infinite alternate}.steps i.ok{background:var(--ok)}.steps i.no{background:var(--no)}
@keyframes blink{to{opacity:.4}}
.ask{font:800 clamp(38px,12vw,56px)/.96 var(--d);margin:auto 0;padding:10px 0 24px;text-align:center;text-wrap:balance;animation:drop .45s cubic-bezier(.2,1.5,.4,1) both}
@keyframes drop{from{opacity:0;transform:translateY(-26px) scale(.94)}}
.opts{display:grid;gap:11px}
.opt{position:relative;display:flex;align-items:center;gap:14px;width:100%;min-height:64px;padding:10px 16px 10px 10px;border:0;border-radius:16px;background:#fff;color:#10152c;text-align:left;font:700 20px/1.1 var(--c);box-shadow:0 6px 0 rgba(0,0,0,.35);animation:slide .42s cubic-bezier(.2,1.3,.4,1) both;animation-delay:calc(var(--i)*70ms + 120ms);transition:transform .08s,box-shadow .08s,background .2s,opacity .25s}
@keyframes slide{from{opacity:0;transform:translateX(70px) rotate(3deg)}}
.opt u{flex:none;width:44px;height:44px;border-radius:11px;display:grid;place-items:center;text-decoration:none;font:800 24px var(--d);color:#fff;background:var(--k)}
.opt:active{transform:translateY(5px);box-shadow:0 1px 0 rgba(0,0,0,.35)}
.opt.ok{background:var(--ok);animation:win .5s}.opt.ok u{background:#0b7a45}.opt.no{background:var(--no);color:#fff;animation:shake .4s}.opt.no u{background:#8d1027}.opt.dim{opacity:.32}
@keyframes win{0%{transform:scale(1)}40%{transform:scale(1.06) rotate(-1deg)}100%{transform:none}}
@keyframes shake{20%{transform:translateX(-10px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
.quake{animation:shake .4s}
.btn{display:block;width:100%;min-height:58px;border:0;border-radius:16px;background:var(--hi);color:#10152c;font:700 22px var(--c);padding:12px 18px;box-shadow:0 6px 0 rgba(0,0,0,.35);text-align:center;text-decoration:none;transition:transform .08s,box-shadow .08s}
.btn:active{transform:translateY(5px);box-shadow:0 1px 0 rgba(0,0,0,.35)}.btn:disabled{opacity:.45}.btn.alt{background:var(--pn);color:var(--ink)}.btn+.btn{margin-top:12px}@media (max-width:359px){.hud .nm{font-size:20px}.chip{padding:0 10px}}.pickb .btn{margin:0}
.mut{color:var(--mut)}.sm{font-size:14px}p{margin:0 0 12px}
.big{font:800 clamp(110px,36vw,170px)/.8 var(--d);font-variant-numeric:tabular-nums;margin:0}.big small{font-size:.3em;color:var(--mut)}
.endc{margin:auto 0;text-align:center;padding:24px 0}.endc h2{font:800 40px/1 var(--d);margin:18px 0 8px;text-wrap:balance}
#say{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));z-index:60;transform:translate(-50%,300%);max-width:calc(100% - 32px);width:max-content;background:#fff;color:#10152c;font:700 18px/1.15 var(--c);padding:13px 20px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.45);transition:transform .35s cubic-bezier(.2,1.5,.4,1)}#say.on{transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
</style>`);
document.body.insertAdjacentHTML('afterbegin', '<div id="sky" aria-hidden="true"><i></i><i></i><i></i><b></b></div>');
document.body.insertAdjacentHTML('beforeend', '<div id="flash" aria-hidden="true"></div><canvas id="fx" aria-hidden="true"></canvas><div id="say" role="status"></div>');

/* ---- colours of each game's stadium lights ---- */
const world = (a, b, hi = '#FFD23F') => { const r = document.documentElement.style; r.setProperty('--a', a); r.setProperty('--b', b); r.setProperty('--hi', hi); };

/* ---- particles ---- */
const fx = (() => {
  const c = $('#fx'), g = c.getContext('2d'); let L = [], on = false, last = 0, W, H;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  addEventListener('resize', size); size();
  function step(t) {
    const dt = Math.min(.04, (t - last) / 1000 || .016); last = t; g.clearRect(0, 0, W, H);
    L = L.filter(p => (p.t += dt) < p.life && p.y < H + 40);
    for (const p of L) {
      p.vy += p.g * dt; p.vx *= p.drag; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.r);
      if (p.k === 'dot') { g.beginPath(); g.arc(0, 0, p.s * (1 - p.t / p.life * .7), 0, 7); g.fill(); } else { g.scale(1, Math.cos(p.t * p.vr * 1.3)); g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); }
      g.restore();
    }
    g.globalAlpha = 1; if (L.length) requestAnimationFrame(step); else { on = false; g.clearRect(0, 0, W, H); }
  }
  const add = l => { if (CALM) return; L.push(...l); if (L.length > 420) L = L.slice(-420); if (!on) { on = true; last = performance.now(); requestAnimationFrame(step); } };
  const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  return {
    burst(x, y, cols, n = 40, pow = 420) { n = Math.round(n); add([...Array(n)].map(() => { const a = R(0, 6.28), v = R(.25, 1) * pow; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, drag: .97, r: 0, vr: 0, s: R(3, 8), c: pick(cols), k: 'dot', t: 0, life: R(.45, .95) }; })); },
    confetti(n = 130) { n = Math.round(n); add([...Array(n)].map((_, i) => { const l = i % 2; return { x: l ? -10 : W + 10, y: H * R(.5, .8), vx: (l ? 1 : -1) * R(180, 760), vy: -R(480, 1050), g: 900, drag: .985, r: R(0, 6), vr: R(3, 11), s: R(5, 10), c: pick(['#1B4FD6', '#D31B55', '#FFD23F', '#fff', '#2EE58A']), k: 'p', t: 0, life: R(1.8, 3.2) }; })); },
    at(el, cols, n, pow) { const b = el.getBoundingClientRect(); this.burst(b.left + b.width / 2, b.top + b.height / 2, cols, n, pow); },
  };
})();
const flash = (c, o = .5) => { if (!CALM) { const f = $('#flash'); f.style.background = c; f.animate([{ opacity: o }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); } };
const quake = el => { el = el || $('main'); el.classList.remove('quake'); void el.offsetWidth; el.classList.add('quake'); };
const pop = el => { if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function count(el, from, to, ms = 700) {
  if (CALM || from === to) { el.textContent = to; return Promise.resolve(); }
  return new Promise(res => { const t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && el.isConnected) requestAnimationFrame(f); else { el.textContent = to; res(); } })(t0); });
}
let sayT; const say = m => { const s = $('#say'); s.textContent = m; s.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove('on'), 2600); };

/* ---- sounds, made on the spot ---- */
const snd = (() => {
  let ac, out, mute = store.get('arcMute', false);
  const go = () => { if (mute) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .32; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  const tone = (f, at = 0, len = .16, type = 'triangle', vol = 1, to) => { const a = go(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02); };
  const hiss = (at, len, f1, f2, vol = .6) => { const a = go(); if (!a) return; const n = Math.ceil(a.sampleRate * len), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at; s.buffer = b; q.type = 'bandpass'; q.Q.value = .9; q.frequency.setValueAtTime(f1, t); q.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(q); q.connect(g); g.connect(out); s.start(t); };
  const S = {
    tap: () => tone(420, 0, .07, 'square', .25, 620), deal: i => hiss(i * .07, .1, 900, 2600, .25), key: () => tone(300, 0, .05, 'square', .18),
    ok: (n = 0) => [0, 4, 7].forEach((s, i) => tone(523 * 2 ** ((s + Math.min(n, 9)) / 12), i * .07, .22, 'triangle', .8)),
    no: () => { tone(210, 0, .3, 'sawtooth', .4, 90); tone(150, .04, .3, 'square', .25, 70); },
    flip: () => hiss(0, .16, 500, 3200, .5), whoosh: () => hiss(0, .38, 260, 1900, .7), boom: () => { tone(120, 0, .55, 'sine', 1.3, 34); hiss(0, .3, 900, 120, .8); },
    rise: (len = 1) => { tone(130, 0, len, 'sawtooth', .22, 780); hiss(0, len, 300, 4200, .35); }, tick: () => tone(980, 0, .04, 'square', .2),
    win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .42, 'triangle', .7)); [262, 392, 523].forEach(f => tone(f, .45, .9, 'sawtooth', .16)); hiss(.35, 1.5, 700, 1300, .5); },
    drop: () => tone(520, 0, .12, 'sine', .7, 180),
  };
  return { play: (n, ...a) => { try { S[n] && S[n](...a); } catch (e) {} }, get mute() { return mute; }, toggle() { mute = !mute; store.set('arcMute', mute); if (!mute) S.ok(); return mute; } };
})();

/* ---- HUD ---- */
const I = { back: '<path d="M15 5l-7 7 7 7"/>', on: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>', off: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/>' };
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const hud = (name, chip = '') => `<header class="hud"><button class="ic" data-go="back" aria-label="Back">${svg(I.back)}</button><span class="nm">${esc(name)}</span>${chip}<button class="ic" data-go="mute" aria-label="Sound" aria-pressed="${!snd.mute}">${svg(snd.mute ? I.off : I.on)}</button></header>`;
let onBack = () => {};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  if (b.dataset.go === 'back') { snd.play('tap'); onBack(); }
  if (b.dataset.go === 'mute') { const m = snd.toggle(); b.innerHTML = svg(m ? I.off : I.on); b.setAttribute('aria-pressed', !m); }
});

/* ---- XP: the app adds it straight away; on the website the Games page adds it ---- */
const dayKey = () => new Date().toISOString().slice(0, 10), dayNum = () => Math.floor(Date.now() / 864e5);
function xp(key, n, extra) {
  n = Math.max(1, Math.min(20, Math.round(n)));
  if (post({ type: 'xp', key, n, ...extra })) return; // answers with arcadeXp()
  const l = store.get('arcXp', []); if (l.some(x => x.key === key)) return;
  l.push({ key, n, day: dayKey(), ...extra }); store.set('arcXp', l.slice(-20)); say(`+${n} XP · added when you're back in Games`);
}
window.arcadeXp = (st, n) => { if (st === 'ok') say(`+${n} XP`); else if (st === 'guest') say('Sign in to earn XP'); };
