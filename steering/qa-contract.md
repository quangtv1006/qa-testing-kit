# QA Testing Kit — Contract

Core contract cho QA Testing Kit Power. File này được load TRƯỚC mọi steering file khác.

## Defaults

- Language: `vi` (Vietnamese)
- Communication: Tiếng Việt cho giải thích, Tiếng Anh cho code
- Architecture: Page Object Model (POM)
- Viewport: 1920×1080 (desktop debug)
- Browser: Headed mode khi debug, Headless khi CI/CD
- Wait strategy: Smart waits only (NGHIÊM CẤM hard sleep)
- Test data: Random + traceable (`<prefix>_<testName>_<timestamp>`)

## QA Lifecycle

```
requirements → test-plan → test-cases → automation → execution → report
```

| Phase | Command | Output |
|---|---|---|
| 1. Requirements | `requirements` | requirements.md |
| 2. Test Plan | `test-plan` | test-plan.md |
| 3. Test Cases | `test-cases` | test-cases.md (Markdown table) |
| 4. Automation | `automation` | Page Objects + Test classes |
| 5. Execution | `execution` | Test results (PASS/FAIL/SKIP) |
| 6. Report | `report` | Execution summary + artifacts |

## Paths

```yaml
project_root: qa-output/{slug}/
project_home: qa-output/{slug}/PROJECT.md
requirements: qa-output/{slug}/01_requirements/requirements.md
test_plan: qa-output/{slug}/02_test-plan/test-plan.md
test_cases: qa-output/{slug}/03_test-cases/{module_slug}/test-cases.md
automation_pages: qa-output/{slug}/04_automation/src/pages/
automation_tests: qa-output/{slug}/04_automation/src/tests/
automation_utils: qa-output/{slug}/04_automation/src/utils/
execution_results: qa-output/{slug}/05_execution/results.md
execution_task: qa-output/{slug}/05_execution/task.md
execution_junit: qa-output/{slug}/05_execution/junit/
report: qa-output/{slug}/06_report/report.md
locator_collection: qa-output/{slug}/04_automation/locator-collection.md
project_memory: qa-output/{slug}/project-memory.md
jira_requirements: qa-output/{slug}/01_requirements/jira/{EPIC_KEY}/{ISSUE_KEY}/
traceability: qa-output/{slug}/06_report/traceability.md
bugs: qa-output/{slug}/07_bugs/
```

> **Quy ước:** mọi workflow PHẢI dùng các khóa trong khối `Paths` này, KHÔNG tự đặt đường dẫn riêng. Cần artifact mới → thêm khóa vào đây trước.

## ID Conventions (truy vết)

Nguồn duy nhất cho định dạng ID. Mọi workflow tham chiếu mục này, KHÔNG tự đặt định dạng riêng.

| Loại | Định dạng | Ví dụ |
|---|---|---|
| Module slug | chữ thường, `-` ngăn cách | `login`, `order-checkout` |
| `{MODULE}` trong ID | module slug viết HOA, `-` → `_` | `LOGIN`, `ORDER_CHECKOUT` |
| REQ-ID | `REQ-{MODULE}-{NN}` (NN: 01, 02… trong module) | `REQ-LOGIN-03` |
| TC ID | `{PROJECT}_{MODULE}_TC_{NNN}` | `SHOP_LOGIN_TC_001` |
| Bug ID | `BUG-{PROJECT}-{NNN}` | `BUG-SHOP-001` |
| Jira Key | key Jira/Xray của test, để trống nếu chưa có | `SHOP-123` |
| Tag | `smoke`, `regression`, `negative`, `security`… (nhiều tag cách nhau bởi dấu phẩy) | `smoke,regression` |

Quy tắc:
- ID đã cấp là **cố định**: không đổi số, không tái sử dụng khi xóa. Yêu cầu hoặc TC bị bỏ → đánh dấu `DEPRECATED`, không xóa dòng.
- Mỗi TC tham chiếu **ít nhất 1 REQ-ID** (cột `REQ-ID`, nhiều REQ cách nhau bởi dấu phẩy). TC không có REQ → ghi rõ lý do vào `project-memory.md`.
- Mỗi test automation chứa **đúng 1 TC ID** trong tên test, và TC ID phải hiện trong tên test ở báo cáo JUnit XML:
  - Playwright/TS: `test('[SHOP_LOGIN_TC_001] đăng nhập thành công', …)`
  - Java/TestNG (Selenium, Appium): tên method chứa TC ID, ví dụ `testSHOP_LOGIN_TC_001_validLogin()`
- Truy vết đi theo chuỗi: `REQ-ID → TC ID → test → kết quả → bug` (tổng hợp ở `traceability.md`). Bug ID cố định như các ID khác, bug đóng đánh dấu `CLOSED`, không xóa file.

## Commands & Prerequisites

| Command | Module Required | Requires | Outputs |
|---|---|---|---|
| requirements | No | URL hoặc tài liệu input | requirements.md |
| test-plan | No | requirements | test-plan.md |
| test-cases | Yes (module) | requirements hoặc test-plan | test-cases.md |
| automation | Yes (module) | test-cases + URL app | Page Objects + Tests |
| execution | Yes (module) | automation code | results.md, task.md, junit/*.xml |
| report | No | ít nhất 1 execution result | report.md |
| locator | No | URL app | locator-collection.md |
| framework | No | — (standalone) | Full project scaffold |
| flaky-analysis | No | test code + error logs | analysis + fix |
| test-data | Yes (module) | test-cases hoặc requirements | test-data.json |
| cross-module | No | requirements (nhiều modules) | matrix + data |
| jira-fetch | No | Jira credentials configured | requirements.md |
| xray-push | No | `05_execution/junit/*.xml` + Xray credentials | import confirmation |
| impact | No | ít nhất requirements | (analysis only) |
| status | No | — | (inspection only) |
| next | No | — | (recommendation only) |

## Resolution Rules

### Slug
1. Prefer explicit `--slug` từ user
2. Otherwise inspect directories under `qa-output/`
3. If more than one slug → stop and ask

### Module
1. For module-required commands, prefer explicit `--module`
2. If exactly one module directory exists → use it
3. If multiple → stop and ask
4. Never infer from partial matches

## Behavior Rules

### Fail-Closed
- Never silently choose slug or module
- If prerequisite missing → print exact path + command to run, then stop
- If ambiguous → stop and ask

### Overwrite Protection
Before mutating test-cases, automation code, or reports:
1. Check if target output path exists
2. If exists → print path and ask whether to overwrite
3. If no explicit approval → stop

### Impact-First Rule
- Khi user yêu cầu thay đổi requirements hoặc test cases đã có → route qua `impact` trước
- Bare correction ("thêm field X vào form") = impact input
- Chỉ mutate sau khi user approve impact analysis

### Execution Lock
After user approves a mutating step:
- Keep that step locked for the rest of the run
- Do not reopen discovery
- Only break lock when scope becomes genuinely ambiguous

### Auto-Heal Rule (E3)
Khi test FAIL trong execution phase:
- Tự đọc log → phân tích → sửa → chạy lại (tối đa 5 vòng)
- CẤM hỏi user trong quá trình fix
- Chỉ hỏi khi: business rule mâu thuẫn, server inaccessible, nghi lỗi sản phẩm (xem dưới), hoặc hết 5 vòng

**Phạm vi được sửa:**
- ✅ Được sửa: locator, wait/sync, test data, setup/teardown
- ❌ KHÔNG được sửa: expected result, assertion; KHÔNG xóa, skip hoặc comment-out test để cho pass

**Phân loại lỗi trước mỗi vòng sửa:**
1. Lỗi test (locator hỏng, timing, data trùng) → sửa trong phạm vi trên
2. Nghi lỗi sản phẩm (UI/hành vi đúng như mô tả nhưng kết quả khác expected của TC đã duyệt) → **dừng heal**, ghi trạng thái `SUSPECTED_PRODUCT_BUG` kèm bằng chứng (log, screenshot, step) vào `results.md`, rồi hỏi user

Mỗi vòng heal ghi một dòng nhật ký (lỗi gì → sửa gì) vào `task.md`.

### Ngưỡng ổn định (Stability Threshold)
Test chỉ được coi là ổn định khi pass **liên tiếp**:
- **Mặc định: 3 lần**
- **Mức cao: 5 lần**, trong đó có 1 lần chạy song song (nhiều worker), áp dụng khi test nằm trong mục "Known flaky tests" của `project-memory.md` hoặc đã phải heal từ 3 vòng trở lên

Mọi workflow tham chiếu ngưỡng này, KHÔNG tự đặt con số riêng.

### Large Artifact Write Protocol
Khi generating artifacts >100 lines:
1. Write skeleton first (headings, structure)
2. Append content sequentially (module by module, TC by TC)
3. Never assemble full artifact in memory then flush

### Source of Truth Order
1. `requirements.md` (primary after scope lock)
2. `test-plan.md` (secondary)
3. User input (fallback)

### Next Step Order
`requirements → test-plan → test-cases → automation → execution → report`

## Security Rules (ƯU TIÊN CAO NHẤT)

- **CẤM** đọc file `.env` trực tiếp
- **CẤM** in credentials ra chat
- **CẤM** commit file chứa credentials
- Credentials chỉ qua environment variables

## Tech Stack

| Platform | Framework | Language | Runner |
|---|---|---|---|
| Web | Playwright | TypeScript | Playwright Test |
| Web | Playwright | Java | TestNG |
| Web | Playwright | Python | Pytest |
| Web | Selenium | Java | TestNG |
| Mobile | Appium | Java | TestNG |
| API | REST Assured | Java | TestNG |
| API | Playwright API | TypeScript | Playwright Test |

## Project Memory

File `project-memory.md` lưu trữ:
- Canonical vocabulary (tên module, tên field chuẩn)
- Approved decisions (tech stack, framework choice)
- Assumptions (khi user không trả lời Q&A)
- Corrections (thay đổi đã approve qua impact)
- Known issues (CAPTCHA, 2FA, external dependencies)
- Known flaky tests (tên test, nguyên nhân gốc, cách đã sửa, ngày) — dùng để chọn Ngưỡng ổn định mức cao

Cập nhật project-memory sau mỗi phase hoàn thành.
