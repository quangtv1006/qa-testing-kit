# Execution Results — demo-shop / login

> **DỮ LIỆU MINH HỌA (bịa).** Shop, URL, kết quả và lỗi trong file này không có thật. Dùng để tham chiếu định dạng, không phải báo cáo thật.

Ngày: 2026-01-15 · Stack: Playwright TypeScript · Môi trường: https://shop.example.test · Chế độ: headless
Tổng: 3 PASS / 0 FAIL / 0 SKIP / 1 SUSPECTED_PRODUCT_BUG / 1 NOT_AUTOMATED

| TC ID | REQ-ID | Trạng thái | Số lần pass liên tiếp | Số vòng heal | Bằng chứng | Ghi chú |
|---|---|---|---|---|---|---|
| SHOP_LOGIN_TC_001 | REQ-LOGIN-01 | PASS | 3 | 0 | junit/login-20260115-0930.xml | |
| SHOP_LOGIN_TC_002 | REQ-LOGIN-02 | PASS | 3 | 0 | junit/login-20260115-0930.xml | |
| SHOP_LOGIN_TC_003 | REQ-LOGIN-03 | SUSPECTED_PRODUCT_BUG | 0 | 1 | screenshots/tc003-attempt6.png | Lần sai thứ 6 vẫn không bị khóa. Xem BUG-SHOP-001 |
| SHOP_LOGIN_TC_004 | REQ-LOGIN-02 | PASS | 3 | 0 | junit/login-20260115-0930.xml | |
| SHOP_LOGIN_TC_005 | REQ-LOGIN-03 | NOT_AUTOMATED | 0 | 0 | | Xem task.md |
