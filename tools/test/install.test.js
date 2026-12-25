const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { parseArgs, targetDir, installTo } = require('../../install.js');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'qa-install-'));

test('đường dẫn theo từng công cụ', () => {
  const o = { home: '/h', env: {} };
  assert.strictEqual(targetDir('claude', o), path.join('/h', '.claude', 'skills', 'qa-testing-kit'));
  assert.strictEqual(targetDir('codex', o), path.join('/h', '.agents', 'skills', 'qa-testing-kit'));
  assert.strictEqual(targetDir('antigravity', o), path.join('/h', '.gemini', 'config', 'skills', 'qa-testing-kit'));
  assert.strictEqual(targetDir('codex', { project: '/p' }), targetDir('antigravity', { project: '/p' }));
});

test('đọc tham số', () => {
  assert.deepStrictEqual(parseArgs(['all', 'claude']).agents, ['claude', 'codex', 'antigravity']);
  assert.strictEqual(parseArgs(['--project', 'codex']).project, process.cwd());
  assert.throws(() => parseArgs(['cursor']), /không hợp lệ/);
});

test('bản cài tự đủ file và không kèm thư mục build', () => {
  const dest = path.join(tmp(), 'qa-testing-kit');
  installTo(dest);
  for (const f of ['SKILL.md', 'steering/qa-contract.md', 'tools/pairwise.js', 'templates/playwright/package.json', 'mcp-server/index.js']) {
    assert.ok(fs.existsSync(path.join(dest, f)), f);
  }
  assert.ok(!fs.existsSync(path.join(dest, 'templates/playwright/node_modules')));
  assert.ok(!fs.existsSync(path.join(dest, 'templates/selenium/target')));
  // Template phải có .gitignore kể cả khi npm đã bỏ file này lúc đóng gói.
  for (const t of ['playwright', 'selenium', 'appium']) assert.ok(fs.existsSync(path.join(dest, 'templates', t, '.gitignore')), t);
});

test('không ghi đè khi thiếu --force, không ghi đè thư mục lạ', () => {
  const dest = path.join(tmp(), 'qa-testing-kit');
  installTo(dest);
  assert.throws(() => installTo(dest), /--force/);
  installTo(dest, { force: true });
  fs.writeFileSync(path.join(dest, 'SKILL.md'), 'name: khac\n');
  assert.throws(() => installTo(dest, { force: true }), /không ghi đè/);
});
