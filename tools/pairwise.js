#!/usr/bin/env node
// Sinh bộ tổ hợp phủ mọi cặp giá trị (all-pairs), không cần dependency.
// Dùng: node tools/pairwise.js input.json [--format json|md]
// Input: { "parameters": { "A": ["a1","a2"], "B": [...] },
//          "constraints": [ { "A": "a1", "B": "b2" } ] }   // tổ hợp khớp TẤT CẢ khóa bị loại

const MAX_SPACE = 2_000_000;

function validate(input) {
  if (!input || typeof input.parameters !== 'object' || input.parameters === null) {
    throw new Error('Thiếu "parameters"');
  }
  const names = Object.keys(input.parameters);
  if (names.length < 2) throw new Error('Cần ít nhất 2 tham số');
  for (const n of names) {
    const v = input.parameters[n];
    if (!Array.isArray(v) || v.length === 0) throw new Error(`Tham số "${n}" phải là mảng không rỗng`);
    if (new Set(v.map(String)).size !== v.length) throw new Error(`Tham số "${n}" có giá trị trùng`);
  }
  const constraints = input.constraints || [];
  for (const c of constraints) {
    for (const [k, val] of Object.entries(c)) {
      if (!names.includes(k)) throw new Error(`Ràng buộc nhắc tới tham số không tồn tại: "${k}"`);
      if (!input.parameters[k].map(String).includes(String(val))) {
        throw new Error(`Ràng buộc có giá trị không tồn tại: ${k}=${val}`);
      }
    }
  }
  return { names, constraints };
}

function violates(combo, constraints) {
  return constraints.some(c => Object.entries(c).every(([k, v]) => String(combo[k]) === String(v)));
}

function enumerate(names, params, constraints) {
  const size = names.reduce((n, k) => n * params[k].length, 1);
  if (size > MAX_SPACE) throw new Error(`Không gian ${size} tổ hợp vượt giới hạn ${MAX_SPACE}; hãy giảm số giá trị hoặc dùng phân lớp tương đương`);
  const out = [];
  const idx = new Array(names.length).fill(0);
  for (let n = 0; n < size; n++) {
    const combo = {};
    names.forEach((k, i) => { combo[k] = params[k][idx[i]]; });
    if (!violates(combo, constraints)) out.push(combo);
    for (let i = names.length - 1; i >= 0; i--) {
      if (++idx[i] < params[names[i]].length) break;
      idx[i] = 0;
    }
  }
  return { combos: out, size };
}

const pairKey = (a, va, b, vb) => `${a}=${va}|${b}=${vb}`;

function pairsOf(combo, names) {
  const ps = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      ps.push(pairKey(names[i], combo[names[i]], names[j], combo[names[j]]));
    }
  }
  return ps;
}

function generate(input) {
  const { names, constraints } = validate(input);
  const { combos: valid, size } = enumerate(names, input.parameters, constraints);

  const coverable = new Set();
  for (const c of valid) for (const p of pairsOf(c, names)) coverable.add(p);

  // Tất cả cặp lý thuyết, để báo cáo cặp không thể phủ do ràng buộc
  const all = new Set();
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      for (const va of input.parameters[names[i]]) {
        for (const vb of input.parameters[names[j]]) all.add(pairKey(names[i], va, names[j], vb));
      }
    }
  }
  const uncoverable = [...all].filter(p => !coverable.has(p));

  const uncovered = new Set(coverable);
  const cases = [];
  const candidates = valid.map(c => ({ c, ps: pairsOf(c, names) }));
  while (uncovered.size > 0) {
    let best = null, bestGain = -1;
    for (const cand of candidates) {
      let gain = 0;
      for (const p of cand.ps) if (uncovered.has(p)) gain++;
      if (gain > bestGain) { best = cand; bestGain = gain; }
    }
    cases.push(best.c);
    for (const p of best.ps) uncovered.delete(p);
  }

  // Kiểm tra độc lập: đếm lại cặp đã phủ từ bộ kết quả
  const seen = new Set();
  for (const c of cases) for (const p of pairsOf(c, names)) seen.add(p);
  const covered = [...coverable].filter(p => seen.has(p)).length;

  return {
    names,
    cases,
    stats: {
      fullCartesian: size,
      validCombinations: valid.length,
      generated: cases.length,
      pairsTotal: all.size,
      pairsCoverable: coverable.size,
      pairsCovered: covered,
      coveragePercent: coverable.size === 0 ? 100 : Math.round((covered / coverable.size) * 10000) / 100,
      uncoverablePairs: uncoverable,
    },
  };
}

function toMarkdown(r) {
  const head = `| # | ${r.names.join(' | ')} |\n|---|${r.names.map(() => '---').join('|')}|\n`;
  const rows = r.cases.map((c, i) => `| ${i + 1} | ${r.names.map(n => c[n]).join(' | ')} |`).join('\n');
  const s = r.stats;
  const note = `\n\nTổ hợp đầy đủ: ${s.fullCartesian} · hợp lệ: ${s.validCombinations} · sinh ra: ${s.generated} · ` +
    `cặp phủ: ${s.pairsCovered}/${s.pairsCoverable} (${s.coveragePercent}%)` +
    (s.uncoverablePairs.length ? `\nCặp không thể phủ do ràng buộc: ${s.uncoverablePairs.length}` : '');
  return head + rows + note + '\n';
}

module.exports = { generate, toMarkdown, validate };

if (require.main === module) {
  const fs = require('fs');
  const args = process.argv.slice(2);
  const file = args.find(a => !a.startsWith('--'));
  const fmt = args.includes('--format') ? args[args.indexOf('--format') + 1] : 'json';
  if (!file) { console.error('Dùng: node tools/pairwise.js input.json [--format json|md]'); process.exit(2); }
  try {
    const r = generate(JSON.parse(fs.readFileSync(file, 'utf8')));
    process.stdout.write(fmt === 'md' ? toMarkdown(r) : JSON.stringify(r, null, 2) + '\n');
    process.exit(r.stats.coveragePercent === 100 ? 0 : 1);
  } catch (e) { console.error('Lỗi: ' + e.message); process.exit(2); }
}
