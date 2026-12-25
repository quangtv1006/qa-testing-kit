---
name: qa-testing-kit
description: Quy trình QA/kiểm thử phần mềm (requirements → test plan → test case → automation → execution → report). Dùng khi người dùng cần sinh test plan, test case (nhanh hoặc RBT), test data, locator, script Playwright/Selenium/Appium, API test, phân tích flaky test, bug report, traceability, hoặc lấy issue Jira / đẩy kết quả lên Xray.
---

# QA Testing Kit

## KIT_ROOT

`KIT_ROOT` là thư mục của kit, nơi có `steering/`, `templates/`, `tools/`, `examples/`, `mcp-server/`.

Thư mục skill: `${CLAUDE_SKILL_DIR}` (nếu công cụ của bạn không thay biến này, dùng thư mục chứa file SKILL.md đang đọc).

- Có `steering/` trong thư mục skill → đó là `KIT_ROOT` (cài bằng `install.js`).
- Không có → `KIT_ROOT` là thư mục cha hai cấp (cài dạng plugin, SKILL.md nằm ở `skills/qa-testing-kit/`).

Mọi đường dẫn `steering/…`, `templates/…`, `tools/…`, `examples/…` mà kit nhắc tới đều tính từ `KIT_ROOT`. Ví dụ: `node "KIT_ROOT/tools/pairwise.js" input.json --format md`.

## Cách dùng

1. Luôn đọc trước `steering/qa-contract.md` (đường dẫn, ID, quy tắc an toàn).
2. Chọn lệnh theo `steering/qa-routing.md`.
3. Chỉ đọc file workflow/rules mà lệnh đó cần (bảng ở `steering/qa-token-budget.md`). Không đọc hết.

## Lưu ý theo môi trường

- `qa-output/{slug}/` nằm trong thư mục dự án đang làm việc, KHÔNG ghi vào `KIT_ROOT`. Template phải copy sang dự án rồi mới sửa/build.
- "Browser tools / Playwright MCP" trong kit: dùng Playwright MCP nếu có, nếu không thì dùng công cụ trình duyệt sẵn có của agent. Không có công cụ nào → nói rõ, KHÔNG đoán locator.
- Jira/Xray: cần MCP server `jira-xray` (mã nguồn ở `mcp-server/`, cách đăng ký trong `README.md`). Chưa đăng ký → báo người dùng. KHÔNG chạy `npx qa-testing-kit-jira-mcp`: gói này chưa có trên npm.
