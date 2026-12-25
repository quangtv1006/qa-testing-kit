# Requirements — demo-shop

> **DỮ LIỆU MINH HỌA (bịa).** Shop, URL, kết quả và lỗi trong file này không có thật. Dùng để tham chiếu định dạng, không phải báo cáo thật.

## 1. Module: login

### 4.1. Tổng quan
Trang đăng nhập của cửa hàng trực tuyến mẫu `https://shop.example.test/login`.

### 4.2. Yêu cầu chức năng

#### REQ-LOGIN-01 — Đăng nhập thành công
- Nguồn: quan sát từ UI
- Mô tả: Là khách hàng, tôi muốn đăng nhập bằng email và mật khẩu để xem đơn hàng của mình.
- Acceptance Criteria: email và mật khẩu đúng → chuyển tới `/account`, hiện lời chào.

#### REQ-LOGIN-02 — Báo lỗi khi thông tin sai hoặc thiếu
- Nguồn: quan sát từ UI
- Mô tả: Là khách hàng, tôi muốn được báo lỗi rõ ràng khi nhập sai hoặc bỏ trống.
- Acceptance Criteria: sai mật khẩu → "Email hoặc mật khẩu không đúng"; bỏ trống email → "Vui lòng nhập email".

#### REQ-LOGIN-03 — Khóa tài khoản sau nhiều lần sai
- Nguồn: suy luận (xem câu hỏi mục 4.5)
- Mô tả: Là chủ shop, tôi muốn khóa tài khoản sau 5 lần nhập sai liên tiếp để chống dò mật khẩu.
- Acceptance Criteria: lần sai thứ 5 → báo "Tài khoản đã bị khóa 15 phút"; đăng nhập đúng trong thời gian khóa vẫn bị từ chối.

### 4.3. Đặc tả trường dữ liệu
| Tên trường | Loại UI | Validation | Ghi chú |
|---|---|---|---|
| Email | TextBox | Bắt buộc, đúng định dạng email | |
| Mật khẩu | Password | Bắt buộc, 8-64 ký tự | |

### 4.5. Câu hỏi cho PO
1. Số lần sai tối đa và thời gian khóa là bao nhiêu? (REQ-LOGIN-03 đang là suy luận)
