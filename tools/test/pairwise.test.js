const test = require('node:test');
const assert = require('node:assert');
const { generate } = require('../pairwise.js');

const P = { A: ['a1', 'a2', 'a3'], B: ['b1', 'b2', 'b3'], C: ['c1', 'c2'], D: ['d1', 'd2'] };

test('phủ 100% cặp và ít hơn Cartesian', () => {
  const r = generate({ parameters: P });
  assert.strictEqual(r.stats.coveragePercent, 100);
  assert.strictEqual(r.stats.fullCartesian, 36);
  assert.ok(r.stats.generated < 36);
  assert.ok(r.stats.generated >= 9); // tối thiểu 3x3
});

test('tự kiểm tra: mọi cặp có thật trong kết quả', () => {
  const r = generate({ parameters: P });
  const seen = new Set();
  for (const c of r.cases) for (const x of r.names) for (const y of r.names) if (x < y) seen.add(`${x}=${c[x]}|${y}=${c[y]}`);
  for (const x of Object.keys(P)) for (const y of Object.keys(P)) if (x < y)
    for (const vx of P[x]) for (const vy of P[y]) assert.ok(seen.has(`${x}=${vx}|${y}=${vy}`), `${x}=${vx}|${y}=${vy}`);
});

test('ràng buộc loại trừ không xuất hiện trong kết quả', () => {
  const r = generate({ parameters: P, constraints: [{ A: 'a1', C: 'c1' }] });
  assert.ok(r.cases.every(c => !(c.A === 'a1' && c.C === 'c1')));
  assert.strictEqual(r.stats.coveragePercent, 100);
  assert.deepStrictEqual(r.stats.uncoverablePairs, ['A=a1|C=c1']);
});

test('kết quả xác định (chạy hai lần giống nhau)', () => {
  assert.deepStrictEqual(generate({ parameters: P }).cases, generate({ parameters: P }).cases);
});

test('từ chối đầu vào sai', () => {
  assert.throws(() => generate({ parameters: { A: ['x'] } }), /ít nhất 2/);
  assert.throws(() => generate({ parameters: { A: ['x'], B: [] } }), /không rỗng/);
  assert.throws(() => generate({ parameters: { A: ['x', 'x'], B: ['y'] } }), /trùng/);
  assert.throws(() => generate({ parameters: { A: ['x'], B: ['y'] }, constraints: [{ Z: 'q' }] }), /không tồn tại/);
});

test('không gian quá lớn bị chặn', () => {
  const big = {}; for (let i = 0; i < 8; i++) big['P' + i] = Array.from({ length: 12 }, (_, j) => 'v' + j);
  assert.throws(() => generate({ parameters: big }), /vượt giới hạn/);
});
