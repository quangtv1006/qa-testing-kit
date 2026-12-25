# BUG-SHOP-001: Tài khoản không bị khóa sau 5 lần nhập sai mật khẩu

> **DỮ LIỆU MINH HỌA (bịa).** Shop, URL, kết quả và lỗi trong file này không có thật. Dùng để tham chiếu định dạng, không phải báo cáo thật.

| Trường | Giá trị |
|---|---|
| Trạng thái | OPEN |
| Mức nghiêm trọng | Major |
| Độ ưu tiên | High |
| REQ-ID | REQ-LOGIN-03 |
| TC ID | SHOP_LOGIN_TC_003 |
| Jira Key | |
| Phát hiện ngày | 2026-01-15 |
| Môi trường | https://shop.example.test, Chromium 130, build 2026.01.14 |

## Bước tái hiện
1. Mở /login.
2. Nhập demo_lock_01@shop.example.test cùng mật khẩu sai 5 lần liên tiếp.
3. Nhập lần thứ 6 với mật khẩu đúng.

## Kết quả thực tế
Không có thông báo khóa; lần thứ 6 đăng nhập thành công.

## Kết quả mong đợi
Lần sai thứ 5 hiện "Tài khoản đã bị khóa 15 phút"; đăng nhập đúng trong thời gian khóa vẫn bị từ chối (theo TC SHOP_LOGIN_TC_003).

## Bằng chứng
screenshots/tc003-attempt6.png

## Ghi chú
Tái hiện 3/3 lần. REQ-LOGIN-03 là yêu cầu suy luận, cần PO xác nhận ngưỡng trước khi sửa.
