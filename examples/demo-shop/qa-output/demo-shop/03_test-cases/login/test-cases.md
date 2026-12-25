# Test Cases — demo-shop / login

> **DỮ LIỆU MINH HỌA (bịa).** Shop, URL, kết quả và lỗi trong file này không có thật. Dùng để tham chiếu định dạng, không phải báo cáo thật.

| TC ID | REQ-ID | Module | Test Scenario | Pre-Condition | Test Steps | Test Data | Expected Result | Priority | Tag | Jira Key |
|---|---|---|---|---|---|---|---|---|---|---|
| SHOP_LOGIN_TC_001 | REQ-LOGIN-01 | login | Đăng nhập thành công | Tài khoản đã tồn tại | 1. Mở /login 2. Nhập email, mật khẩu 3. Bấm Đăng nhập | Email: demo_user_01@shop.example.test; Mật khẩu: lấy từ biến SHOP_USER_PASSWORD | Chuyển tới /account, hiện lời chào | Critical | smoke,regression | |
| SHOP_LOGIN_TC_002 | REQ-LOGIN-02 | login | Sai mật khẩu | Tài khoản đã tồn tại | 1. Mở /login 2. Nhập email đúng, mật khẩu sai 3. Bấm Đăng nhập | Email: demo_user_01@shop.example.test; Mật khẩu: Wrong#Pass99 | Hiện "Email hoặc mật khẩu không đúng", vẫn ở /login | High | negative,regression | |
| SHOP_LOGIN_TC_003 | REQ-LOGIN-03 | login | Khóa tài khoản sau 5 lần sai | Tài khoản mới, chưa bị khóa | 1. Nhập sai mật khẩu 5 lần liên tiếp 2. Nhập mật khẩu đúng | Email: demo_lock_01@shop.example.test; Mật khẩu sai: Wrong#Pass99 | Lần 5 hiện "Tài khoản đã bị khóa 15 phút"; lần nhập đúng sau đó vẫn bị từ chối | High | negative,security | |
| SHOP_LOGIN_TC_004 | REQ-LOGIN-02 | login | Bỏ trống email | Không | 1. Mở /login 2. Để trống email, nhập mật khẩu 3. Bấm Đăng nhập | Email: (trống); Mật khẩu: Test#Pass123 | Hiện "Vui lòng nhập email" | Medium | negative | |
| SHOP_LOGIN_TC_005 | REQ-LOGIN-03 | login | Tài khoản tự mở khóa sau 15 phút | Tài khoản đã bị khóa | 1. Chờ 15 phút 2. Đăng nhập đúng | Email: demo_lock_01@shop.example.test | Đăng nhập được | Medium | regression | |
