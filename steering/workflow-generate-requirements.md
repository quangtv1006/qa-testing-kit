# Workflow: Sinh Requirements từ Website/Module

> Phân tích UI/DOM của trang web và sinh tài liệu Yêu cầu (Requirements) chi tiết.

## Các bước thực hiện

### 1. Tiếp nhận thông tin

- Lấy URL trang web, tên module, hoặc mô tả/hình ảnh từ user
- Hỏi thông tin đăng nhập hoặc trạng thái đặc biệt nếu cần

### 2. Khảo sát hệ thống (Recon)

- Dùng browser tools/MCP để truy cập module
- Inspect HTML, DOM, forms, buttons, validation messages
- **Không tự đoán** trường thông tin nếu không nhìn thấy trên UI thực tế

### 3. Phân tích chức năng

- Phân tích User Flows
- Ghi nhận trường dữ liệu (TextBox, Dropdown, Checkbox...)
- Ghi nhận Business Rules: mandatory fields, format, giới hạn ký tự

### 4. Biên soạn tài liệu Requirements

Cấu trúc output:

#### 4.1. Tổng quan (Overview)
Mục đích của module/trang.

#### 4.2. Yêu cầu chức năng (Functional Requirements)
Mỗi yêu cầu có **REQ-ID** theo `ID Conventions` trong `qa-contract.md` (`REQ-{MODULE}-{NN}`). ID cố định, không đổi số khi sửa hoặc xóa yêu cầu (đánh dấu `DEPRECATED`).

User Stories / Use Cases:
- REQ-ID
- Tên tính năng
- Nguồn: `quan sát từ UI` hoặc `suy luận` (yêu cầu `suy luận` phải có trong mục 4.5 để hỏi PO)
- Mô tả: "Là một người dùng, tôi muốn... để có thể..."
- Acceptance Criteria

#### 4.3. Đặc tả Trường Dữ liệu (Field Specifications)
Bảng Markdown:
| Tên Trường | Loại UI | Validation Rules | Ghi chú |
|---|---|---|---|

#### 4.4. Luồng xử lý & Báo lỗi (Business Rules & Validations)
Validation Messages khi nhập sai dữ liệu.

#### 4.5. Câu hỏi/Làm rõ với PO-User
Liệt kê các điểm chưa rõ từ UI.

### 5. Delivery

- Format Markdown, Tiếng Việt
- Phân giải `{slug}` theo Resolution Rules trong `qa-contract.md` (không tự chọn khi có nhiều slug)
- Lưu file: `qa-output/{slug}/01_requirements/requirements.md` (khóa `requirements` trong `Paths` của contract)
- Nhiều module: mỗi module là một section `## Module: {module_slug}` trong cùng file, để `next` và `status` đếm được module
- Nếu file đã tồn tại → hỏi user trước khi ghi đè (Overwrite Protection)
