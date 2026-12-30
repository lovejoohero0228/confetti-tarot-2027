// 스토리에 올릴 결과 이미지 1080 x 1920. 위 250, 아래 340은 인스타그램 화면에 가려지므로 중요한 글씨를 두지 않는다.
const Share = (() => {
  const INK = Art.INK, BLUE = '#2447e0', NIGHT = '#131f63', YEL = '#ffe04d', SKY = '#93b2ff', BODY = '#f08a62', U = 1080 / 390;
  const TITLE = '"Song Myung",serif', HAND = 'Gaegu,sans-serif', { cards } = Content;
  const SHAPES = ['M-10 0a10 10 0 1 1 20 0a10 10 0 1 1 -20 0z', 'M-13 -5A13 13 0 0 0 13 -5z', Art.star(0, 0, 15, 5.5, 4), 'M-22 0C-15 -13 -7 -13 0 0S15 13 22 0'], PATHS = SHAPES.map(p => new Path2D(p));
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(src); });
  const rng = n => () => (n = n * 16807 % 2147483647) / 2147483647;
  const kind = r => r < .62 ? 0 : r < .76 ? 1 : r < .88 ? 2 : 3;

  const pen = g => {
    const p = {
      bg: c => { g.fillStyle = c; g.fillRect(0, 0, 1080, 1920); },
      // 한 줄 글씨. max보다 넓으면 줄인다
      t: (s, x, y, px, c, { max = 940, font = TITLE, w = 400, align = 'center' } = {}) => { g.textAlign = align; g.fillStyle = c; do g.font = `${w} ${px}px ${font}`; while (g.measureText(s).width > max && (px -= 1) > 10); g.fillText(s, x, y); return g.measureText(s).width; },
      // 여러 줄을 같은 크기로
      lines: (a, x, y, px, gap, c, o = {}) => { const { max = 940, font = TITLE } = o; do g.font = `400 ${px}px ${font}`; while (Math.max(...a.map(s => g.measureText(s).width)) > max && (px -= 1) > 10); a.forEach((s, i) => p.t(s, x, y + i * px * gap, px, c, { ...o, max: 9999 })); return y + (a.length - 1) * px * gap; },
      // 손그림. 좌표는 첫 화면과 같은 390 폭
      draw: async inner => g.drawImage(await load(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 390 ${1920 / U}">${inner}</svg>`), 0, 0, 1080, 1920),
      bit: (x, y, z, a, k, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); if (k === 3) { g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(PATHS[3]); } else { g.fillStyle = c; g.fill(PATHS[k]); } g.restore(); },
      // keep: 글씨와 카드가 놓여 컨페티를 비워 둘 [왼쪽, 위, 오른쪽, 아래]
      confetti: (n, pal, keep, seed = 5) => { const r = rng(seed); for (let i = 0; i < 2000 && n; i++) { const x = r() * 1080, y = r() * 1920, z = 1.3 + r() * .7, a = r() * 6.3, k = kind(r()), c = pal[r() * pal.length | 0]; if (keep.some(q => x > q[0] - 34 && x < q[2] + 34 && y > q[1] - 34 && y < q[3] + 34)) continue; n--; p.bit(x, y, z, a, k, c); } }
    };
    return p;
  };
  const h = Art.hand;

  // 카드도 첫 화면처럼 굵은 펜으로 그린다. 색은 노랑, 파랑, 캐릭터 색만 쓰고 이름은 손글씨로 적는다
  const calm = q => q.replaceAll(Art.POP[0], YEL).replaceAll(Art.POP[1], YEL).replaceAll(Art.POP[2], BODY).replaceAll(Art.POP[4], BODY);
  const sketch = (id, k) => {
    const j = [[0, 0, 0, 0], [3, -3, -2, 3], [-3, 2, 3, -2]][k];
    const edge = `M${18 + j[0]} 5L${182 + j[1]} ${6 + j[2]}Q196 6 195 ${22 + j[3]}L${196 + j[0]} ${318 + j[1]}Q196 335 180 334L${20 + j[2]} ${335 + j[3]}Q4 335 5 318L${4 + j[1]} ${22 + j[0]}Q4 5 ${18 + j[0]} 5z`;
    const pic = calm(Art.svg(id)).replace(/<svg[^>]*>|<\/svg>|<circle[^>]*>/g, '').replaceAll('stroke-width=".5"', 'stroke-width="2.6"');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="1400" viewBox="-5 -5 210 350">${h('o', edge, 6.4, 2 + k * 3.1, '#fff')}<g transform="translate(0 6)">${pic}</g></svg>`;
  };
  // d: { cards[3], label, name[2], why[2] }
  const story = async (p, g, d) => {
    p.bg(NIGHT); p.confetti(76, [YEL, SKY, BODY], [[60, 200, 1020, 1640], [0, 50, 500, 200]]); // 왼쪽 위는 스토리의 프로필 자리
    await p.draw(h('o', 'M30 86Q30 70 46 70L344 70Q360 70 360 86L360 218Q360 234 344 234L268 234L242 256L240 234L46 234Q30 234 30 218z', 4.8, 2, '#fff')
      + `<g transform="translate(195 353) scale(1.16)">${Reader.body()}</g>` + h('o', 'M-445 1046a640 592 0 1 1 1280 0a640 592 0 1 1 -1280 0z', 5, 3, BLUE));
    // 말풍선 안쪽(위 70, 아래 234)의 한가운데에 오도록 글자가 실제로 차지하는 높이를 재서 놓는다
    let px = 102; const size = (t, n) => { g.font = `400 ${n}px ${TITLE}`; return g.measureText(t); }, GAP = 36, LINE = 1.2;
    while (Math.max(...d.name.map(t => size(t, px).width)) > 780) px--;
    const top = size(d.label, 46), a1 = size(d.name[0], px).actualBoundingBoxAscent, b2 = size(d.name[1], px).actualBoundingBoxDescent;
    const tall = top.actualBoundingBoxAscent + GAP + a1 + px * LINE + b2, y0 = 152 * U - tall / 2 + top.actualBoundingBoxAscent;
    p.t(d.label, 540, y0, 46, BLUE); d.name.forEach((t, i) => p.t(t, 540, y0 + GAP + a1 + i * px * LINE, px, INK));
    for (const [k, x, y, a] of [[0, 306, 1280, -.13], [2, 774, 1280, .13], [1, 540, 1262, .01]]) {
      const im = await load(sketch(d.cards[k], k)); g.save(); g.translate(x, y); g.rotate(a); g.scale(1.08, 1.08); g.drawImage(im, -105, -175, 210, 350);
      p.t(cards[d.cards[k]].ko, 0, 146, 34, INK, { font: HAND, w: 700, max: 158 }); g.restore();
    }
    await p.draw(Reader.paw(58, 485, 1) + Reader.paw(332, 485, 4));
    p.lines(d.why, 540, 1558, 54, 1.52, '#fff', { max: 950 });
    p.t('컨페티 타로 2027, AI가 봐주는 신년운세', 540, 1726, 42, SKY);
  };
  return {
    async draw(d) {
      const text = JSON.stringify(d) + d.cards.map(i => cards[i].ko).join('') + '컨페티 타로 2027, AI가 봐주는 신년운세';
      await Promise.all([document.fonts.load('400 90px "Song Myung"', text), document.fonts.load('700 40px Gaegu', text)]).catch(() => { });
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1920; await story(pen(g), g, d); return c;
    }
  };
})();
