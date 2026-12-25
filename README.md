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

## Cách sử dụng

Mở công cụ tại **thư mục dự án cần test** (kết quả được ghi vào `qa-output/{slug}/` ở đó), rồi mô tả yêu cầu bằng tiếng Việt. Muốn gọi đích danh kit thì nhắc tên `qa-testing-kit`. Trong Claude Code có thể gõ `/qa-testing-kit <yêu cầu>` (nếu cài dạng plugin: `/qa-testing-kit:qa-testing-kit`).

Hai khái niệm dùng trong các ví dụ:
- `slug`: tên ngắn của dự án, ví dụ `shop`.
- `module`: chức năng đang test, ví dụ `login`.

Nên ghi rõ cả hai. Kit sẽ hỏi lại khi có nhiều dự án hoặc nhiều module mà không biết chọn cái nào.

### Dạng đơn giản

Chỉ cần làm một việc, không cần đi hết quy trình.

Sinh test case từ mô tả chức năng:

```text
Dùng qa-testing-kit cho dự án shop, module login.
Yêu cầu: đăng nhập bằng email và mật khẩu; sai 5 lần thì khóa 15 phút.
Ghi requirements từ mô tả này rồi sinh test case nhanh.
```

Kết quả:

```
qa-output/shop/
├── 01_requirements/requirements.md
└── 03_test-cases/login/test-cases.md
```

Một số việc khác:

| Muốn làm gì | Câu lệnh mẫu | Cần có |
|---|---|---|
| Tìm locator | "Sinh locator cho form đăng nhập tại `<URL>`" | URL ứng dụng, agent mở được trình duyệt |
| Dựng khung automation | "Scaffold project Playwright TypeScript" | Không cần gì |
| Sửa test chập chờn | "Phân tích flaky test này" | Code test và log lỗi |

### Full life cycle

```
requirements → test-plan → test-cases → automation → execution → bug report → report
```

Gõ lần lượt từng câu, xem kết quả rồi mới sang bước tiếp. Các bước `test-cases`, `automation`, `execution` làm theo từng module.

| # | Bước | Câu lệnh mẫu | Kết quả trong `qa-output/shop/` | Phần của bạn |
|---|---|---|---|---|
| 1 | Requirements | "Dự án shop: sinh requirements cho module login từ `<URL hoặc tài liệu>`" | `01_requirements/requirements.md` | Rà lại, bổ sung quy tắc còn thiếu |
| 2 | Test plan | "Lập test plan cho shop" | `02_test-plan/test-plan.md` | Duyệt test plan |
| 3 | Test case | "Sinh test case đầy đủ theo RBT cho module login" | `03_test-cases/login/test-cases.md` | Trả lời câu hỏi, xác nhận qua các bước |
| 4 | Automation | "Sinh automation Playwright TypeScript cho module login, URL `<URL>`" | `04_automation/` | Cung cấp URL, đặt tài khoản test qua biến môi trường |
| 5 | Execution | "Chạy test module login" | `05_execution/` (`results.md`, JUnit XML) | Trả lời khi kit nghi là lỗi sản phẩm |
| 6 | Bug report | "Tạo bug report cho các test nghi lỗi sản phẩm" | `07_bugs/` | Chọn lỗi nào đúng là bug |
| 7 | Report | "Lập báo cáo và traceability cho shop" | `06_report/` | Đọc báo cáo, quyết định release |

Bước 6 chỉ cần khi có test ở trạng thái `SUSPECTED_PRODUCT_BUG`. Với module đơn giản, ở bước 3 có thể yêu cầu "sinh test case nhanh".

Trong lúc làm:

- **"Trạng thái dự án shop"**: xem đã xong đến đâu.
- **"Tiếp tục"**: kit đề xuất bước kế tiếp.
- **Yêu cầu thay đổi** (ví dụ "thêm ô Remember me"): kit phân tích ảnh hưởng trước, bạn duyệt rồi mới sửa.
- **Khi cần thêm**: sinh test data, sinh API test từ Swagger, ma trận cross-module, phân tích flaky test.
- **Jira/Xray** (cần cài MCP ở trên): lấy yêu cầu từ Jira ở bước 1, đẩy kết quả lên Xray sau bước 5.

Kiểm tra lại tính nhất quán giữa requirements, test case, kết quả và bug (đường dẫn dưới đây là khi cài cho Claude Code, công cụ khác xem bảng ở phần Cài đặt):

```bash
node ~/.claude/skills/qa-testing-kit/tools/check-artifacts.js qa-output/shop
```

Xem bộ đầu ra mẫu ở [`examples/`](examples/README.md).

## Cấu trúc

```
qa-testing-kit/
├── POWER.md                                    # Main documentation + global rules
├── mcp.json                                    # MCP server config (Jira/Xray)
├── install.js                                  # Trình cài cho Claude Code, Codex, Antigravity
├── skills/qa-testing-kit/SKILL.md              # Skill dùng chung cho 3 công cụ
├── .claude-plugin/                             # Manifest plugin Claude Code
├── .antigravity-plugin/                        # Manifest plugin Antigravity
├── README.md                                   # Hướng dẫn cài đặt và sử dụng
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
