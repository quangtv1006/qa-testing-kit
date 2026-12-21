# Workflow: Sinh Test Plan

> Từ requirements → `test-plan.md`: phạm vi, chiến lược theo rủi ro, môi trường, tiêu chí vào/ra. Không sinh test case (việc của phase `test-cases`).

## Điều kiện

- Có `qa-output/{slug}/01_requirements/requirements.md` (khóa `requirements`). Thiếu → in đường dẫn và lệnh `requirements`, dừng.
- Phân giải `{slug}` theo `qa-contract.md`. Đọc `project-memory.md` nếu có (quyết định, known issues đã ghi).
- Đã có `test-plan.md` → hỏi user trước khi ghi đè.

## Các bước thực hiện

### 1. Xác định phạm vi
- Liệt kê module và REQ-ID từ `requirements.md`.
- Đánh dấu **In scope / Out of scope** cho từng module hoặc REQ-ID, kèm lý do. Điều chưa rõ → hỏi user, KHÔNG tự suy ra.

### 2. Đánh giá rủi ro từng module
`Risk = Likelihood (1-3) × Impact (1-3)` → 1-2 **Low**, 3-4 **Medium**, 6-9 **High**.
Mỗi điểm số ghi một câu lý do (ví dụ "Impact 3: lỗi gây sai số tiền"). Điểm số là đề xuất, user có quyền chỉnh.

### 3. Chiến lược test theo mức rủi ro

| Rủi ro | Cách tiếp cận test case | Kỹ thuật | Automation |
|---|---|---|---|
| High | FULL RBT (`workflow-generate-manual-testcases-rbt.md`) | EP, BVA, Decision Table, State Transition | Ưu tiên cao, đủ regression |
| Medium | QUICK có kiểm độ phủ REQ | EP, BVA | Tag `smoke` + case quan trọng |
| Low | QUICK, chỉ luồng chính | Happy path + 1-2 negative | Tùy chọn |

Loại test áp dụng (chức năng, API, phân quyền, tương thích…): chỉ ghi loại có trong requirements hoặc user yêu cầu.

### 4. Môi trường & công cụ
Điền từ thông tin thật: URL môi trường test, tài khoản test (**chỉ tên biến môi trường**, không ghi giá trị), stack automation đã chọn, trình duyệt/thiết bị cần phủ. Chưa biết → ghi `Chưa xác định` và đưa vào mục Câu hỏi.

### 5. Tiêu chí vào / ra
- **Entry:** requirements đã duyệt, môi trường truy cập được, dữ liệu test sẵn sàng.
- **Exit:** gợi ý mặc định (user chỉnh): 100% TC `Critical`/`High` đã chạy, không còn lỗi mở mức Critical, mọi REQ in scope có ít nhất 1 TC, test automation đạt Ngưỡng ổn định.

### 6. Rủi ro & giả định
Rủi ro dự án (môi trường, dữ liệu, phụ thuộc hệ thống ngoài), giả định, Known issues (CAPTCHA, 2FA…).

### 7. Duyệt
**DỪNG, chờ user duyệt** test plan. Sau khi duyệt: ghi quyết định vào `project-memory.md`, báo bước tiếp theo là `test-cases` cho module rủi ro cao trước.

## Template `test-plan.md`

```markdown
# Test Plan — {slug}
## 1. Phạm vi
| Module | REQ-ID | In/Out | Lý do |
## 2. Đánh giá rủi ro
| Module | Likelihood | Impact | Risk | Lý do |
## 3. Chiến lược
| Module | Mức rủi ro | Cách sinh TC | Automation |
## 4. Môi trường & công cụ
## 5. Tiêu chí vào / ra
## 6. Rủi ro & giả định
## 7. Câu hỏi còn mở
```

## Anti-Patterns

- ❌ Bịa lịch, nhân sự, URL hoặc tài khoản không có trong input
- ❌ Ghi giá trị credential vào file
- ❌ Gộp việc sinh test case vào test plan
