# Workflow: Sinh Bug Report

> Biến mỗi test `SUSPECTED_PRODUCT_BUG` trong `results.md` thành một bug report có thể tái hiện. Chỉ ghi file Markdown, KHÔNG tự đẩy lên Jira.

## Điều kiện

- Phân giải `{slug}` theo `qa-contract.md`. Cần `05_execution/results.md` có ít nhất 1 dòng `SUSPECTED_PRODUCT_BUG`. Không có → báo "không có nghi lỗi sản phẩm", dừng.
- Nguồn đọc: `results.md`, `test-cases.md` (TC liên quan), `requirements.md` (REQ-ID liên quan), `junit/*.xml`, screenshot/trace/log trong phần Bằng chứng.
- Thư mục `07_bugs/` đã có bug cho cùng TC → hỏi user: cập nhật bug cũ hay tạo bug mới. KHÔNG ghi đè.

## Các bước thực hiện

### 1. Lập danh sách ứng viên
Mỗi dòng `SUSPECTED_PRODUCT_BUG` là một ứng viên. Hiển thị bảng `TC ID | REQ-ID | Mô tả ngắn | Bằng chứng`.

### 2. Loại trừ lỗi do test (⏸️ CHECKPOINT)
Trước khi gọi là bug sản phẩm, kiểm tra từng ứng viên:
- Lỗi có tái hiện thủ công được không? (hỏi user nếu không tự xác minh được)
- Lỗi xuất hiện ở môi trường khác hoặc lần chạy khác không?
- Có phải locator/wait/data sai? Nếu có, quay lại auto-heal theo `qa-contract.md`, không tạo bug.

Hỏi user chọn ứng viên nào thật sự là bug. KHÔNG tự quyết.

### 3. Viết bug report
Mỗi bug một file `07_bugs/BUG-{PROJECT}-{NNN}.md` (khóa `bugs`), theo mẫu:

```markdown
# BUG-{PROJECT}-{NNN}: {tiêu đề ngắn, nêu hiện tượng}

| Trường | Giá trị |
|---|---|
| Trạng thái | OPEN |
| Mức nghiêm trọng | Critical / Major / Minor / Trivial |
| Độ ưu tiên | High / Medium / Low |
| REQ-ID | {REQ-…} |
| TC ID | {…_TC_…} |
| Jira Key | (để trống nếu chưa tạo) |
| Phát hiện ngày | {date} |
| Môi trường | {url/device, OS, trình duyệt/phiên bản app, build} |

## Bước tái hiện
1. …

## Kết quả thực tế
…

## Kết quả mong đợi
Trích từ Expected Result của TC, không diễn giải lại.

## Bằng chứng
Đường dẫn screenshot, trace, log, đoạn JUnit.

## Ghi chú
Tần suất tái hiện (n/N lần), workaround nếu có.
```

### 4. Quy tắc nội dung
- **Mức nghiêm trọng** ảnh hưởng của lỗi tới người dùng; **độ ưu tiên** là thứ tự sửa. Chỉ đề xuất, user quyết định.
- Mong đợi lấy từ TC/REQ, KHÔNG tự nghĩ ra.
- Không ghi mật khẩu, token, dữ liệu cá nhân thật vào bug.
- Không phỏng đoán nguyên nhân gốc trong mã nguồn khi chưa đọc mã.

### 5. Cập nhật liên kết
- `results.md`: ghi `BUG-…` vào cột Ghi chú của TC tương ứng.
- Chạy lại `report` để `traceability.md` có cột Bug.

### 6. Bàn giao
Báo: số bug đã tạo, đường dẫn từng file, các ứng viên bị loại và lý do. Nhắc user tự đưa lên Jira nếu cần (kit chưa có tool tạo issue).

## Anti-Patterns

- ❌ Tạo bug cho test fail do locator/data/timing
- ❌ Tự đặt mức nghiêm trọng cuối cùng khi user chưa xác nhận
- ❌ Gộp nhiều lỗi khác nhau vào một bug
- ❌ Bug không có bước tái hiện hoặc không có bằng chứng
- ❌ Ghi đè bug cũ khi chưa hỏi user
