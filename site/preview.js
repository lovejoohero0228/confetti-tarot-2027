// 프롬프트를 붙여넣으면 AI와 무엇을 할 수 있는지 보여주는 목록과, 바로 아래에 이어지는 채팅 예시. 목록의 내용은 모두 같고 뽑은 카드만 바뀐다.
// 여기 적은 일은 app.js의 프롬프트가 실제로 부탁하는 것이어야 한다
const Preview = (() => {
  const h = Art.hand, [GREEN, YEL, PINK, SKY, ORANGE] = Art.POP;
  const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
  const sheet = (x, y, w, t) => `M${x} ${y}L${x + w} ${y + t}L${x + w - t} ${y + t + w * 1.6}L${x - t} ${y + w * 1.6}z`;
  const DEEP = [
    ['세 장을 한 걸음 더 깊이', '지금 본 풀이에 이어서, 어떤 장면으로 나타날지 카드마다 풀어줘요.',
      [['o', 'M10 6L38 6L38 50L10 50z', 2.8, '#fff'], ['k', Art.star(24, 24, 9, 3.4, 8), 1], ['o', C(39, 38, 10), 2.8, SKY], ['s', 'M46 46L55 55', 4.4]]],
    [null, '이렇게 가장 궁금해할 질문 세 가지에 먼저 답해줘요.',
      [['o', C(30, 29, 23), 3, YEL], ['s', 'M22 23C22 13 39 13 38 24C37 30 30 30 30 37', 4], ['k', C(30, 44, 2.6), 1]]],
    ['기억할 달에는 뭘 하면 좋을까?', '쉬어갈 달, 기회의 달, 결정의 달을 어떻게 보낼지 알려줘요.',
      [['o', 'M7 12L53 12L53 52L7 52z', 2.8, '#fff'], ['o', 'M7 12L53 12L53 24L7 24z', 2.6, GREEN], ['s', 'M18 6L18 16M42 6L42 16', 3.4], ['s', 'M20 38L28 45L41 31', 4]]]
  ];
  const PICK = ['둘 중에 뭘 골라야 할까?', '내가 뽑은 카드를 바탕으로, 선택마다 얻는 것과 감수할 것을 비교해줘요.',
    [['o', sheet(7, 14, 20, -3), 2.8, YEL], ['o', sheet(33, 11, 20, 3), 2.8, PINK], ['k', Art.star(18, 29, 7, 2.6, 5), 1], ['k', Art.star(42, 29, 7, 2.6, 8), 1]]];
  const TALK = {
    gen: [PICK, ['새해 목표, 뭐부터 시작할까?', '하고 싶은 일을 말하면 달마다 할 일로 나눠서 2027년 계획표를 만들어줘요.',
      [['o', 'M4 53L24 24L34 37L41 29L57 53z', 2.8, GREEN], ['s', 'M24 25L24 5', 3], ['o', 'M24 5L42 10L24 17z', 2.4, ORANGE], ['s', 'M15 50C24 46 18 40 26 36', 2.4]]]],
    love: [PICK, ['뭐라고 말하면 좋을까?', '보낼 말을 같이 쓰고, 상대방 역할을 맡아 대화 연습도 해줘요.',
      [['o', 'M6 15L54 15L54 49L6 49z', 2.8, '#fff'], ['s', 'M7 16L30 35L53 16', 2.8], ['o', 'M30 47C22 41 20 36 23 33C26 30 29 33 30 35C31 33 34 30 37 33C40 36 38 41 30 47z', 2, ORANGE]]]]
  };
  const icon = (parts, n) => `<svg viewBox="0 0 60 60" aria-hidden="true">${parts.map(([k, d, w, c], i) => h(k, d, w, n * 2 + i, c)).join('')}</svg>`;
  const list = (items, n) => `<ul>${items.map(([q, a, art], i) => `<li>${icon(art, n + i)}<p><b>${q}</b><span>${a}</span></p></li>`).join('')}</ul>`;
  // first: 고른 운세와 상황에서 가장 궁금해할 질문 (content.js의 wonder), chat: 목록 아래에 붙는 채팅 예시
  return (picks, first, topic, chat) => `<div class="pv"><div class="dh"><div aria-hidden="true">${picks.map(id => Art.svg(id)).join('')}</div><p><b>지금 본 결과에서 이어져요</b><span>${picks.map(id => Content.cards[id].ko).join(', ')}</span></p></div>
  <h5>붙여넣으면 바로</h5>${list(DEEP.map(d => d[0] ? d : [first, d[1], d[2]]), 0)}<h5>더 궁금하면 이어서</h5>${list(TALK[topic], 3)}
  <h5 class="ex">상담은 이렇게 이어져요 (예시)</h5><div class="chat">${chat}</div></div>`;
})();
