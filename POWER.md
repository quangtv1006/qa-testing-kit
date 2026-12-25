---
name: "qa-testing-kit"
displayName: "QA Testing Kit"
description: "Bộ Kit QA Testing toàn diện cho Manual & Automation Testing — hỗ trợ Playwright, Selenium, Appium (Java only, kèm template `templates/appium/`). Sinh test cases, automation scripts, locators, test data, và phân tích flaky tests."
keywords: ["testing", "qa", "automation", "playwright", "selenium", "appium", "test cases", "manual testing", "locator", "pom", "page object", "test data", "flaky tests", "api testing", "rbt", "framework", "testng", "jira", "xray"]
author: "TDFS-Dom"
---

# QA Testing Kit — Kiro Power

Bộ Kit QA Testing toàn diện cho cả Manual & Automation Testing. Hỗ trợ Playwright, Selenium, Appium (Java only, kèm template `templates/appium/`) với MCP server cho Jira/Xray integration.

## Overview

Power này cung cấp **lifecycle-driven QA workflow** — từ phân tích yêu cầu đến báo cáo kết quả, với state tracking và impact analysis.

**QA Lifecycle:**
```
requirements → test-plan → test-cases → automation → execution → report
```

**Key capabilities:**
- Phân tích yêu cầu (Requirements Analysis) từ website/Jira
- Thiết kế test cases (QUICK mode & FULL RBT 6 bước)
- Sinh automation scripts (Playwright, Selenium, Appium Java kèm template `templates/appium/`)
- Sinh test data có cấu trúc (positive, negative, boundary, combinatorial)
- Phân tích & sửa flaky tests
- Sinh locators ổn định
- Thiết kế automation framework
- Tích hợp Jira/Xray (fetch requirements, push results)
- Truy vết REQ-ID → TC ID → test → kết quả (traceability.md)
- Sinh test plan, chạy test (xuất JUnit) và báo cáo
- State-aware continuation (biết đang ở đâu, recommend next step)
- Impact analysis (đánh giá ảnh hưởng khi thay đổi)

## Available MCP Servers

### jira-xray

**Connection:** `npx -y qa-testing-kit-jira-mcp@latest`

| Tool | Mô tả |
|---|---|
| `fetch_jira_issue` | Lấy 1 Jira issue theo key → markdown/json |
| `fetch_jira_issues` | Lấy nhiều issues (project/type/JQL) |
| `fetch_epic_children` | Lấy children của Epic |
| `xray_authenticate` | Xác thực Xray Cloud API |
| `xray_import_results` | Import test results (Playwright/JUnit) lên Xray |
| `test_jira_connection` | Test kết nối Jira API |

**Environment Variables:**

| Variable | Mô tả |
|---|---|
| `JIRA_BASE_URL` | URL Jira instance |
| `JIRA_DEPLOYMENT` | `cloud` hoặc `server` (Server/Data Center). Bỏ trống → tự đoán: URL chứa `atlassian.net` là cloud, còn lại là server. Cloud dùng REST v3 + `/search/jql`, server dùng REST v2 |
| `JIRA_EMAIL` | Email tài khoản (Cloud) |
| `JIRA_API_TOKEN` | API Token (Cloud) |
| `JIRA_PAT` | Personal Access Token (Server/DC) |
| `JIRA_PROJECT_KEY` | Project key mặc định |
| `XRAY_PLATFORM` | `cloud` hoặc `server` |
| `XRAY_CLIENT_ID` | Xray Client ID |
| `XRAY_CLIENT_SECRET` | Xray Client Secret |

## When to Load Steering Files

### Always-loaded (core contract + routing)
- Understanding QA lifecycle, paths, prerequisites, behavior rules → `qa-contract.md`
- Routing user intent to correct workflow → `qa-routing.md`

### On-demand (load per active command)
- Detecting next step in lifecycle → `qa-skill-next.md`
- Analyzing change impact before mutation → `qa-impact.md`
- Token budget management → `qa-token-budget.md`
- Writing automation tests → `automation-rules.md`
- Finding/generating locators → `locator-strategy.md`
- Working with Playwright → `playwright-rules.md`
- Working with Selenium → `selenium-rules.md`
- Working with Appium (Java only) → `appium-rules.md`; template scaffold: `templates/appium/`
- Scaffold web: `templates/playwright/` (TypeScript), `templates/selenium/` (Java)
- Generating test plan → `workflow-generate-test-plan.md`
- Generating test cases quickly → `workflow-generate-testcases-quick.md`
- Generating test cases with RBT 6-step → `workflow-generate-manual-testcases-rbt.md`
- Converting test cases to automation → `workflow-generate-automation.md`
- Running tests, JUnit + results → `workflow-execute-tests.md`
- Report + traceability → `workflow-generate-report.md`
- Bug report từ test nghi lỗi sản phẩm → `workflow-generate-bug-report.md`
- Kiểm tra nhất quán artifact: `node tools/check-artifacts.js qa-output/{slug}`; ví dụ mẫu ở `examples/`
- Pairwise: cross-module gọi `tools/pairwise.js` (Node ≥ 18, test bằng `node --test tools/test/`)
- Generating requirements from website → `workflow-generate-requirements.md`
- Designing automation framework → `workflow-generate-framework.md`
- Generating test data → `workflow-generate-test-data.md`
- Analyzing flaky tests → `workflow-analyze-flaky-tests.md`
- Generating stable locators → `workflow-generate-locator.md`
- Generating API tests from Swagger → `workflow-generate-api-tests.md`
- Cross-module combinatorial testing → `workflow-cross-module-testing.md`
- Jira/Xray integration → `workflow-jira-integration.md`

## Quick Start

### Bắt đầu dự án QA mới
```
Tôi có URL website, hãy phân tích và sinh requirements
```

### Tiếp tục dự án
```
Tiếp tục dự án, bước tiếp theo là gì?
```

### Sinh test cases nhanh
```
Sinh test cases từ requirements này
```

### Sinh automation
```
Convert test cases sang Playwright automation
```

### Đánh giá thay đổi
```
Thêm validation cho field email — đánh giá ảnh hưởng
```

## Output Directory Structure

```
qa-output/{slug}/
├── PROJECT.md                          # Project overview + status
├── project-memory.md                   # Decisions, vocabulary, corrections
├── 01_requirements/
│   └── requirements.md
├── 02_test-plan/
│   └── test-plan.md
├── 03_test-cases/
│   ├── {module-a}/test-cases.md
│   └── {module-b}/test-cases.md
├── 04_automation/
│   ├── locator-collection.md
│   └── src/
│       ├── pages/
│       ├── tests/
│       └── utils/
├── 05_execution/
│   ├── task.md
│   ├── results.md
│   └── junit/                          # JUnit XML mỗi lần chạy (import Xray)
└── 06_report/
    ├── report.md
    └── traceability.md                 # REQ → TC → test → kết quả → bug
└── 07_bugs/
    └── BUG-{PROJECT}-{NNN}.md
```

## Behavior Rules (Summary)

Full rules in `qa-contract.md`. Key points:

1. **Fail-Closed** — Never guess slug/module. Ask if ambiguous.
2. **Overwrite Protection** — Ask before mutating existing artifacts.
3. **Impact-First** — Changes to existing artifacts go through impact analysis first.
4. **Auto-Heal (E3)** — Test FAIL → self-fix loop (max 5 rounds), no user questions. Chỉ sửa locator/wait/data/setup; KHÔNG sửa expected result hay skip test; nghi lỗi sản phẩm → dừng và hỏi. Ổn định = 3 lần pass liên tiếp (5 lần cho test từng flaky).
5. **Smart Waits Only** — NGHIÊM CẤM `Thread.sleep()` / `waitForTimeout()`.
6. **POM Mandatory** — Page Object Model for all automation.
7. **Traceable Data** — All test data: `<prefix>_<testName>_<timestamp>`.
8. **Security** — Never read .env, never print credentials.

## Tech Stack

| Platform | Framework | Language | Runner |
|---|---|---|---|
| Web | Playwright | TypeScript/Java/Python | Playwright Test/TestNG/Pytest |
| Web | Selenium | Java | TestNG |
| Mobile | Appium | Java | TestNG |
| API | REST Assured | Java | TestNG |
| API | Playwright API | TypeScript | Playwright Test |


---

## Changelog
### Chưa phát hành
- Cài được cho Claude Code, Codex, Antigravity: `skills/qa-testing-kit/SKILL.md`, `install.js`, manifest `.claude-plugin/` và `.antigravity-plugin/`
- Đưa dữ liệu mẫu `examples/demo-shop/` vào git (trước đây bị `.gitignore` loại nên test `check-artifacts` fail trên bản clone)
- Thêm workflow `test-plan`, `execution`, `report` (trước đây chỉ mượn bước của workflow khác)
- Thêm ID Conventions (REQ-ID, TC ID, Jira Key, Tag) và `traceability.md`; bảng test case thêm cột REQ-ID, Tag, Jira Key; TC ID bắt buộc trong tên test
- Execution xuất JUnit XML vào `05_execution/junit/`; `xray-push` mặc định dùng JUnit
- Bỏ "Selenium + Python" khỏi bảng stack (chưa có template/ví dụ)
- Ghi chú: TC ID trong tên test chưa áp dụng cho test mẫu trong `templates/appium/`
- Thêm workflow `bug-report` (BUG-ID, thư mục `07_bugs/`, cột Bug trong `traceability.md`)
- Thêm `tools/pairwise.js` (all-pairs có ràng buộc, tự kiểm độ phủ) và `tools/check-artifacts.js` (kiểm tra nhất quán REQ/TC/kết quả/bug), có test `node --test tools/test/`
- Mở rộng API tests (contract, phân trang, idempotency, xác thực nhiều bước, TC ID + JUnit) và flaky analysis (đo tỉ lệ fail, phụ thuộc thứ tự, thời gian, quarantine)
- Thêm template `templates/playwright/` (3/3 pass với Chrome đã cài) và `templates/selenium/` (3/3 pass, Chrome 159 headless); thêm `examples/demo-shop/` (dữ liệu minh họa)

### Chưa phát hành (2026-11-14)
- Chạy thật smoke test Appium (app Settings) trên emulator Pixel_6, Android 17 (API 37.2), Appium server 3.9.0 + uiautomator2 8.7.3, java-client 9.5.0: 10/10 pass khi server chạy với `--allow-insecure=uiautomator2:adb_shell`; không có cờ thì 9/10 (`androidSpecificApis` fail ở `mobile: shell`). Mỗi session Appium cần emulator/device riêng (UiAutomator2 dùng cổng cố định 6790 trên device). Template tăng `uiautomator2ServerLaunchTimeout`/`adbExecTimeout` lên 90s/60s cho emulator chậm. iOS/XCUITest, device thật, Appium 2.x chưa chạy. Chi tiết: `.agents/tasks/appium-device-run-report.md`

### v1.2.0 (2026-11-11)
- Viết lại `appium-rules.md` (Java only, Appium 2.x, java-client 9.x), chỉ dùng API đã compile
- Thêm template `templates/appium/` (Maven, TestNG, DriverFactory, GestureHelper, Screen Object); đã compile, chưa chạy trên device
- Routing mobile/Android/iOS/Appium; đồng bộ locator order; thêm mục Mobile/Appium flaky
- Ghi chú import kết quả Appium lên Xray bằng `format: "junit"`

### v1.1.0 (2025-05-06)
- Added lifecycle-driven architecture (qa-contract, qa-routing, qa-impact, qa-skill-next, qa-token-budget)
- State-aware continuation: "tiếp tục" → inspect artifacts → recommend next step
- Impact-first rule: changes go through triage before mutation
- Output directory structure chuẩn hóa (`qa-output/{slug}/`)
- Project memory pattern for cross-session continuity

### v1.0.0 (2025-05-06)
- Initial release
- 16 steering files (5 rules + 11 workflows)
- MCP server for Jira/Xray (6 tools)
- Full coverage: Manual TC, Automation, Framework, API, Locator, Flaky, Test Data, Cross-module, Jira/Xray
