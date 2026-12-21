const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { check } = require('../check-artifacts.js');

const EXAMPLE = path.join(__dirname, '../../examples/demo-shop/qa-output/demo-shop');

function copy(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copy(s, d) : fs.copyFileSync(s, d);
  }
}
function mutated(file, from, to) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-check-'));
  copy(EXAMPLE, tmp);
  const p = path.join(tmp, file);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(from, to));
  return tmp;
}

test('ví dụ mẫu hợp lệ', () => assert.deepStrictEqual(check(EXAMPLE), []));

test('phát hiện REQ không có TC', () => {
  const d = mutated('03_test-cases/login/test-cases.md', /REQ-LOGIN-03/g, 'REQ-LOGIN-02');
  assert.ok(check(d).some(e => e.includes('REQ-LOGIN-03: không có TC')));
});

test('phát hiện TC thiếu trong results', () => {
  const d = mutated('05_execution/results.md', /\| SHOP_LOGIN_TC_004 .*\n/, '');
  assert.ok(check(d).some(e => e.includes('SHOP_LOGIN_TC_004: không có dòng trong results.md')));
});

test('phát hiện tổng sai', () => {
  const d = mutated('05_execution/results.md', '3 PASS', '4 PASS');
  assert.ok(check(d).some(e => e.includes('tổng PASS ghi 4')));
});

test('phát hiện bug trỏ tới TC không ở trạng thái nghi lỗi', () => {
  const d = mutated('07_bugs/BUG-SHOP-001.md', 'SHOP_LOGIN_TC_003', 'SHOP_LOGIN_TC_001');
  assert.ok(check(d).some(e => e.includes('không ở trạng thái SUSPECTED_PRODUCT_BUG')));
});

test('phát hiện traceability lệch trạng thái', () => {
  const d = mutated('06_report/traceability.md', '| Có | PASS | | |\n| REQ-LOGIN-02 | SHOP_LOGIN_TC_002', '| Có | FAIL | | |\n| REQ-LOGIN-02 | SHOP_LOGIN_TC_002');
  assert.ok(check(d).some(e => e.includes('traceability.md: SHOP_LOGIN_TC_001 ghi FAIL')));
});
