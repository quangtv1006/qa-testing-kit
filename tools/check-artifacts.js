#!/usr/bin/env node
// Kiểm tra tính nhất quán của một thư mục qa-output/{slug}/ (hoặc ví dụ mẫu).
// Dùng: node tools/check-artifacts.js <thư-mục-slug> [...]
// Thoát 0 nếu không có lỗi, 1 nếu có lỗi.
const fs = require('fs');
const path = require('path');

const REQ_RE = /\bREQ-[A-Z0-9_]+-\d+\b/g;
const TC_RE = /\b[A-Z0-9]+(?:_[A-Z0-9]+)*_TC_\d{3}\b/g;
const BUG_RE = /\bBUG-[A-Z0-9]+-\d{3}\b/g;
const STATUSES = ['PASS', 'FAIL', 'SKIP', 'SUSPECTED_PRODUCT_BUG', 'NOT_AUTOMATED'];

const read = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const uniq = a => [...new Set(a)];
const ids = (text, re) => uniq(text.match(re) || []);

function rows(text) {
  return text.split('\n').filter(l => l.trim().startsWith('|') && !/^\|\s*-/.test(l.trim()))
    .map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
}

function check(dir) {
  const errors = [];
  const err = m => errors.push(m);

  const reqText = read(path.join(dir, '01_requirements/requirements.md'));
  if (reqText === null) { err('Thiếu 01_requirements/requirements.md'); return errors; }
  const reqs = ids(reqText, REQ_RE);

  const tcDir = path.join(dir, '03_test-cases');
  const tcFiles = fs.existsSync(tcDir)
    ? fs.readdirSync(tcDir).map(m => path.join(tcDir, m, 'test-cases.md')).filter(f => fs.existsSync(f)) : [];
  if (!tcFiles.length) { err('Thiếu 03_test-cases/*/test-cases.md'); return errors; }

  const tcReq = new Map(); // TC ID -> [REQ-ID]
  for (const f of tcFiles) {
    for (const r of rows(read(f))) {
      if (/^[A-Z0-9]+(?:_[A-Z0-9]+)*_TC_\d{3}$/.test(r[0])) {
        const rq = ids(r[1] || '', REQ_RE);
        if (!rq.length) err(`${r[0]}: không có REQ-ID`);
        if (tcReq.has(r[0])) err(`${r[0]}: TC ID bị trùng`);
        tcReq.set(r[0], rq);
      }
    }
  }
  for (const [tc, rq] of tcReq) for (const q of rq) if (!reqs.includes(q)) err(`${tc}: tham chiếu ${q} không có trong requirements.md`);
  const covered = new Set([...tcReq.values()].flat());
  for (const q of reqs) if (!covered.has(q)) err(`${q}: không có TC nào`);

  const resText = read(path.join(dir, '05_execution/results.md'));
  const status = new Map();
  if (resText !== null) {
    for (const r of rows(resText)) {
      if (/_TC_\d{3}$/.test(r[0])) {
        if (!STATUSES.includes(r[2])) err(`${r[0]}: trạng thái "${r[2]}" không hợp lệ`);
        if (!tcReq.has(r[0])) err(`results.md: ${r[0]} không có trong test-cases`);
        else if (!ids(r[1], REQ_RE).every(q => tcReq.get(r[0]).includes(q))) err(`${r[0]}: REQ-ID trong results.md khác test-cases`);
        status.set(r[0], r[2]);
      }
    }
    for (const tc of tcReq.keys()) if (!status.has(tc)) err(`${tc}: không có dòng trong results.md`);
    const m = resText.match(/Tổng:\s*(\d+) PASS \/ (\d+) FAIL \/ (\d+) SKIP \/ (\d+) SUSPECTED_PRODUCT_BUG \/ (\d+) NOT_AUTOMATED/);
    if (!m) err('results.md: thiếu hoặc sai dòng "Tổng:"');
    else {
      const stated = STATUSES.map((s, i) => [s, +m[i + 1]]);
      for (const [s, n] of stated) {
        const actual = [...status.values()].filter(v => v === s).length;
        if (actual !== n) err(`results.md: tổng ${s} ghi ${n} nhưng đếm được ${actual}`);
      }
    }
  }

  const bugDir = path.join(dir, '07_bugs');
  const bugs = new Set();
  if (fs.existsSync(bugDir)) {
    for (const f of fs.readdirSync(bugDir).filter(x => /^BUG-.*\.md$/.test(x))) {
      const t = read(path.join(bugDir, f));
      const id = f.replace(/\.md$/, '');
      bugs.add(id);
      if (!t.includes(`# ${id}`)) err(`${f}: tiêu đề không khớp tên file`);
      const tcs = ids(t, TC_RE);
      if (!tcs.length) err(`${f}: không có TC ID`);
      for (const tc of tcs) {
        if (!tcReq.has(tc)) err(`${f}: ${tc} không có trong test-cases`);
        else if (status.size && status.get(tc) !== 'SUSPECTED_PRODUCT_BUG') err(`${f}: ${tc} không ở trạng thái SUSPECTED_PRODUCT_BUG`);
      }
    }
  }

  const trText = read(path.join(dir, '06_report/traceability.md'));
  if (trText !== null) {
    const seen = new Set();
    for (const r of rows(trText)) {
      if (/^REQ-/.test(r[0]) && /_TC_\d{3}$/.test(r[1])) {
        seen.add(r[1]);
        if (!tcReq.has(r[1])) err(`traceability.md: ${r[1]} không có trong test-cases`);
        else if (!tcReq.get(r[1]).includes(r[0])) err(`traceability.md: ${r[1]} không thuộc ${r[0]}`);
        if (status.size && status.get(r[1]) !== r[3]) err(`traceability.md: ${r[1]} ghi ${r[3]}, results.md ghi ${status.get(r[1])}`);
        for (const b of ids(r[4] || '', BUG_RE)) if (!bugs.has(b)) err(`traceability.md: ${b} không có file trong 07_bugs/`);
      }
    }
    for (const tc of tcReq.keys()) if (!seen.has(tc)) err(`traceability.md: thiếu ${tc}`);
  }
  return errors;
}

module.exports = { check };

if (require.main === module) {
  const dirs = process.argv.slice(2);
  if (!dirs.length) { console.error('Dùng: node tools/check-artifacts.js <thư-mục-slug> [...]'); process.exit(2); }
  let bad = 0;
  for (const d of dirs) {
    const errs = check(d);
    console.log(`${errs.length ? '✗' : '✓'} ${d}`);
    for (const e of errs) console.log('   - ' + e);
    bad += errs.length;
  }
  process.exit(bad ? 1 : 0);
}
