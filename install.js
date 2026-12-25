#!/usr/bin/env node
// Cài QA Testing Kit thành agent skill cho Claude Code, Codex, Antigravity. Không cần dependency.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');

const NAME = 'qa-testing-kit';
const SRC = __dirname;
const PAYLOAD = ['steering', 'templates', 'tools', 'examples', 'mcp-server', 'POWER.md', 'README.md'];
const SKIP = new Set(['node_modules', 'target', 'test-results', 'playwright-report', '.DS_Store']);
const SKIP_PATHS = new Set([path.join('templates', 'playwright', 'results')]);
const AGENTS = ['claude', 'codex', 'antigravity'];
// npm bỏ file .gitignore khi đóng gói (cài qua npx), nên tạo lại để template không commit nhầm .env.
const TEMPLATE_GITIGNORE = ['node_modules/', 'target/', 'test-results/', 'playwright-report/', 'results/', '.env', '*.log', '.DS_Store', ''].join('\n');

const USAGE = `Dùng: qa-testing-kit <claude|codex|antigravity|all> [...] [tùy chọn]

  --project [thư-mục]  Cài vào một dự án (mặc định: thư mục hiện tại). Không có cờ này thì cài cho user.
  --force              Ghi đè bản đã cài
  --mcp                Cài thư viện cho MCP server Jira/Xray (cần npm) và in lệnh đăng ký
`;

function parseArgs(argv) {
  const opts = { agents: [], project: null, force: false, mcp: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force') opts.force = true;
    else if (a === '--mcp') opts.mcp = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '--project') {
      const next = argv[i + 1];
      if (next && !next.startsWith('--') && !AGENTS.includes(next) && next !== 'all') { opts.project = path.resolve(next); i++; }
      else opts.project = process.cwd();
    } else if (a === 'all') opts.agents.push(...AGENTS);
    else if (AGENTS.includes(a)) opts.agents.push(a);
    else throw new Error(`Tham số không hợp lệ: ${a}`);
  }
  opts.agents = [...new Set(opts.agents)];
  return opts;
}

/** Thư mục skill đích theo tài liệu của từng công cụ. */
function targetDir(agent, { project, home = os.homedir(), env = process.env }) {
  if (project) {
    return path.join(project, agent === 'claude' ? '.claude' : '.agents', 'skills', NAME);
  }
  const base = {
    claude: env.CLAUDE_CONFIG_DIR || path.join(home, '.claude'),
    codex: path.join(home, '.agents'),
    antigravity: path.join(home, '.gemini', 'config'),
  }[agent];
  return path.join(base, 'skills', NAME);
}

/** Chỉ cho phép ghi đè thư mục đúng là bản cài của kit này. */
function isOurSkill(dir) {
  const file = path.join(dir, 'SKILL.md');
  return fs.existsSync(file) && new RegExp(`^name:\\s*${NAME}\\s*$`, 'm').test(fs.readFileSync(file, 'utf8'));
}

function copyPayload(dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const item of PAYLOAD) {
    const from = path.join(SRC, item);
    if (!fs.existsSync(from)) continue;
    fs.cpSync(from, path.join(dest, item), {
      recursive: true,
      filter: s => !SKIP.has(path.basename(s)) && !SKIP_PATHS.has(path.relative(SRC, s)),
    });
  }
  fs.copyFileSync(path.join(SRC, 'skills', NAME, 'SKILL.md'), path.join(dest, 'SKILL.md'));
  for (const t of ['playwright', 'selenium', 'appium']) {
    const file = path.join(dest, 'templates', t, '.gitignore');
    if (fs.existsSync(path.dirname(file)) && !fs.existsSync(file)) fs.writeFileSync(file, TEMPLATE_GITIGNORE);
  }
}

function installTo(dest, { force = false } = {}) {
  if (fs.existsSync(dest)) {
    if (!force) throw new Error(`Đã có ${dest}. Thêm --force để ghi đè.`);
    if (!isOurSkill(dest)) throw new Error(`${dest} không phải bản cài của ${NAME}, không ghi đè. Hãy tự kiểm tra và xóa.`);
    // Symlink tới bản clone: xóa link, không xóa đích.
    if (fs.lstatSync(dest).isSymbolicLink()) fs.unlinkSync(dest);
    else fs.rmSync(dest, { recursive: true });
  }
  copyPayload(dest);
}

function mcpHelp(agent, serverFile) {
  const q = JSON.stringify(serverFile);
  if (agent === 'claude') return `claude mcp add --scope user jira-xray -- node ${q}`;
  if (agent === 'antigravity') return `agy mcp add jira-xray node ${q}`;
  return [
    `Thêm vào ~/.codex/config.toml:`,
    `[mcp_servers.jira-xray]`,
    `command = "node"`,
    `args = [${q}]`,
    `env_vars = ["JIRA_BASE_URL", "JIRA_DEPLOYMENT", "JIRA_EMAIL", "JIRA_API_TOKEN", "JIRA_PAT", "JIRA_PROJECT_KEY", "XRAY_PLATFORM", "XRAY_CLIENT_ID", "XRAY_CLIENT_SECRET"]`,
  ].join('\n');
}

function main(argv) {
  let opts;
  try { opts = parseArgs(argv); } catch (e) { console.error(`${e.message}\n\n${USAGE}`); return 2; }
  if (opts.help) { console.log(USAGE); return 0; }
  if (!opts.agents.length) { console.error(USAGE); return 2; }

  const done = new Map(); // đích -> agent đầu tiên (codex và antigravity dùng chung khi --project)
  let failed = 0;
  for (const agent of opts.agents) {
    const dest = targetDir(agent, opts);
    try {
      if (!done.has(dest)) {
        installTo(dest, opts);
        if (opts.mcp) execSync('npm install --omit=dev --no-audit --no-fund', { cwd: path.join(dest, 'mcp-server'), stdio: 'inherit' });
        done.set(dest, agent);
      }
      console.log(`✓ ${agent}: ${dest}`);
      if (opts.mcp) console.log(`\nĐăng ký MCP Jira/Xray (đặt biến môi trường trước, xem README):\n${mcpHelp(agent, path.join(dest, 'mcp-server', 'index.js'))}\n`);
    } catch (e) {
      console.error(`✗ ${agent}: ${e.message}`);
      failed++;
    }
  }
  if (done.size) console.log('\nMở phiên mới của công cụ để nạp skill.');
  return failed ? 1 : 0;
}

module.exports = { parseArgs, targetDir, installTo, mcpHelp, main };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
