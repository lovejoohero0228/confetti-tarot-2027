// 첫 화면 그림: 테이블 뒤에 앉은 AI, 가운데 수정구슬, 테이블 위에 펼친 카드. 좌표계 390 x 780
const Reader = (() => {
  const h = Art.hand, INK = Art.INK, [GREEN, YEL, PINK, SKY, ORANGE] = Art.POP, Y = '#ffe04d', BODY = '#f08a62', f = n => Math.round(n * 10) / 10;
  const C = (x, y, r, q = r) => `M${f(x - r)} ${y}a${r} ${q} 0 1 1 ${2 * r} 0a${r} ${q} 0 1 1 ${-2 * r} 0z`;
  const BALL = { x: 195, y: 530, r: 47 };
  const body = () => {
    const L = [100, 86, 97, 88, 102, 84, 98, 90, 101, 85, 96, 89], N = L.length; let d = '';
    L.forEach((r, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N + (i % 3 - 1) * .04, q = Math.PI / N, p = (t, k) => `${f(Math.cos(t) * k)} ${f(Math.sin(t) * k)}`;
      d += `${i ? 'L' : 'M'}${p(a - q, 50)}L${p(a - .1, r - 4)}Q${p(a, r + 7)} ${p(a + .1, r - 4)}`; });
    return h('o', d + 'z', 3.6, 3, BODY) + `<g class="look"><g class="eye">${h('k', C(-17, -4, 5.6, 9), 1, 2) + h('k', C(17, -4, 5.6, 9), 1, 5)}</g>${h('s', 'M-9 13C-5 21 5 21 9 13', 3.6, 4)}</g><path d="${C(-32, 12, 7, 5)}${C(32, 12, 7, 5)}" fill="#ffb59a"/>`;
  };
  const paw = (x, y, k) => `<g class="paw" style="--k:${k}"><g transform="translate(${x} ${y}) scale(1.45)">${h('o', C(0, 0, 17, 14), 3.6, 3 + k, BODY)}${h('s', 'M-5 2L-5 11M5 2L5 11', 2.6, k)}</g></g>`;
  // 첫 화면의 카드는 노랑, 파랑, 캐릭터 색으로만 칠한다
  const calm = s => s.replaceAll(GREEN, Y).replaceAll(YEL, Y).replaceAll(PINK, BODY).replaceAll(ORANGE, BODY);
  // 카드는 수정구슬을 감싸는 반원으로 펼치고, 테이블 건너편의 AI가 읽는 방향으로 놓는다.
  // 위에서 내려다본 좌표를 테이블 면으로 눕힌 다음 펜으로 긋는다. 그래야 원근이 생겨도 선 굵기가 다른 그림과 같다
  const ids = [16, 10, 3, 8, 17, 19, 6, 18, 0], STEP = 4.7, MID = (ids.length - 1) / 2, R = 400, W = 90, TOP = 642, TILT = 54 * Math.PI / 180, EYE = 500;
  const lay = (x, y) => { const d = y - 600, k = EYE / (EYE - d * Math.sin(TILT)); return [195 + (x - 195) * k, 600 + d * Math.cos(TILT) * k]; };
  const onCard = i => { const a = (MID - i) * STEP * Math.PI / 180, K = W / 200; return (u, v) => { const x = (100 - u) * K, y = R - (v - 170) * K; return lay(195 + x * Math.cos(a) - y * Math.sin(a), TOP - R + x * Math.sin(a) + y * Math.cos(a)); }; };
  const poly = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L');
  const EDGE = [[178, 22, -90], [178, 318, 0], [22, 318, 90], [22, 22, 180]].flatMap(([x, y, t]) => [0, 30, 60, 90].map(q => { const r = (t + q) * Math.PI / 180; return [x + Math.cos(r) * 22, y + Math.sin(r) * 22]; }));
  const NAME = Array.from({ length: 25 }, (_, i) => [58 + i * 3.5, 304 + Math.sin(i * 1.15) * 7]); // 카드 이름은 글씨처럼 보이는 낙서로
  const spread = () => ids.map((id, i) => {
    const at = onCard(i), art = calm(Art.svg(id).split('<g transform="translate(6 4) scale(.94)">')[1]);
    const pic = [...art.matchAll(/<path fill="([^"]+)"[^>]*? d="M([^"z]+)z?"/g)].map(([, c, d]) => { const p = poly(d.split('L').map(q => { const [x, y] = q.split(' ').map(Number); return at(100 + (x - 100) * 1.06, 152 + (y - 160) * 1.06); })); return `<path d="${p}z" fill="${c}"${c === INK ? ` stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"` : ''}/>`; }).join('');
    return `<g class="lay" style="--i:${i};--x:${(MID - i) * 34}px"><path d="${poly(EDGE.map(p => at(...p)).map(([x, y]) => [x, y + 6]))}z" fill="var(--shade)"/>${h('o', poly(EDGE.map(p => at(...p))) + 'z', 4.4, i * 1.7 + 1, '#fff')}${pic}${h('s', poly(NAME.map(p => at(...p))), 2.2, i)}</g>`;
  }).join('');
  const orb = () => h('o', C(BALL.x, BALL.y, BALL.r), 4.8, 5, Y);
  const star = `<path class="spark" d="${Art.star(BALL.x, BALL.y + 3, 24, 9, 8)}" fill="#fff"/>`;
  const ball = () => `<g class="ball">${h('o', 'M158 584C166 562 224 562 232 584C224 596 166 596 158 584z', 4.6, 4, SKY)}${orb()}${star}${h('s', 'M168 512C171 503 177 497 185 494', 4, 2).replaceAll(INK, '#fff')}</g>`;
  // 구슬로 들어갈 때 쓰는 큰 구슬. 안쪽 고리가 밖으로 퍼지며 깊이를 만든다
  const BOX = BALL.r + 5;
  const lens = () => `<svg viewBox="${BALL.x - BOX} ${BALL.y - BOX} ${BOX * 2} ${BOX * 2}">${orb()}${[0, 1, 2].map(i => `<g class="ring">${h('s', C(BALL.x, BALL.y, 38), 3.4, 3 + i).replaceAll(INK, '#fff3a8')}</g>`).join('')}<g class="core">${star.replace('class="spark" ', '')}</g></svg>`;
  // 그림자는 번지지 않는 한 가지 색으로, 구슬과 손이 닿은 자리에만 조금 둔다
  const under = d => `<path d="${d}" fill="var(--shade)"/>`;
  const svg = () => `<div class="stage"><svg viewBox="0 0 390 780"><g class="sit"><g transform="translate(195 408) scale(1.5)"><g class="bob">${body()}</g></g></g>${h('o', C(195, 1106, 640, 592), 5, 3, 'var(--table)')}`
    + `<g class="paw" style="--k:1">${under(C(108, 543, 29, 8) + C(282, 543, 29, 8))}</g>${spread()}${ball()}${paw(108, 524, 1)}${paw(282, 524, 4)}</svg></div>`;
  return { svg, lens, body, paw, BALL, BOX, HUES: [Y, BODY, '#93b2ff'] };
})();
