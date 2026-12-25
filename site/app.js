{
const $ = id => document.getElementById(id);
const { cards, mixGen, mixLove, signs, topics } = Content;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COLORS = [...Art.POP, Art.INK, '#ffffff'];
const S = { name: '', birth: '', topic: '', sit: '', deck: [], picks: [], readings: {}, scene: 'intro' };

/* ---------- 바탕 무늬 ---------- */
const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const grain = `<svg ${NS} width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .08  0 0 0 0 .12  0 0 0 .55 -.24"/></filter><rect width="220" height="220" filter="url(#n)" opacity=".5"/></svg>`;
// 컨페티 조각: 점, 반달, 별, 리본. 반지름 10 기준 도형이라 크기만 곱해 쓴다.
const SHAPES = ['M-10 0a10 10 0 1 1 20 0a10 10 0 1 1 -20 0z', 'M-13 -5A13 13 0 0 0 13 -5z', Art.star(0, 0, 15, 5.5, 4) , 'M-22 0C-15 -13 -7 -13 0 0S15 13 22 0'];
const pickShape = r => r < .62 ? 0 : r < .76 ? 1 : r < .88 ? 2 : 3;
const seeded = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(27);
const backSvg = `<svg ${NS} width="400" height="680" viewBox="0 0 200 340"><rect width="200" height="340" fill="#fff"/>${Array.from({ length: 60 }, (_, i) => {
  const x = (i % 6) * 36 + seeded() * 18, y = (i / 6 | 0) * 35 + seeded() * 20, k = pickShape(seeded()), c = COLORS[(i * 5 + (i / 6 | 0)) % 6];
  return `<path d="${SHAPES[k]}" transform="translate(${x} ${y}) rotate(${seeded() * 360}) scale(.72)" ${k === 3 ? `fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"` : `fill="${c}"`}/>`;
}).join('')}</svg>`;
document.documentElement.style.setProperty('--grain', uri(grain));
document.documentElement.style.setProperty('--back', uri(backSvg));

const card = (id, down) => `<div class="card${down ? ' down' : ''}"><div class="in"><div class="face">${Art.svg(id)}<b>${Art.ROMAN[id]}</b><em class="${cards[id].en.length > 13 ? 's' : ''}">${cards[id].en}</em></div><div class="face bk"></div></div></div>`;

/* ---------- 컨페티 ---------- */
const cv = $('confetti'), cx = cv.getContext('2d');
let bits = [], W = 0, H = 0, ambient = true, ptr = { x: -999, y: -999 }, running = false;
const pickColor = () => COLORS[Math.random() * COLORS.length | 0];
const PATHS = SHAPES.map(d => new Path2D(d));
const piece = (g, k, x, y, a, z, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); if (k === 3) { g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(PATHS[3]); } else { g.fillStyle = c; g.fill(PATHS[k]); } g.restore(); };
const bit = (o = {}) => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: .25 + Math.random() * .4, k: pickShape(Math.random()), a: Math.random() * 7, va: (Math.random() - .5) * .02, c: pickColor(), base: .25 + Math.random() * .4, ...o });
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); if (calm) paint(); };
function paint() {
  cx.clearRect(0, 0, W, H);
  for (const b of bits) piece(cx, b.k, b.x, b.y, b.a, .68, b.c);
}
function tick() {
  for (const b of bits) {
    const dx = b.x - ptr.x, dy = b.y - ptr.y, q = dx * dx + dy * dy;
    if (q < 9000) { const m = Math.sqrt(q) || 1, f = (95 - m) / 95 * 1.1; b.vx += dx / m * f; b.vy += dy / m * f; b.va += f * .01; }
    b.vx *= .965; b.vy += ((b.burst ? 3.4 : b.base) - b.vy) * .03; b.x += b.vx + Math.sin(b.a * 2 + b.y * .012) * .18; b.y += b.vy; b.a += b.va;
    if (ambient && !b.burst) { if (b.y > H + 24) { b.y = -24; b.x = Math.random() * W; } if (b.x < -24) b.x = W + 20; if (b.x > W + 24) b.x = -20; }
  }
  bits = bits.filter(b => b.y < H + 30);
  paint();
  if (bits.length) requestAnimationFrame(tick); else running = false;
}
const run = () => { if (calm) return paint(); if (!running && bits.length) { running = true; requestAnimationFrame(tick); } };
const setAmbient = on => {
  ambient = on;
  if (on) { bits = Array.from({ length: Math.min(130, W * H / 5200 | 0) }, () => bit()); }
  else if (calm) bits = []; else bits.forEach(b => { b.burst = 1; });
  run();
};
const burst = (n = 90, x = W / 2, y = H * .42) => {
  if (calm) return;
  bits.push(...Array.from({ length: n }, () => { const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 17; return bit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, va: (Math.random() - .5) * .3, burst: 1 }); }));
  run();
};
addEventListener('resize', size);
addEventListener('pointermove', e => { ptr = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerdown', e => { ptr = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr = { x: -999, y: -999 }; });

/* ---------- 화면 이동 ---------- */
const PREV = { name: 'intro', birth: 'name', topic: 'year', sit: 'topic', shuffle: 'sit', result: 'topic' };
function go(id) {
  const same = S.scene === id; S.scene = id;
  document.querySelectorAll('.scene').forEach(s => { const on = s.id === id; s.classList.toggle('on', on); s.inert = !on; });
  document.body.dataset.scene = id;
  $('back').hidden = !PREV[id]; $('back').classList.remove('away');
  if (id === 'intro') setAmbient(true); else if (ambient) setAmbient(false);
  if (enter[id]) enter[id]();
  const h = $(id).querySelector('h2'); if (h && !same) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
$('result').addEventListener('scroll', () => $('back').classList.toggle('away', $('result').scrollTop > 60), { passive: true });
$('back').onclick = () => go(PREV[S.scene]);
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });

/* ---------- 계산 ---------- */
const batchim = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
const is = w => `‘${w}’${batchim(w) ? '이에요' : '예요'}`;
const means = id => { const k = cards[id].kw.split(' · ').join(', '); return `${k}${batchim(k) ? '을' : '를'} 의미해요.`; };
// "여사제 카드는 / 직관, 비밀, 침묵을 의미해요." 좁으면 둘 사이에서만 줄이 바뀐다
const intro = id => `<p class="say"><span><b>${cards[id].ko}</b> 카드는</span> <span>${means(id)}</span></p>`;
const sentences = t => t.split(/(?<=[.?!])\s/).map(x => `<span>${x}</span>`).join('');
const digits = s => [...s].reduce((a, c) => a + +c, 0);
const toCard = n => { while (n > 22) n = digits(String(n)); return n === 22 ? 0 : n; };
// 널리 쓰이는 방식(Mary K. Greer): 월 + 일 + 연도를 수로 더한 뒤 각 자리를 더하고, 22를 넘으면 한 번 더. 22는 바보.
const total = (b, y) => +b.slice(4, 6) + +b.slice(6) + y;
const yearCard = b => toCard(digits(String(total(b, 2027))));
const birthCard = b => toCard(digits(String(total(b, +b.slice(0, 4)))));
const signOf = b => { const m = +b.slice(4, 6), d = +b.slice(6); return signs.find(s => m < s[2] || (m === s[2] && d <= s[3])) || signs[0]; };
const valid = b => { if (b.length !== 8) return false; const y = +b.slice(0, 4), m = +b.slice(4, 6), d = +b.slice(6), t = new Date(y, m - 1, d); return y >= 1920 && t.getMonth() === m - 1 && t.getDate() === d && t <= new Date(); };
const rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

/* ---------- 이름 ---------- */
const slots = Array.from({ length: 26 }, (_, i) => { const a = i * 2.39996, r = 11.5 * Math.sqrt(i); return [100 + Math.cos(a) * r, 158 + Math.sin(a) * r * 1.35]; });
let stamps = 0;
const nameBase = () => { $('nameArt').innerHTML = `<svg viewBox="0 0 200 340" aria-hidden="true"><rect width="200" height="340" rx="14" fill="#fff"/>${Art.svg('blank').replace(/^<svg[^>]*>|<\/svg>$/g, '')}<g id="stamps"></g></svg>`; stamps = 0; };
const stamp = n => { const g = $('stamps'); for (; stamps < Math.min(n, slots.length); stamps++) { const [x, y] = slots[stamps]; const k = [0, 0, 1, 0, 2, 0, 3][stamps % 7], c = COLORS[stamps * 5 % 6]; g.insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y}) rotate(${stamps * 47}) scale(.72)"><path class="stamp" d="${SHAPES[k]}" ${k === 3 ? `fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"` : `fill="${c}"`}/></g>`); } };
nameBase();
$('nameInput').addEventListener('input', e => { const v = e.target.value.trim(); e.target.style.fontSize = `max(16px,${Math.min(13, 78 / (v.length || 1))}cqw)`; if (!v) nameBase(); else stamp(stamps + 2); $('nameNext').disabled = !v; });
$('nameForm').onsubmit = e => { e.preventDefault(); const v = $('nameInput').value.trim(); if (!v) return; S.name = v.length > 1 ? v.replace(/님$/, '') : v; $('nameInput').blur(); go('birth'); };

/* ---------- 생일 ---------- */
let shown = '';
const readBirth = () => {
  const el = $('birthInput'), n = el.value.replace(/\D/g, '').slice(0, 8), ok = valid(n);
  el.value = [n.slice(0, 4), n.slice(4, 6), n.slice(6)].filter(Boolean).join('.');
  $('birthNext').disabled = !ok;
  if (!ok) { shown = ''; $('sky').innerHTML = ''; $('birthMsg').textContent = n.length === 8 ? '달력에 없는 날짜예요. 다시 확인해 주세요.' : ''; return; }
  if (shown === n) return; shown = S.birth = n;
  const s = signOf(n), p = s[5];
  $('sky').innerHTML = `<svg viewBox="0 0 104 96" role="img" aria-label="${s[0]} 별자리">${s[6].split(' ').map((l, i) => { const a = p[+l[0]], b = p[+l[1]]; return `<line pathLength="100" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="animation-delay:${.25 + i * .12}s"/>`; }).join('')}${p.map(([x, y], i) => `<path class="stamp" style="animation-delay:${i * .1}s" fill="currentColor" d="${Art.star(x, y, i % 3 ? 4 : 6.4, i % 3 ? 1.7 : 2.6, 8)}"/>`).join('')}</svg>`;
  $('birthMsg').innerHTML = `<b>${s[0]}네요</b>${s[4]}.`;
};
$('birthInput').addEventListener('input', readBirth);
$('birthForm').onsubmit = e => { e.preventDefault(); if (!$('birthNext').disabled) { $('birthInput').blur(); S.readings = {}; go('year'); } };

/* ---------- 카드 뒤집기 ---------- */
// 떠올랐다 내려앉는 움직임은 .card가, 회전은 안쪽 .in이 맡는다
function flippable(btn, id, label, done) {
  btn.innerHTML = card(id, true); btn.disabled = false; btn.setAttribute('aria-label', label);
  const c = btn.firstChild;
  if (!calm) c.animate([{ opacity: 0, transform: 'translateY(46px) rotate(-5deg) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 120, fill: 'backwards', easing: 'cubic-bezier(.2,.85,.25,1)' });
  btn.onclick = () => {
    btn.disabled = true; btn.setAttribute('aria-label', cards[id].ko);
    const from = getComputedStyle(c).transform;
    c.getAnimations().forEach(a => a.cancel()); c.classList.remove('down');
    if (!calm) {
      c.classList.add('shine');
      c.animate([{ transform: from, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'translateY(-7%) scale(1.09)', offset: .42, easing: 'cubic-bezier(.45,0,.2,1)' }, { transform: 'none' }], { duration: 1150 });
    }
    setTimeout(done, calm ? 0 : 640);
  };
}
const nth = (text, k = 0) => text.split(/(?<=[.?!])\s/)[k];

const enter = {
  name() { $('nameInput').value = S.name || $('nameInput').value; $('nameNext').disabled = !$('nameInput').value.trim(); },
  year() {
    const id = yearCard(S.birth), b = birthCard(S.birth);
    $('yearTitle').textContent = `${S.name}님의 2027년 카드`;
    $('yearAfter').innerHTML = `<p class="hint">${+S.birth.slice(4, 6)}월 ${+S.birth.slice(6)}일에 태어난 ${signOf(S.birth)[0]},<br>${esc(S.name)}님의 새해를 함께할 카드예요.<br>눌러서 만나보세요.</p>`;
    flippable($('yearCard'), id, '내 2027년 카드 뒤집기', () => {
      const r = $('yearCard').getBoundingClientRect(); burst(60, r.x + r.width / 2, r.y + r.height / 2);
      $('yearAfter').innerHTML = `${intro(id)}<p>2027년은 ${cards[id].theme}예요.</p><div class="born">${card(b)}<div><span class="lab">타고난 카드</span><b>${cards[b].ko}</b><p>${cards[b].birth}</p></div></div><button class="btn" data-go="topic" type="button">운세 고르러 가기</button>`;
    });
  },
  topic() {
    $('topics').classList.remove('choosing');
    $('topics').innerHTML = Object.entries(topics).map(([k, t]) => `<button type="button" data-topic="${k}">${card(t.art)}<div><strong>${t.name}</strong><span>${S.readings[k] ? '뽑은 카드 다시 보기' : t.hook}</span></div></button>`).join('');
  },
  sit() {
    $('sits').classList.remove('choosing'); const t = topics[S.topic]; $('sitTitle').textContent = t.ask;
    $('sits').innerHTML = t.sits.map(([k, v], i) => `<button type="button" data-sit="${k}">${Art.mood(k, i)}<span>${v}</span></button>`).join('');
  },
  shuffle() {
    S.deck = cards.map((_, i) => i); mix(2); held = 0; phase = 0; $('holdBar').style.transform = ''; $('hold').classList.remove('half'); $('hold').disabled = false;
    $('shuffleMsg').textContent = '누르고 있으면 카드가 섞여요';
    $('pile').innerHTML = '<div class="star"></div>'.repeat(11); spread(0);
  },
  pick() {
    S.picks = []; const pos = topics[S.topic].pos(S.sit);
    $('slots').innerHTML = pos.map(p => `<div><i></i>${p}</div>`).join('');
    $('fan').innerHTML = S.deck.map((_, i) => `<button class="star" type="button" data-i="${i}" aria-label="${i + 1}번째 카드"></button>`).join('');
    angle = goal = 0; opened = calm ? 1 : 0; turn(); glide(); pickTitle();
  },
  flip() { flipStep(0); },
  result() { drawResult(); $('result').scrollTop = 0; setTimeout(() => burst(130), calm ? 0 : 450); }
};
// 고른 카드는 살짝 떠오르고 나머지는 물러난 다음 넘어간다
const choose = (box, b, next) => {
  if (!b || box.classList.contains('choosing')) return;
  const at = S.scene; box.classList.add('choosing'); b.classList.add('chosen');
  setTimeout(() => S.scene === at && next(), calm ? 0 : 380);
};
$('topics').onclick = e => { const b = e.target.closest('[data-topic]'); choose($('topics'), b, () => { S.topic = b.dataset.topic; go(S.readings[S.topic] ? 'result' : 'sit'); }); };
$('sits').onclick = e => { const b = e.target.closest('[data-sit]'); choose($('sits'), b, () => { S.sit = b.dataset.sit; go('shuffle'); }); };

/* ---------- 섞기: 누르는 동안 덱 순서가 실제로 계속 바뀐다 ---------- */
let held = 0, phase = 0, holding = false, last = 0;
const NEED = 750;
const mix = n => { while (n--) for (let i = S.deck.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0;[S.deck[i], S.deck[j]] = [S.deck[j], S.deck[i]]; } };
// 카드가 타원 위를 돈다. 아래쪽이 앞이라 겹치는 순서가 튀지 않는다.
const spread = amt => { const n = $('pile').children.length; [...$('pile').children].forEach((c, i) => {
  const a = phase + i * Math.PI * 2 / n, z = Math.sin(a), wob = Math.sin(phase * 1.6 + i * 1.9), rx = Math.min(innerWidth * .29, 122) * (1 + wob * .16) * amt, ry = (58 + wob * 14) * amt, rest = 1 - amt;
  c.style.transform = `translate(${Math.cos(a) * rx + i * .5 * rest}px,${z * ry - i * 1.4 * rest}px) rotate(${(Math.cos(a) * 17 + wob * 9) * amt + (i % 2 ? 1 : -1) * i * .3 * rest}deg) scale(${1 + z * .1 * amt})`;
  c.style.zIndex = amt > .05 ? Math.round(z * 20 + 20) : i;
}); };
let amt = 0, speed = 0, spinning = false;
const spin = t => {
  const real = Math.min(250, Math.max(0, t - last)), dt = Math.min(40, real), near = tau => 1 - Math.exp(-dt / tau); last = t;
  if (holding) { held += real; mix(1); }
  speed += ((holding ? 1 : 0) - speed) * near(holding ? 150 : 260); amt += ((holding ? 1 : 0) - amt) * near(holding ? 170 : 130); phase += dt * .0085 * speed;
  if (!holding && amt < .008) amt = 0;
  spread(calm ? 0 : amt);
  const p = Math.min(1, held / NEED); $('holdBar').style.transform = `scaleX(${p})`; $('hold').classList.toggle('half', p > .55);
  if (p === 1 && holding) $('shuffleMsg').textContent = '이제 손을 떼도 좋아요';
  spinning = holding || amt > 0;
  if (spinning) requestAnimationFrame(spin); else if (held >= NEED && S.scene === 'shuffle') go('pick');
};
const down = () => { if (holding || $('hold').disabled) return; holding = true; if (!spinning) { spinning = true; last = performance.now(); requestAnimationFrame(spin); } };
const up = () => { if (!holding) return; holding = false; if (held < NEED) $('shuffleMsg').textContent = '조금만 더 섞어볼까요?'; else $('hold').disabled = true; };
$('hold').addEventListener('pointerdown', e => { try { $('hold').setPointerCapture(e.pointerId); } catch {} down(); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) $('hold').addEventListener(k, up);
$('hold').addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(); } });
$('hold').addEventListener('keyup', up);
$('hold').addEventListener('contextmenu', e => e.preventDefault());

/* ---------- 부채에서 세 장 뽑기 ---------- */
let angle = 0, goal = 0, opened = 1, drag = null, moved = 0, gliding = false;
const STEP = 5, LIM = STEP * 9;
const clamp = v => Math.max(-LIM, Math.min(LIM, v));
const rotOf = i => (i - 10.5) * STEP * (1 - (1 - opened) ** 3) + angle;
const turn = () => [...$('fan').children].forEach((b, i) => { b.style.transform = `rotate(${rotOf(i)}deg)`; });
// 목표 각도를 부드럽게 따라가고, 처음에는 모인 카드가 부채처럼 펼쳐진다
const glide = () => {
  if (gliding) return; gliding = true; let prev = performance.now();
  const f = t => {
    const dt = Math.min(40, Math.max(0, t - prev)); prev = t;
    opened = Math.min(1, opened + dt / 950); angle += (goal - angle) * (calm ? 1 : 1 - Math.exp(-dt / 75));
    if (Math.abs(goal - angle) < .01) angle = goal;
    turn(); if (opened < 1 || angle !== goal || drag) requestAnimationFrame(f); else gliding = false;
  };
  requestAnimationFrame(f);
};
const pickTitle = () => { const pos = topics[S.topic].pos(S.sit); $('pickTitle').innerHTML = S.picks.length < 3 ? `${['첫 번째', '두 번째', '마지막'][S.picks.length]} 카드<br>${pos[S.picks.length]}` : '세 장을 다 골랐어요'; };
$('fan').addEventListener('pointerdown', e => { drag = { x: e.clientX, a: goal, px: e.clientX, pt: e.timeStamp, v: 0 }; moved = 0; });
addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x, dt = e.timeStamp - drag.pt; moved = Math.max(moved, Math.abs(dx));
  if (dt > 0) { drag.v = drag.v * .6 + (e.clientX - drag.px) / dt * .4; drag.px = e.clientX; drag.pt = e.timeStamp; }
  if (moved > 6) { goal = clamp(drag.a + dx * .11); glide(); }
});
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (drag && moved > 6 && e.timeStamp - drag.pt < 80) { goal = clamp(goal + drag.v * 16); glide(); } drag = null; });
$('fan').addEventListener('wheel', e => { goal = clamp(goal - (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .05); glide(); }, { passive: true });
$('fan').addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && e.target.dataset.i) { goal = clamp(-(e.target.dataset.i - 10.5) * STEP); glide(); } });
$('fan').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || moved > 6 || S.picks.length > 2 || b.classList.contains('gone')) return;
  const k = S.picks.length, slot = $('slots').children[k].firstChild, to = slot.getBoundingClientRect(), from = b.getBoundingClientRect();
  S.picks.push(S.deck[b.dataset.i]); pickTitle();
  const rot = rotOf(+b.dataset.i), z0 = b.offsetWidth / to.width, f = document.createElement('div'); f.className = 'star fly';
  f.style.cssText = `--w:${to.width}px;left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`;
  document.body.append(f); b.classList.add('gone'); b.disabled = true;
  const dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2;
  const land = () => { slot.className = 'star landed'; f.remove(); if (k === 2) setTimeout(() => S.scene === 'pick' && go('flip'), calm ? 300 : 700); };
  // 곡선을 잘게 나눠 그려서 중간에 속도가 꺾이지 않게 한다
  const path = Array.from({ length: 31 }, (_, n) => {
    const t = n / 30, q = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, up = Math.sin(Math.PI * q);
    return { transform: `translate(${dx * (1 - q) + Math.sign(dx || 1) * up * 18}px,${dy * (1 - q) - up * 34}px) rotate(${rot * (1 - q) - up * Math.sign(dx || 1) * 7}deg) scale(${z0 + (1 - z0) * q + up * .24})` };
  });
  const an = f.animate(path, { duration: calm ? 1 : 820 });
  an.onfinish = land;
});

/* ---------- 해석 조립 ---------- */
const line = (r, k) => { const c = cards[r.cards[k]]; return r.topic === 'gen' ? c.gen[k] : [c.mind, c.love[r.sit], c.key][k]; };
const full = (r, k) => topics[r.topic].lead(r.sit)[k] + line(r, k); // "결정적 순간은 " + "조용한 곳에서 찾아와요. ..."
// 제목은 첫째와 둘째 카드로, 풀이는 세 장 모두로 만든다. 순서만 바뀌어도 결과가 달라진다.
const combo = r => {
  const [x, y, z] = r.cards, love = r.topic === 'love', mix = love ? mixLove : mixGen, tag = id => `<b>${cards[id].ko}</b>`;
  return {
    head: [mix[x][0], `${mix[y][1]} 해`],
    body: [`${tag(x)} 카드를 보니 ${mix[x][2]}`,
      love ? `${tag(y)} 카드를 보면 ${nth(full(r, 1))}` : `2027년에는 ${tag(y)} 카드처럼 ${mix[y][3]}`,
      `${tag(z)} 카드는 ${mix[z].at(-1)}고 조언해요.`]
  };
};
const months = r => r.cards.map(i => cards[i].month);

function flipStep(k) {
  const r = { topic: S.topic, sit: S.sit, cards: S.picks }, pos = topics[S.topic].pos(S.sit), id = S.picks[k];
  $('flipPos').textContent = pos[k]; $('flipAfter').innerHTML = '<p class="hint">카드를 눌러 뒤집어 보세요</p>';
  flippable($('flipCard'), id, `${pos[k]} 카드 뒤집기`, () => {
    $('flipAfter').innerHTML = `${intro(id)}<p class="big-line">${nth(full(r, k))}</p><button class="btn" type="button">${k < 2 ? '다음 카드' : '전체 풀이 보기'}</button>`;
    $('flipAfter').querySelector('button').onclick = () => { if (k < 2) return flipStep(k + 1); S.readings[S.topic] = r; go('result'); };
  });
}

const monthFill = (m, k) => { const c = MC.filter((_, i) => m[i] === k); return c.length ? ` style="background:linear-gradient(90deg,${c.map((x, i) => `${x} ${i * 100 / c.length}% ${(i + 1) * 100 / c.length}%`).join(',')})"` : ''; };
const MC = ['#00d26a', '#fff150', '#ff9cc8'], ML = ['쉬어갈 달', '기회의 달', '결정의 달'];
function drawResult() {
  const r = S.readings[S.topic], t = topics[r.topic], pos = t.pos(r.sit), { head, body } = combo(r), m = months(r), n = esc(S.name);
  const y = yearCard(S.birth), i = r.topic === 'love' ? 1 : 0;
  const mw = ['무리하지 말고 충분히 쉬어가세요', '새로운 일을 시작하기 좋아요', '미뤄둔 결정을 내리기 좋아요'];
  const next = Object.keys(topics).find(k => k !== r.topic);
  $('result').innerHTML = `
  <div class="band bk0 top"><p class="who">${n}님의 2027년 ${t.name}</p><h2>${head.map(h => `<span>${h}</span>`).join(' ')}</h2><div class="trio">${r.cards.map(c => card(c)).join('')}</div><p class="open">${t.open[r.sit]}</p><p class="lead">${body.map(x => `<span>${x}</span>`).join('')}</p></div>
  <div class="band pk"><h3>한 장씩 읽어볼게요</h3>${r.cards.map((c, k) => `<article class="read"><header>${card(c)}<div><span class="lab">${pos[k]}</span><h4>${cards[c].ko}</h4><p>${means(c)}</p></div></header><p class="lead">${sentences(full(r, k))}</p></article>`).join('')}</div>
  <div class="band sk"><h3>내가 타고난 2027년의 카드</h3><article class="read mine"><header>${card(y)}<div><h4>${cards[y].ko}</h4><p>${means(y)}</p></div></header><p class="lead">${sentences(`${cards[y].theme}예요. ${cards[y].year}`)}</p></article></div>
  <div class="band bk0"><h3>기억해 둘 달</h3><ol class="months">${Array.from({ length: 12 }, (_, k) => `<li${monthFill(m, k + 1)}>${k + 1}</li>`).join('')}</ol><ul class="key">${[1, 2, 0].map(k => `<li><i style="background:${MC[k]}"></i><div><b>${m[k]}월, ${ML[k]}</b><span>${mw[k]}</span></div></li>`).join('')}</ul></div>
  <div class="band pk"><div class="todo"><div><span class="lab">하면 좋은 일</span><p>${cards[r.cards[2]].do[i]}</p></div><div><span class="lab">조심할 일</span><p>${cards[r.cards[0]].dont[i]}</p></div></div>
  <div class="end"><button class="btn" id="mkImg" type="button">결과 이미지 만들기</button><button class="btn line" id="other" type="button">${topics[next].name} ${S.readings[next] ? '다시 보기' : '보러 가기'}</button><p class="tiny">타로는 가볍게 즐기고, 중요한 결정은 스스로 내려주세요.</p></div></div>`;
  $('mkImg').onclick = makeImage;
  $('other').onclick = () => { S.topic = next; go(S.readings[next] ? 'result' : 'sit'); };
}

/* ---------- 저장용 이미지 1080 x 1920 ---------- */
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
let blob = null, saver = null;
window.claude?.use?.('downloads').then(d => { saver = d; }).catch(() => {});
async function makeImage() {
  const btn = $('mkImg'); btn.disabled = true; btn.textContent = '그리는 중이에요';
  try {
    const r = S.readings[S.topic], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1920;
    const lines = combo(r).head, head = lines.join(' '), title = `${S.name}님의 ${topics[r.topic].name}`;
    await Promise.all([document.fonts.load('400 90px "Song Myung"', head + title), document.fonts.load('400 300px "Bodoni Moda"', '2027IVX'), document.fonts.load('700 40px Gaegu', 'THE')]).catch(() => {});
    g.fillStyle = '#2447e0'; g.fillRect(0, 0, 1080, 1920); g.textAlign = 'center'; g.fillStyle = '#fff';
    const fit = (txt, font, px, max) => { do { g.font = font.replace('$', px); px -= Math.max(1, px * .03); } while (g.measureText(txt).width > max && px > 8); };
    fit('2027', '400 $px "Bodoni Moda",Didot,serif', 520, 1010); g.fillText('2027', 540, 400);
    let px = 92; do { g.font = `400 ${px}px "Song Myung",serif`; px -= 2; } while (Math.max(...lines.map(l => g.measureText(l).width)) > 940);
    const headFont = g.font;
    // 배경 컨페티: 글자와 카드가 놓일 자리는 비워 둔다
    for (let i = 0, n = 0; i < 900 && n < 105; i++) { const x = Math.random() * 1080, y = Math.random() * 1920; if (y > 1320 && y < 1790 && x > 60 && x < 1020) continue; n++; piece(g, pickShape(Math.random()), x, y, Math.random() * 6, 1.65, pickColor()); }
    const place = [[215, 960, -.13], [865, 960, .13], [540, 905, 0]];
    for (const [k, id] of [[0, r.cards[0]], [1, r.cards[2]], [2, r.cards[1]]]) {
      const im = await loadImg('data:image/svg+xml,' + encodeURIComponent(Art.svg(id).replace('<svg ', '<svg width="400" height="680" '))), [x, y, a] = place[k];
      g.save(); g.translate(x, y); g.rotate(a); g.scale(1.92, 1.92); g.translate(-100, -170);
      g.beginPath(); g.roundRect(0, 0, 200, 340, 14); g.fillStyle = '#fff'; g.shadowColor = '#0a104080'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#1d121440'; g.lineWidth = 1; g.stroke(); g.drawImage(im, 0, 0, 200, 340);
      g.fillStyle = Art.INK; g.font = '400 18px "Bodoni Moda",serif'; g.fillText(Art.ROMAN[id], 100, 27); fit(cards[id].en, '700 $px Gaegu,sans-serif', 21, 134); g.fillText(cards[id].en, 100, 312); g.restore();
    }
    g.fillStyle = '#fff'; g.font = headFont; const y0 = 1500; lines.forEach((l, i) => g.fillText(l, 540, y0 + i * 118));
    g.fillStyle = '#fff150'; g.font = '400 50px "Song Myung",serif'; g.fillText(title, 540, y0 + lines.length * 118 + 10);
    blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    URL.revokeObjectURL($('shareImg').src); $('shareImg').src = URL.createObjectURL(blob); $('shareImg').alt = `${title}: ${head}`;
    $('saveBtn').textContent = '이미지 저장'; $('saveBtn').hidden = !saver && self !== top; $('share').showModal();
  } finally { btn.disabled = false; btn.textContent = '결과 이미지 만들기'; }
}
$('saveBtn').onclick = async () => {
  const filename = 'confetti-tarot-2027.png';
  try {
    if (saver) await saver.save({ filename, data: blob });
    else {
      const file = new File([blob], filename, { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else { const a = document.createElement('a'); a.href = $('shareImg').src; a.download = filename; a.click(); }
    }
  } catch { $('saveBtn').textContent = '저장하지 못했어요. 다시 시도하기'; }
};
$('closeShare').onclick = () => $('share').close();

/* ---------- 시작 ---------- */
$('heroCard').innerHTML = card(17) + card(6, true);
size();
const start = d => {
  if (d?.name) { Object.assign(S, d); $('nameInput').value = S.name; if (valid(S.birth || '')) { $('birthInput').value = S.birth; readBirth(); } }
  const safe = !S.birth ? (S.name ? 'birth' : 'intro') : S.scene === 'result' && S.readings[S.topic] ? 'result' : ['name', 'birth', 'year'].includes(S.scene) ? S.scene : S.scene === 'intro' ? 'intro' : 'topic';
  go(safe);
};
window.claude?.hot?.snapshot?.(() => ({ name: S.name, birth: S.birth, topic: S.topic, sit: S.sit, readings: S.readings, scene: S.scene }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start({});
}
