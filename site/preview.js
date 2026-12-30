// 프롬프트를 붙여넣은 뒤의 상담 예시. 결과를 붙여넣으면 AI가 할 일을 답장으로 보여주고, 질문 두 개가 이어진다.
// 여기 적은 일은 app.js의 프롬프트가 실제로 부탁하는 것이어야 한다
const Preview = (() => {
  const h = Art.hand, [GREEN, YEL, PINK, SKY, ORANGE] = Art.POP;
  const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
  const sheet = (x, y, w, t) => `M${x} ${y}L${x + w} ${y + t}L${x + w - t} ${y + t + w * 1.6}L${x - t} ${y + w * 1.6}z`;
  const DEEP = [
    ['세 장을 한 걸음 더 깊이', '카드마다 어떤 장면으로 나타날지 풀어드릴게요.',
      [['o', 'M10 6L38 6L38 50L10 50z', 2.8, '#fff'], ['k', Art.star(24, 24, 9, 3.4, 8), 1], ['o', C(39, 38, 10), 2.8, SKY], ['s', 'M46 46L55 55', 4.4]]],
    [null, '이렇게 가장 궁금할 질문 세 가지에 먼저 답할게요.',
      [['o', C(30, 29, 23), 3, YEL], ['s', 'M22 23C22 13 39 13 38 24C37 30 30 30 30 37', 4], ['k', C(30, 44, 2.6), 1]]],
    ['기억할 달에는 뭘 하면 좋을까?', '쉬어갈 달, 기회의 달, 결정의 달에 할 일을 알려드릴게요.',
      [['o', 'M7 12L53 12L53 52L7 52z', 2.8, '#fff'], ['o', 'M7 12L53 12L53 24L7 24z', 2.6, GREEN], ['s', 'M18 6L18 16M42 6L42 16', 3.4], ['s', 'M20 38L28 45L41 31', 4]]]
  ];
  const icon = (parts, n) => `<svg viewBox="0 0 60 60" aria-hidden="true">${parts.map(([k, d, w, c], i) => h(k, d, w, n * 2 + i, c)).join('')}</svg>`;
  const list = items => `<ul>${items.map(([q, a, art], i) => `<li>${icon(art, i)}<p><b>${q}</b><span>${a}</span></p></li>`).join('')}</ul>`;
  // first: 고른 운세와 상황에서 가장 궁금해할 질문, talk: 이어지는 질문과 답 두 쌍 (둘 다 content.js)
  return (picks, first, [ask, answer, ask2, answer2], mark) => `<div class="chat"><h5>상담 예시</h5>
  <div class="me paste"><div aria-hidden="true">${picks.map(id => Art.svg(id)).join('')}</div><p>내 타로 결과 붙여넣기</p></div>
  <div class="ai"><p>${mark}${picks.map(id => Content.cards[id].ko).join(', ')} 카드를 이어서 볼게요.</p>${list(DEEP.map(d => d[0] ? d : [first, d[1], d[2]]))}</div>
  <p class="me">${ask}</p><p class="ai">${mark}${answer}</p><p class="me">${ask2}</p><p class="ai">${mark}${answer2}</p></div>`;
})();
