# QA Testing Kit 🚀

> Bộ Kit QA Testing toàn diện cho Manual & Automation Testing cho Claude Code, Codex, Antigravity và Kiro. Hỗ trợ Playwright, Selenium, Appium (Java only, kèm template `templates/appium/`) với MCP server cho Jira/Xray integration.

## Cài đặt

Cần Node.js ≥ 18.

### Claude Code, Codex, Antigravity

Một lệnh, không cần clone:

```bash
npx -y github:quangtv1006/qa-testing-kit all
```

Thay `all` bằng `claude`, `codex` hoặc `antigravity` nếu chỉ cần một công cụ. Nếu đã clone repo thì chạy `node install.js all`.

| Công cụ | Cài cho user | Cài cho một dự án (`--project`) |
|---|---|---|
| Claude Code | `~/.claude/skills/qa-testing-kit/` | `.claude/skills/qa-testing-kit/` |
| Codex | `~/.agents/skills/qa-testing-kit/` | `.agents/skills/qa-testing-kit/` |
| Antigravity | `~/.gemini/config/skills/qa-testing-kit/` | `.agents/skills/qa-testing-kit/` |

- Cập nhật: chạy lại lệnh, thêm `--force`. Nếu đang dùng MCP Jira/Xray thì thêm cả `--mcp`, nếu không thư viện của server sẽ bị xóa.
- Gỡ: xóa thư mục tương ứng ở bảng trên.
- Đã cài kit dạng plugin thì không cần cài thêm bằng lệnh này (tránh trùng skill).

### Cài dạng plugin (tùy chọn)

Claude Code:

```bash
claude plugin marketplace add quangtv1006/qa-testing-kit
claude plugin install qa-testing-kit@qa-testing-kit
```

Antigravity:

```bash
agy plugin install https://github.com/quangtv1006/qa-testing-kit
```

### Kiro

1. Copy thư mục `qa-testing-kit/` vào Kiro Powers directory
2. Power sẽ tự động được nhận diện qua keywords

### MCP Jira/Xray (tùy chọn)

```bash
npx -y github:quangtv1006/qa-testing-kit claude --force --mcp
```

Lệnh này cài thư viện cho `mcp-server/` trong thư mục skill rồi in cách đăng ký cho từng công cụ. Trình cài không đọc hay ghi token. Đặt biến môi trường (danh sách trong `POWER.md`) trước khi mở công cụ.

> Không dùng `npx qa-testing-kit-jira-mcp`: gói này chưa được publish lên npm, nên cấu hình trong `mcp.json` (Kiro) hiện chưa chạy được.

## Cấu trúc

```
qa-testing-kit/
├── POWER.md                                    # Main documentation + global rules
├── mcp.json                                    # MCP server config (Jira/Xray)
├── install.js                                  # Trình cài cho Claude Code, Codex, Antigravity
├── skills/qa-testing-kit/SKILL.md              # Skill dùng chung cho 3 công cụ
├── .claude-plugin/                             # Manifest plugin Claude Code
├── .antigravity-plugin/                        # Manifest plugin Antigravity
├── README.md                                   # Hướng dẫn cài đặt
├── tools/                                      # Công cụ Node, không cần cài gói
│   ├── pairwise.js                             # Sinh tổ hợp phủ mọi cặp, có ràng buộc
│   ├── check-artifacts.js                      # Kiểm tra nhất quán REQ/TC/kết quả/bug
│   └── test/
├── mcp-server/                                 # MCP server source
│   ├── index.js
│   ├── lib.js
│   ├── test/
│   └── package.json
├── examples/                                   # Đầu ra mẫu (dữ liệu minh họa)
├── templates/
│   ├── playwright/                             # Template Playwright TypeScript (Page Object, JUnit + HTML report)
│   ├── selenium/                               # Template Selenium Java (Maven, TestNG, Page Object)
│   └── appium/                                 # Template Appium Java (Maven, TestNG, Screen Object)
└── steering/                                   # Guided workflows & rules
    ├── qa-contract.md                          # Core contract (paths, lifecycle, behavior)
    ├── qa-routing.md                           # NLP intent → command dispatch
    ├── qa-skill-next.md                        # State-aware next step detection
    ├── qa-impact.md                            # Change impact analysis
    ├── qa-token-budget.md                      # Context budget guardrails
    ├── automation-rules.md                     # Quy tắc chung automation (POM, naming...)
    ├── locator-strategy.md                     # Chiến lược chọn locator
    ├── playwright-rules.md                     # Quy tắc Playwright
    ├── selenium-rules.md                       # Quy tắc Selenium
    ├── appium-rules.md                         # Quy tắc Appium
    ├── workflow-generate-test-plan.md           # Sinh test plan theo rủi ro
    ├── workflow-generate-testcases-quick.md     # Sinh TC nhanh (QUICK mode)
    ├── workflow-generate-manual-testcases-rbt.md # Sinh TC đầy đủ (FULL RBT 6 bước)
    ├── workflow-generate-automation.md          # Sinh automation scripts
    ├── workflow-execute-tests.md                # Chạy test, xuất JUnit + results.md
    ├── workflow-generate-report.md              # Báo cáo + traceability
    ├── workflow-generate-bug-report.md          # Bug report từ test nghi lỗi sản phẩm
    ├── workflow-generate-requirements.md        # Sinh requirements từ website
    ├── workflow-generate-framework.md           # Thiết kế automation framework
    ├── workflow-generate-test-data.md           # Sinh test data
    ├── workflow-analyze-flaky-tests.md          # Phân tích flaky tests
    ├── workflow-generate-locator.md             # Sinh locator ổn định
    ├── workflow-generate-api-tests.md           # Sinh API tests từ Swagger
    ├── workflow-cross-module-testing.md         # Cross-module & ma trận kết hợp
    └── workflow-jira-integration.md            # Tích hợp Jira/Xray
```

## Keywords (Kích hoạt Power)

Power này được kích hoạt khi user nhắc đến:
- testing, qa, automation, playwright, selenium, appium
- test cases, manual testing, locator, pom, page object
- test data, flaky tests, api testing, rbt, risk based testing
- framework, testng, jira, xray

## Tác giả

**TDFS-Dom** — https://github.com/TDFS-Dom

## Repository

```
https://github.com/quangtv1006/qa-testing-kit
```

Bản gốc: https://github.com/TDFS-Dom/qa-testing-kit

## License

MIT
