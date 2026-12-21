# Workflow: Sinh Manual Test Cases Nhanh (QUICK Mode)

> Mode QUICK — 1 lượt duy nhất, không chờ user giữa chừng. Phù hợp cho module đơn giản, requirements đã rõ ràng.

## Nguyên tắc

- Nếu phát hiện requirements quá phức tạp → **tự động chuyển sang FULL RBT** và thông báo user
- Tất cả output bằng **Tiếng Việt**

## Các bước thực hiện

1. **Đọc và hiểu requirements** được user cung cấp
2. **Xác định các luồng chính:** Happy Path, Negative Path, Boundary Cases
3. **Áp dụng kỹ thuật thiết kế test case:**
   - **Equivalence Partitioning (EP):** Chia input thành nhóm tương đương
   - **Boundary Value Analysis (BVA):** Test giá trị tại ranh giới
   - **Decision Table:** Liệt kê tổ hợp điều kiện (nếu có nhiều rules)
   - **State Transition:** Test chuyển đổi trạng thái (nếu có workflow)
4. **Sinh test cases đầy đủ fields:**
   - TC ID (định dạng theo `ID Conventions` trong `qa-contract.md`: `{PROJECT}_{MODULE}_TC_{NNN}`)
   - REQ-ID (yêu cầu mà TC kiểm tra; lấy từ `requirements.md`, KHÔNG tự bịa ID)
   - Module
   - Test Scenario / Test Case Title
   - Pre-conditions
   - Test Steps (đánh số)
   - Expected Results (đánh số tương ứng)
   - Test Data (**phải cụ thể**, không placeholder)
   - Priority (Critical / High / Medium / Low)
   - Tag (`smoke`, `regression`, `negative`… theo `qa-contract.md`)
   - Jira Key (để trống nếu chưa có)
5. **Xuất ra bảng Markdown chuẩn**, lưu vào `qa-output/{slug}/03_test-cases/{module_slug}/test-cases.md` (khóa `test_cases`)
6. **Tự kiểm độ phủ:** mỗi REQ-ID của module phải có ít nhất 1 TC. REQ nào chưa có TC → bổ sung hoặc ghi rõ lý do

## Bảng Output

```
| TC ID | REQ-ID | Module | Test Scenario | Pre-Condition | Test Steps | Test Data | Expected Result | Priority | Tag | Jira Key |
```

## Quy tắc Test Data

```
❌ Sai: "Nhập email hợp lệ"
✅ Đúng: "Nhập email: test_khachhang_01@domain.com"

❌ Sai: "Nhập giá trị vượt giới hạn"
✅ Đúng: "Nhập 256 ký tự vào trường Name (max: 255)"
```

## Anti-Patterns

- ❌ Sinh test data chung chung / placeholder
- ❌ Chỉ có Happy Path, thiếu Negative/Boundary
- ❌ Bỏ qua validation rules trong requirements
- ❌ Test Steps mơ hồ ("nhập dữ liệu" → phải ghi rõ nhập gì, ở đâu)

## Khi nào chuyển sang FULL RBT

Agent tự động đề xuất chuyển mode nếu:
- Requirements mơ hồ, cần hỏi Q&A
- Scope lớn (>3 modules)
- Logic nghiệp vụ phức tạp
- User yêu cầu Traceability Matrix hoặc Risk Assessment
