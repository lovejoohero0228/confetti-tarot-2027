// 문구를 고친 뒤 실행: node check.mjs
// 빈칸, 개수, 제목의 짝, 스토리 이미지에 들어가는 문장 길이를 확인한다.
import fs from 'node:fs';
import vm from 'node:vm';

const dir = new URL('./site/', import.meta.url);
const src = ['content.js', 'details.js', 'lines.js'].map(f => fs.readFileSync(new URL(f, dir), 'utf8')).join('\n');
const box = {};
vm.createContext(box);
vm.runInContext(`${src}\n;this.app = { Content, Details, Lines };`, box);
const { Content: { cards, mixGen, love, topics }, Details, Lines } = box.app;

const N = 22, MAX = 32, sits = ['solo', 'some', 'couple', 'ex'], bad = [];
const text = (where, t) => { if (typeof t !== 'string' || !t.trim() || /undefined|null/.test(t)) bad.push(`빈칸: ${where}`); };
const count = (where, a) => { if (a?.length !== N) bad.push(`개수: ${where} ${a?.length}개 (22개여야 해요)`); };

count('cards', cards); count('mixGen', mixGen); count('그림 속 힌트', Details.sign);
Details.gen.forEach((a, k) => count(`총운 자세한 풀이 ${k + 1}`, a));
sits.forEach(s => Details.love[s].forEach((a, k) => count(`${s} 자세한 풀이 ${k + 1}`, a)));

for (let i = 0; i < N; i++) {
  const name = cards[i].ko;
  text(`${name} 그림 속 힌트`, Details.sign[i]);
  for (let k = 0; k < 3; k++) { text(`${name} 총운 ${k + 1}`, cards[i].gen[k]); text(`${name} 총운 요약 ${k + 1}`, mixGen[i][k]); text(`${name} 총운 자세히 ${k + 1}`, Details.gen[k][i]); }
  for (const s of sits) {
    text(`${name} ${s} 관계`, cards[i].love[s]);
    for (const key of ['was', 'mind', 'tip', 'key', 'todo', 'dont']) text(`${name} ${s} ${key}`, love(i, key, s));
    for (let k = 0; k < 3; k++) text(`${name} ${s} 자세히 ${k + 1}`, Details.love[s][k][i]);
  }
}
for (const [topic, s] of [['gen', ''], ...sits.map(s => ['love', s])]) {
  const seen = new Set();
  for (const key of ['pos', 'think']) { const a = topics[topic][key](s); if (a?.length !== 3) bad.push(`개수: ${s || '총운'} ${key} (3개여야 해요)`); a?.forEach((t, k) => text(`${s || '총운'} ${key} ${k + 1}`, t)); }
  for (let i = 0; i < N; i++) {
    const row = Lines.of(i, topic, s), at = `${s || '총운'} ${cards[i].ko}`;
    if (row.length !== 4) bad.push(`제목 칸 수: ${at}`);
    row.forEach(t => text(`${at} 제목`, t));
    row.slice(2).forEach(t => { if (t.length > MAX) bad.push(`길이: ${at} "${t}" ${t.length}자 (${MAX}자까지)`); });
    const nick = row.slice(0, 2).join(' '); if (seen.has(nick)) bad.push(`같은 별명: ${at} "${nick}"`); seen.add(nick);
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('문구 확인 끝: 문제 없음');
