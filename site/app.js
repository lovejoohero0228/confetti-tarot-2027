{
const $ = id => document.getElementById(id);
const { cards, mixGen, love, signs, topics } = Content;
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

const card = (id, down) => `<div class="card${down ? ' down' : ''}"><div class="in"><div class="face">${Art.svg(id)}<em class="${cards[id].en.length > 13 ? 's' : ''}">${cards[id].en}</em></div><div class="face bk"></div></div></div>`;

/* ---------- 컨페티 ---------- */
// 뒤쪽 캔버스에는 흩날리는 조각을, 앞쪽 캔버스에는 첫 화면에서 카드가 펼쳐질 때 터지는 조각을 그린다
const cv = $('confetti'), cx = cv.getContext('2d'), fcv = $('front'), fx = fcv.getContext('2d');
let bits = [], pops = [], W = 0, H = 0, ambient = true, ptr = { x: -999, y: -999 }, running = false;
const pickOf = pal => pal[Math.random() * pal.length | 0], pickColor = () => pickOf(COLORS);
const INTRO = Reader.HUES; // 첫 화면은 색을 줄여서 노랑, 캐릭터 색, 연한 파랑만 날린다
const PATHS = SHAPES.map(d => new Path2D(d));
const piece = (g, k, x, y, a, z, c, f = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, k === 3 ? z : z * (.35 + .65 * Math.abs(Math.cos(f)))); if (k === 3) { g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(PATHS[3]); } else { g.fillStyle = c; g.fill(PATHS[k]); } g.restore(); };
const bit = (o = {}) => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: .3 + Math.random() * .5, k: pickShape(Math.random()), a: Math.random() * 7, va: (Math.random() - .5) * .03, f: Math.random() * 6, vf: .015 + Math.random() * .03, z: .5 + Math.random() * .3, c: pickColor(), base: .3 + Math.random() * .5, ...o });
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; for (const [c, g] of [[cv, cx], [fcv, fx]]) { c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); } if (calm) paint(); };
function paint() {
  cx.clearRect(0, 0, W, H); for (const b of bits) piece(cx, b.k, b.x, b.y, b.a, b.z, b.c, b.f);
  fx.clearRect(0, 0, W, H); for (const b of pops) piece(fx, b.k, b.x, b.y, b.a, b.z, b.c, b.f);
}
function tick() {
  for (const b of [...bits, ...pops]) {
    const dx = b.x - ptr.x, dy = b.y - ptr.y, q = dx * dx + dy * dy;
    if (q < 9000) { const m = Math.sqrt(q) || 1, f = (95 - m) / 95 * 1.1; b.vx += dx / m * f; b.vy += dy / m * f; b.va += f * .01; }
    b.vx *= .965; b.vy += ((b.burst ? 3.4 : b.base) - b.vy) * .03; b.x += b.vx + Math.sin(b.a * 2 + b.y * .012) * .3; b.y += b.vy; b.a += b.va; b.f += b.vf;
    if (ambient && !b.burst) { if (b.y > H + 24) { b.y = -24; b.x = Math.random() * W; } if (b.x < -24) b.x = W + 20; if (b.x > W + 24) b.x = -20; }
  }
  bits = bits.filter(b => b.y < H + 30); pops = pops.filter(b => b.y < H + 30);
  paint();
  if (bits.length || pops.length) requestAnimationFrame(tick); else running = false;
}
const run = () => { if (calm) return paint(); if (!running && (bits.length || pops.length)) { running = true; requestAnimationFrame(tick); } };
const setAmbient = on => {
  ambient = on;
  if (on) { bits = Array.from({ length: Math.min(200, W * H / 3600 | 0) }, () => bit({ c: pickOf(INTRO) })); }
  else if (calm) bits = []; else bits.forEach(b => { b.burst = 1; });
  run();
};
const blast = (n, x, y, wide) => Array.from({ length: n }, () => { const a = wide ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - .5) * 2.3, v = 4 + Math.random() * 17; return bit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (wide ? 7 : 5), va: (Math.random() - .5) * .3, vf: .08 + Math.random() * .12, burst: 1 }); });
const burst = (n = 90, x = W / 2, y = H * .42) => { if (calm) return; bits.push(...blast(n, x, y, true)); run(); };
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
  if (id === 'intro') setAmbient(true); else if (ambient) { setAmbient(false); pops = []; }
  if (enter[id]) enter[id]();
  const h = $(id).querySelector('h2'); if (h && !same) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
$('result').addEventListener('scroll', () => $('back').classList.toggle('away', S.scene === 'result' && $('result').scrollTop > 60), { passive: true });
/* ---------- 첫 화면: 수정구슬 속으로 들어가며 다음 화면으로 ---------- */
$('hero').innerHTML = Reader.svg(cards);
$('lens').innerHTML = Reader.lens();
let moving = false;
// 카메라가 구슬로 다가간다. 화면 전체는 구슬을 중심으로 커지고, 구슬만은 흐려지지 않게 큰 그림을 줄였다가 키운다.
// 배율을 지수로 키워야 일정하게 다가가는 것처럼 보인다
function dive(back, duration, done) {
  const z = Math.min(W / 390, H / 780), x = W / 2, y = H - (780 - Reader.BALL.y) * z, r = Reader.BALL.r * z, full = Math.hypot(W / 2, y) / (r * .93), size = Reader.BOX * 2 * z * full;
  const N = 30, opt = { duration, fill: 'both', direction: back ? 'reverse' : 'normal' }, all = [];
  const play = (el, at) => all.push(el.animate(Array.from({ length: N + 1 }, (_, i) => at(i / N)), opt));
  const zoom = (q, k = 1) => full ** (q ** 1.7 * k);
  Object.assign($('lens').style, { width: size + 'px', height: size + 'px', left: x - size / 2 + 'px', top: y - size / 2 + 'px' });
  moving = true; document.body.classList.add('dive');
  for (const [el, k] of [[$('intro'), 1], [cv, .8], [fcv, 1.12]]) { el.style.transformOrigin = `${x}px ${y}px`; play(el, q => ({ transform: `scale(${zoom(q, k)}) rotate(${-7 * q * q}deg)` })); }
  play($('lens'), q => ({ transform: `scale(${zoom(q) / full})`, opacity: Math.min(1, q * 8) }));
  $('lens').querySelectorAll('.ring').forEach((el, i) => play(el, q => { const p = Math.max(0, Math.min(1, (q - .16 - i * .15) / .5)); return { transform: `scale(${p ** 1.5 * 1.15})`, opacity: p && p < 1 ? Math.sin(p * Math.PI) ** .6 : 0 }; }));
  play($('lens').querySelector('.core'), q => ({ transform: `rotate(${q * 120}deg) scale(${1 + q * .5})`, opacity: Math.max(0, 1 - Math.max(0, q - .45) / .35) }));
  all[0].onfinish = () => { done?.(); document.body.classList.remove('dive'); all.forEach(a => a.cancel()); moving = false; };
}
// 구슬 속 노란빛이 화면을 다 덮은 동안 뒤에서 바탕색을 바로 바꾼다
const swap = id => { document.body.style.transition = 'none'; go(id); document.body.offsetWidth; document.body.style.transition = ''; };
function sunrise() {
  if (moving) return; if (calm) return go('name');
  document.body.classList.add('rising'); // 첫 화면으로 돌아올 때 푼다. 여기서 풀면 사라지는 중인 첫 화면이 잠깐 다시 보인다
  dive(false, 1250, () => { bits = []; pops = []; paint(); swap('name'); });
}
// 이름 화면에서 돌아오면 반대로 구슬 밖으로 빠져나온다
function sunset() {
  if (moving) return; if (calm) return go('intro');
  document.body.classList.add('setting'); dive(true, 950, () => document.body.classList.remove('setting')); swap('intro');
}
$('startBtn').onclick = sunrise;
$('back').onclick = () => S.scene === 'name' ? sunset() : PREV[S.scene] && go(PREV[S.scene]);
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
// 글자를 넣을 때마다 가운데에서부터 컨페티가 둥글게 피어난다
const petals = Array.from({ length: 27 }, (_, i) => { const a = i * 2.39996, r = 16.5 * Math.sqrt(i); return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r]; });
const PETAL = COLORS.filter(c => c !== '#fff150'); // 바탕과 비슷한 노랑은 뺀다
const cleanName = () => { const v = $('nameInput').value.trim(); return v.length > 1 ? v.replace(/님$/, '') : v; };
let stamps = 0;
const readName = () => {
  const el = $('nameInput'), v = cleanName(); el.style.fontSize = v ? `min(72px,${Math.min(16.5, 88 / el.value.length)}cqw)` : '';
  $('nameNext').disabled = !v;
  if (!v) { stamps = 0; $('nameArt').innerHTML = ''; $('nameMsg').textContent = ''; return; }
  if (!$('nameArt').firstChild) $('nameArt').innerHTML = '<svg viewBox="0 0 200 200"><g></g></svg>';
  const g = $('nameArt').querySelector('g');
  for (const to = Math.min(petals.length, stamps + 3); stamps < to; stamps++) { const [x, y] = petals[stamps], k = [0, 0, 1, 0, 2, 0, 3][stamps % 7], c = PETAL[stamps * 3 % PETAL.length]; g.insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y}) rotate(${stamps * 47}) scale(.86)"><path class="stamp" d="${SHAPES[k]}" ${k === 3 ? `fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"` : `fill="${c}"`}/></g>`); }
  $('nameMsg').innerHTML = `<b>${esc(v)}님, 반가워요</b>AI가 새해 운세를 봐드릴게요.`;
};
$('nameInput').addEventListener('input', readName);
$('nameForm').onsubmit = e => { e.preventDefault(); const v = cleanName(); if (!v) return; S.name = v; $('nameInput').blur(); go('birth'); };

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
  intro() {
    document.body.classList.remove('rising');
    $('hero').classList.remove('open'); if (moving) return; // 빛이 구슬로 모이며 돌아올 때는 그림이 이미 제자리에 있어야 한다
    $('hero').offsetWidth; $('hero').classList.add('open'); if (calm) return;
    setTimeout(() => { if (S.scene === 'intro' && !document.body.classList.contains('rising')) { pops = blast(80, W / 2, H - 250 * Math.min(W / 390, H / 780)).map(b => ({ ...b, c: pickOf(INTRO) })); run(); } }, 700);
  },
  name() { $('nameInput').value = S.name || $('nameInput').value; if (!stamps) readName(); },
  year() {
    $('year').classList.remove('unfold', 'met');
    const id = yearCard(S.birth), b = birthCard(S.birth);
    $('yearTitle').textContent = `${S.name}님의 2027년 카드`;
    $('yearAfter').innerHTML = `<p class="hint">${+S.birth.slice(4, 6)}월 ${+S.birth.slice(6)}일에 태어난 ${signOf(S.birth)[0]},<br>${esc(S.name)}님의 새해를 함께할 카드예요.<br>눌러서 만나보세요.</p>`;
    flippable($('yearCard'), id, '내 2027년 카드 뒤집기', () => {
      const r = $('yearCard').getBoundingClientRect(); burst(60, r.x + r.width / 2, r.y + r.height / 2);
      $('year').classList.add('met'); // 설명이 나오면서 카드가 위로 올라간다
      $('yearAfter').innerHTML = `${intro(id)}<p>2027년은 ${cards[id].theme}예요.</p><div class="birth"><button type="button" id="birthToggle" aria-expanded="false" aria-controls="born">내가 타고난 탄생 카드는 뭘까?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button><div class="fold" id="born" inert><div><div class="born">${card(b)}<div><b>${cards[b].ko}</b><p>${cards[b].birth}</p></div></div></div></div></div><button class="btn" data-go="topic" type="button">운세 고르러 가기</button>`;
      $('birthToggle').onclick = () => { const on = $('year').classList.toggle('unfold'); $('birthToggle').setAttribute('aria-expanded', String(on)); $('born').inert = !on; };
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
    $('shuffleMsg').innerHTML = '누르고 있으면 카드가 섞여요.<br>순서는 AI도 몰라요.';
    $('pile').innerHTML = '<div class="star"></div>'.repeat(11); spread(0);
  },
  pick() {
    S.picks = []; const pos = topics[S.topic].pos(S.sit);
    $('slots').innerHTML = pos.map(p => `<div><i></i>${p}</div>`).join('');
    $('fan').innerHTML = S.deck.map((_, i) => `<button class="star" type="button" data-i="${i}" aria-label="${i + 1}번째 카드"></button>`).join('');
    angle = goal = 0; opened = calm ? 1 : 0; turn(); glide(); pickTitle();
  },
  flip() { drawRows(); },
  // 결과를 바로 펼치지 않고, 2027이 차오르는 4초를 둔다. 아래 문구를 읽을 수 있는 길이다
  wait() {
    $('waitTitle').innerHTML = `AI가 ${esc(S.name)}님의<br>${topics[S.topic].name}을 해석하고 있어요`;
    setTimeout(() => S.scene === 'wait' && go('result'), 3900);
  },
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
// 몇 번째로 무슨 카드를 고르는지, 마음속으로 무엇을 물을지 알려준다
const pickTitle = () => {
  const t = topics[S.topic], k = S.picks.length;
  $('pickTitle').innerHTML = k < 3 ? `<p class="nth">총 세 장 중 ${['첫', '두', '세'][k]} 번째 카드</p><h2>${t.pos(S.sit)[k]}</h2><p class="think">“${t.think(S.sit)[k]}”<br>하고 마음속으로 물으며 골라주세요.</p>` : '<h2>세 장을 다 골랐어요</h2><p class="think">이제 2027년 운세를 한 장씩 열어볼게요.</p>';
  [...$('slots').children].forEach((d, i) => d.classList.toggle('now', i === k));
};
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
const line = (r, k) => { const c = cards[r.cards[k]]; return r.topic === 'gen' ? c.gen[k] : [love(r.cards[0], 'mind', r.sit), c.love[r.sit], love(r.cards[2], 'key', r.sit)][k]; };
const full = (r, k) => topics[r.topic].lead(r.sit)[k] + line(r, k); // "결정적 순간은 " + "조용한 곳에서 찾아와요. ..."
// 제목(별명과 이어지는 두 문장)은 둘째 카드 하나로 lines.js에서, 전체 풀이는 세 장 모두로 만든다. 순서만 바뀌어도 결과가 달라진다.
const combo = r => {
  const [x, y, z] = r.cards, tag = id => `<b>${cards[id].ko}</b>`, of = (id, key) => love(id, key, r.sit), { name, why } = Lines.get(r);
  return { head: name, why, body: r.topic === 'love'
    ? [`${tag(x)} 카드를 보니 ${of(x, 'was')}`, `${tag(y)} 카드를 보면 ${nth(full(r, 1))}`, `${tag(z)} 카드는 ${of(z, 'tip')}고 조언해요.`]
    : [`${tag(x)} 카드를 보니 ${topics.gen.past[r.sit]}${mixGen[x][0]}`, `2027년에는 ${tag(y)} 카드처럼 ${mixGen[y][1]}`, `${tag(z)} 카드는 ${mixGen[z][2]}고 조언해요.`] };
};
// 제목 앞에 붙는 말. "2027년의 지은님은 / 기회가 제 발로 오는 행운아"
const labelOf = r => r.topic === 'gen' ? `2027년의 ${S.name}님은` : `${S.name}님의 2027년 사랑은`;
// 별자리가 같은 카드끼리는 달이 겹친다. 별자리는 앞달에 시작하므로, 겹치면 뒤에 뽑은 카드를 앞달로 옮긴다
const months = r => r.cards.reduce((m, i) => { let k = cards[i].month; while (m.includes(k)) k = k === 1 ? 12 : k - 1; return [...m, k]; }, []);

/* ---------- AI의 풀이 ---------- */
// 풀이는 AI가 미리 써서 content.js에 담아둔 문구다. 실행 중에는 AI를 부르지 않는다.
const mark = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${Art.star(0, 0, 11, 4.4, 8)}"/></svg>`;
const BY = `<span class="by">${mark}AI의 풀이</span>`;
document.querySelectorAll('.hi').forEach(p => p.insertAdjacentHTML('afterbegin', mark));
const sitOf = r => topics[r.topic].sits.find(s => s[0] === r.sit)[1];

/* ---------- 이어서 대화할 프롬프트 ---------- */
// 프롬프트는 하나다. 화면에서 본 풀이를 빠짐없이 넘겨서, AI가 같은 상담을 이어가게 한다.
const advice = r => r.topic === 'love' ? [love(r.cards[2], 'todo', r.sit), love(r.cards[0], 'dont', r.sit)] : [cards[r.cards[2]].do[0], cards[r.cards[0]].dont[0]];
const told = r => {
  const t = topics[r.topic], { head, why, body } = combo(r), mw = t.month(r.sit), m = months(r), [good, bad] = advice(r);
  return `[컨페티 타로에서 받은 2027년 ${t.name}]
- 한 줄 결과: ${labelOf(r)} "${head.join(' ')}"
- 한 줄 결과의 뜻: ${why.join(' ')}
- ${t.ask} ${sitOf(r)}
- 전체 풀이: ${t.open[r.sit]} ${body.join(' ').replace(/<[^>]+>/g, '')}
${t.pos(r.sit).map((p, k) => `- ${p}: ${cards[r.cards[k]].ko} (${cards[r.cards[k]].kw})\n  ${full(r, k)}\n${Details.of(r, k).map(([h, x]) => `  ${h}: ${x}`).join('\n')}`).join('\n')}
${ML.map((l, k) => `- ${l}, ${m[k]}월: ${mw[k]}`).join('\n')}
- 하면 좋은 일: ${good}
- 조심할 일: ${bad}
- 마지막 조언: ${t.care[r.sit]}`;
};
const promptOf = r => {
  const t = topics[r.topic], other = S.readings[Object.keys(topics).find(k => k !== r.topic)], y = cards[yearCard(S.birth)];
  return `나는 방금 '컨페티 타로'에서 2027년 ${t.name}을 봤어. 아래가 내가 뽑은 카드와 받은 풀이 전체야. 너는 이 풀이를 해준 타로 상담사야. 처음 만난 것처럼 새로 시작하지 말고, 하던 상담을 그대로 이어서 더 깊이 풀어줘.

${told(r)}
${other ? `\n${told(other)}\n` : ''}
[나에 대해]
- 이름: ${S.name} (답할 때 "${S.name}님"이라고 불러줘)
- 별자리: ${signOf(S.birth)[0]}
- 2027년의 카드: ${y.ko} (${y.kw})
  ${y.theme}예요. ${y.year}

[첫 답장: 심층 풀이]
나에게 질문부터 하지 말고, 아래 틀을 마크다운 그대로 채워서 자세히 써줘. 제목, 인용, 굵은 글씨, 구분선, 표가 화면에 보이게 하고, 전체를 코드 블록으로 감싸지는 마. 괄호는 무엇을 쓸지 알려주는 안내니까 답에는 남기지 마. 전체 길이는 1,500자에서 1,800자 사이로 해줘.

# 🔮 ${S.name}님의 2027년 ${t.name}, 더 깊이 보기

(한 줄 결과와 세 카드 이름을 말하면서, 컨페티 타로에서 본 풀이에 이어 더 깊이 본다고 한두 문장으로 인사)

> **(세 장을 이어 보고 새로 알게 된 가장 중요한 점 한 문장)**

---

## 🃏 카드 한 장씩 더 깊이

${t.pos(r.sit).map((p, k) => `### ${k + 1}. ${p}: ${cards[r.cards[k]].ko}

**(이 카드의 결론 한 줄. 비유 없이, 이 줄만 읽어도 무슨 뜻인지 알 수 있게)**

${k ? '(위와 같은 방식으로, 시작하는 말은 다르게)' : '(받은 풀이에서 한 걸음 더 들어가기. 왜 그런지 카드 그림에서 이유를 찾고, 2027년에 어떤 장면으로 나타날지 서너 문장. 두 문단으로 나누기)'}

👉 **해볼 일:** (그 장면에서 할 수 있는 일 한 문장. 받은 풀이에 있는 조언과 다른 것으로)`).join('\n\n')}

---

## 🔗 세 장을 이어보면

${r.cards.map(c => `**${cards[c].ko}** (한두 단어)`).join(' → ')}

(첫 번째 카드의 일이 두 번째, 세 번째 카드의 일로 어떻게 이어지는지 실제 생활에서 일어나는 순서대로. 인용에 쓴 중요한 점이 왜 나왔는지도. 받은 풀이에는 없던 이야기로)

---

## 💬 가장 궁금한 질문

${t.wonder(r.sit).map(q => `### ${q}

**(질문에 대한 답 한 문장)** (카드로 본 이유 한두 문장. 앞에서 한 말을 되풀이하지 말고 새로운 내용으로)`).join('\n\n')}

---

## 📅 기억할 달

| 달 | 어떤 달 | 할 일 |
|---|---|---|
${months(r).map((m, k) => [m, ML[k]]).sort((a, b) => a[0] - b[0]).map(([m, l]) => `| **${m}월** | ${l} | (내 상황과 앞에서 말한 장면에 이어지고, 바로 해볼 수 있는 일을 짧게) |`).join('\n')}

---

## ✨ 이어서 물어볼 질문

(이 풀이에서 더 궁금해질 만한 질문 세 개를 번호 목록으로. 끝에 번호만 보내도 되고, 내 고민을 편하게 적어도 된다고 알려주기)

[틀은 여기까지. 아래는 답에 쓰지 말고 지켜줄 내용이야]

[그다음부터]
- 어떤 질문을 해도 새 카드는 뽑지 마. 내가 이미 뽑은 카드와 2027년의 카드, 기억할 달을 근거로 답해줘. 다른 주제를 물어봐도 이 카드들이 그 주제에서는 무슨 뜻인지 풀어줘. 내가 새로 뽑아달라고 하면 이미 나온 카드로 보겠다고 한마디만 하고 바로 답해줘.
- 언제가 좋은지 물어보면 기억할 달 중에서 골라 답하고, 왜 그때인지 카드로 설명해줘. 새로 시작하거나 사람을 만나는 일은 기회의 달, 마음을 정하거나 전하는 일은 결정의 달로 봐줘.
- 내가 물어보면 답부터 해줘. 내 상황을 꼭 알아야 할 때만 끝에 질문을 하나 덧붙여줘.
- 답의 첫 문장에 결론을 굵게 써줘. 답이 길어지면 소제목으로 나누고, 선택을 비교할 때는 표로 보여줘. 짧은 답에는 꾸밈을 넣지 마.
- 내가 들려준 이야기를 기억하고, 처음 뽑은 카드와 이어서 풀어줘.
- 고민되는 선택이 있으면 이미 뽑은 카드를 바탕으로 선택지마다 얻는 것과 감수할 것을 비교해 줘. 결정은 내가 할게.
${r.topic === 'gen' ? '- 새해 목표나 하고 싶은 일을 말하면 기억할 달에 맞춰 달마다 할 일로 나누고, 표로 된 2027년 계획을 만들어줘. 이번 주에 바로 할 일 하나도 정해줘.' : '- 누군가에게 할 말이 고민이면 보낼 말을 세 가지로 써주고, 내가 원하면 상대방 역할을 맡아 연습해 줘.'}

[지켜줄 것]
- 받은 풀이와 어긋나는 말은 하지 마. 받은 풀이에 있는 조언은 표현만 바꿔서 다시 쓰지도 마.
- 친한 사람이 옆에서 말해주듯 써줘. 명언처럼 멋을 부린 문장보다 한 번 읽고 바로 이해되는 문장이 좋아. 카드 그림 이야기를 했으면 그게 내 생활에서 무슨 뜻인지 바로 이어서 말해줘.
- 누구에게나 맞는 말 대신, 내 카드와 상황에서만 나올 수 있는 이야기를 해줘. 내 직업이나 가족처럼 모르는 일은 지어내지 말고 "~라면"으로 말해줘.
- 2027년의 카드는 "올해의 카드"라고 하지 말고 "2027년의 카드"라고 불러줘.
- 쉬운 한국어 해요체로, 휴대폰에서 읽기 좋게 한 문단은 세 문장을 넘기지 마. 이모지는 틀에 있는 것만 쓰고, 굵은 글씨는 꼭 기억할 말에만 써줘.
- "앞에서 ~라고 했는데" 같은 말은 한 번만 써줘.
- 앞일이나 다른 사람의 마음은 단정하지 말고 카드로 본 가능성으로 말해줘. 겁주는 말은 하지 마. 내가 건강, 법, 투자를 직접 물어보면 전문가와 상의하라고도 알려줘.

이제 [첫 답장]을 써줘.`;
};
async function copyPrompt() {
  const el = $('prompt'); let ok = false;
  try { await navigator.clipboard.writeText(el.value); ok = true; } catch { el.focus(); el.select(); try { ok = document.execCommand('copy'); } catch {} }
  $('copy').textContent = ok ? '복사했어요' : '프롬프트 복사';
  $('copyMsg').textContent = ok ? '' : '자동으로 복사하지 못했어요. 선택된 글을 직접 복사해 주세요.';
}

/* ---------- 세 장 열어보기 ---------- */
// 세 장이 세로로 놓여 있고, 누른 카드가 앞으로 다가오며 뒤집힌다. 다시 누르면 제자리로 돌아간다.
// 여기서는 어떤 카드인지만 알려주고, 해석은 결과 화면에서 한 번에 보여준다.
let zoomed = false;
const rowText = (k, open) => { const id = S.picks[k]; return `<span class="lab">${topics[S.topic].pos(S.sit)[k]}</span>${open ? `<b>${cards[id].ko}</b><span class="mean">${means(id)}</span>` : '<span class="mean">눌러서 열어보기</span>'}`; };
function drawRows() {
  zoomed = false; $('flip').classList.remove('zooming'); $('zoom').hidden = true; $('rows').inert = false;
  $('rows').innerHTML = S.picks.map((id, k) => `<button type="button" data-row="${k}">${card(id, true)}<span class="txt">${rowText(k)}</span></button>`).join('');
  $('flipDone').innerHTML = '';
}
// 큰 카드를 작은 카드 자리에 겹쳐 놓는 변형값
const over = (small, big) => { const a = small.getBoundingClientRect(), b = big.getBoundingClientRect(); return `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width})`; };
function openRow(row) {
  if (zoomed) return; zoomed = true;
  const k = +row.dataset.row, id = S.picks[k], small = row.querySelector('.card'), first = small.classList.contains('down'), z = $('zoom');
  z.innerHTML = `<span class="lab">${topics[S.topic].pos(S.sit)[k]}</span>${card(id, first)}<div class="zt">${intro(id)}<p class="tiny">누르면 돌아가요</p></div>`;
  z.hidden = false; z.setAttribute('aria-label', `${topics[S.topic].pos(S.sit)[k]}, ${cards[id].ko}. 누르면 세 장 보기로 돌아가요`);
  const big = z.querySelector('.card'), from = over(small, big);
  small.style.visibility = 'hidden'; $('rows').inert = true; $('flip').classList.add('zooming'); z.focus({ preventScroll: true });
  if (!calm) big.animate([{ transform: from, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: 'translateY(-3%) scale(1.06)', offset: .68, easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'none' }], { duration: first ? 1050 : 620 });
  if (first) { big.offsetWidth; big.classList.add('shine'); big.classList.remove('down'); }
  let ready = false; setTimeout(() => { ready = true; z.classList.add('ready'); }, calm ? 0 : first ? 700 : 320);
  z.onclick = () => {
    if (!ready) return; ready = false; z.classList.remove('ready');
    small.classList.remove('down'); row.classList.add('open'); row.querySelector('.txt').innerHTML = rowText(k, true);
    $('flip').classList.remove('zooming'); z.style.setProperty('--k', big.offsetWidth / small.offsetWidth); z.classList.add('back');
    const land = () => {
      z.hidden = true; z.innerHTML = ''; z.classList.remove('back'); $('rows').inert = false; zoomed = false; row.focus({ preventScroll: true });
      if ($('rows').querySelectorAll('.open').length === 3 && !$('flipDone').firstChild) {
        $('flipDone').innerHTML = '<button class="btn" type="button">AI의 전체 풀이 보기</button>';
        $('flipDone').firstChild.onclick = () => { S.readings[S.topic] = { topic: S.topic, sit: S.sit, cards: S.picks }; go('wait'); };
      }
    };
    if (calm) { small.style.visibility = ''; land(); } else big.animate([{ transform: 'none' }, { transform: over(small, big) }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => {
      // 똑같이 겹친 작은 카드를 먼저 보여준 다음 큰 카드를 지워서 바뀌는 순간이 보이지 않게 한다
      small.style.visibility = ''; big.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).onfinish = land;
    };
  };
}
$('rows').onclick = e => { const row = e.target.closest('[data-row]'); if (row) openRow(row); };

const monthFill = (m, k) => m.includes(k) ? ` style="background:${MC[m.indexOf(k)]}"` : '';
const MC = ['#00d26a', '#fff150', '#ff9cc8'], ML = ['쉬어갈 달', '기회의 달', '결정의 달'];
function drawResult() {
  const r = S.readings[S.topic], t = topics[r.topic], pos = t.pos(r.sit), { head, why, body } = combo(r), m = months(r), n = esc(S.name);
  const y = yearCard(S.birth), mw = t.month(r.sit);
  const [good, bad] = advice(r), [ask, goal, at] = t.talk(r.sit), wonder = t.wonder(r.sit);
  const next = Object.keys(topics).find(k => k !== r.topic);
  // 예시의 답도 실제 결과를 쓴다. 달과 카드는 "기억해 둘 달"과 같은 자리에서 가져온다
  const chat = `<p>${ask}</p><p class="ai">${mark}타로 결과에 따르면, ${goal} 좋은 시기는 ${ML[at]}인 ${m[at]}월이에요. ${cards[r.cards[at]].ko} 카드를 보면 ……</p>`;
  $('result').innerHTML = `
  <div class="band bk0 top"><p class="who">${esc(labelOf(r))}</p><h2>${head.map(h => `<span>${h}</span>`).join('<br>')}</h2><p class="why">${why.map(w => `<span>${w}</span>`).join(' ')}</p><div class="trio">${r.cards.map(c => card(c)).join('')}</div><div id="letter">${BY}<p class="open">${t.open[r.sit]}</p><p class="lead">${body.map(x => `<span>${x}</span>`).join('')}</p></div></div>
  <div class="band pk"><h3>한 장씩 읽어볼게요</h3>${r.cards.map((c, k) => `<article class="read"><header>${card(c)}<div><span class="lab">${pos[k]}</span><h4>${cards[c].ko}</h4><p>${means(c)}</p></div></header><p class="lead">${sentences(full(r, k))}</p>${Details.of(r, k).map(([h, x]) => `<h5>${h}</h5><p>${x}</p>`).join('')}</article>`).join('')}</div>
  <div class="band sk"><h3>내가 타고난 2027년의 카드</h3><article class="read mine"><header>${card(y)}<div><h4>${cards[y].ko}</h4><p>${means(y)}</p></div></header><p class="lead">${sentences(`${cards[y].theme}예요. ${cards[y].year}`)}</p></article></div>
  <div class="band bk0"><h3>기억해 둘 달</h3><ol class="months">${Array.from({ length: 12 }, (_, k) => `<li${monthFill(m, k + 1)}>${k + 1}</li>`).join('')}</ol><ul class="key">${[1, 2, 0].map(k => `<li><i style="background:${MC[k]}"></i><div><b>${m[k]}월, ${ML[k]}</b><span>${mw[k]}</span></div></li>`).join('')}</ul></div>
  <div class="band pk"><h3>${t.to[r.sit]}<br>${n}님에게</h3><p class="care">${t.care[r.sit]}</p><div class="todo"><div><span class="lab">하면 좋은 일</span><p>${good}</p></div><div><span class="lab">조심할 일</span><p>${bad}</p></div></div></div>
  <div class="band sk more"><h3>내가 뽑은 카드로<br>AI와 상담 이어가기</h3><p>프롬프트를 복사해서 평소 쓰는 AI에 붙여넣어 보세요. 지금 본 결과에 이어서 더 깊은 풀이를 바로 보여주고, 궁금한 점도 상담해줘요.</p>
  ${Preview(r.cards, wonder[0], r.topic, chat)}
  <h4>AI 채팅창에 붙여넣으면<br>바로 이어서 대화할 수 있어요</h4>
  <textarea id="prompt" readonly rows="4" aria-label="복사할 프롬프트"></textarea>
  <button class="btn" id="copy" type="button">프롬프트 복사</button><p id="copyMsg" role="status"></p></div>
  <div class="band bk0"><div class="end"><button class="btn" id="mkImg" type="button">스토리로 결과 공유하기</button><button class="btn line" id="other" type="button">${topics[next].name} ${S.readings[next] ? '다시 보기' : '보러 가기'}</button><p class="tiny">타로는 가볍게 즐겨주세요.<br>Claude Opus 5.6 모델이 운세를 풀이했어요.</p></div></div>`;
  $('prompt').value = promptOf(r);
  $('copy').onclick = copyPrompt;
  $('mkImg').onclick = makeImage;
  $('other').onclick = () => { S.topic = next; go(S.readings[next] ? 'result' : 'sit'); };
}

/* ---------- 저장용 이미지 1080 x 1920 ---------- */
let blob = null, saver = null;
window.claude?.use?.('downloads').then(d => { saver = d; }).catch(() => {});
async function makeImage() {
  const btn = $('mkImg'); btn.disabled = true; btn.textContent = '그리는 중이에요';
  try {
    const r = S.readings[S.topic], { head, why } = combo(r), label = labelOf(r), c = await Share.draw({ cards: r.cards, label, name: head, why });
    blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    URL.revokeObjectURL($('shareImg').src); $('shareImg').src = URL.createObjectURL(blob); $('shareImg').alt = `${label} ${head.join(' ')}. ${why.join(' ')}`;
    $('saveBtn').textContent = '이미지 저장'; $('saveBtn').hidden = !saver && self !== top; $('share').showModal();
  } finally { btn.disabled = false; btn.textContent = '스토리로 결과 공유하기'; }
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
size();
const start = d => {
  if (d?.name) { Object.assign(S, d); $('nameInput').value = S.name; if (valid(S.birth || '')) { $('birthInput').value = S.birth; readBirth(); } }
  const safe = !S.birth ? (S.name ? 'birth' : 'intro') : ['wait', 'result'].includes(S.scene) && S.readings[S.topic] ? 'result' : ['name', 'birth', 'year'].includes(S.scene) ? S.scene : S.scene === 'intro' ? 'intro' : 'topic';
  go(safe);
};
window.claude?.hot?.snapshot?.(() => ({ name: S.name, birth: S.birth, topic: S.topic, sit: S.sit, readings: S.readings, scene: S.scene }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start({});
}
