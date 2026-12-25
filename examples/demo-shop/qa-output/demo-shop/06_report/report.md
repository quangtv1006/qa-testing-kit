# Báo cáo kiểm thử — demo-shop

> **DỮ LIỆU MINH HỌA (bịa).** Shop, URL, kết quả và lỗi trong file này không có thật. Dùng để tham chiếu định dạng, không phải báo cáo thật.

Ngày: 2026-01-15 · Phạm vi: login

## 1. Tóm tắt
3 PASS / 0 FAIL / 0 SKIP / 1 SUSPECTED_PRODUCT_BUG / 1 NOT_AUTOMATED.
**Chưa đạt tiêu chí ra** của test-plan: còn 1 lỗi mở mức Major (BUG-SHOP-001) ở REQ-LOGIN-03.

## 2. Kết quả theo module
| Module | Tổng TC | PASS | FAIL | SKIP | Nghi lỗi SP | Chưa tự động |
|---|---|---|---|---|---|---|
| login | 5 | 3 | 0 | 0 | 1 | 1 |

## 3. Độ phủ yêu cầu
2/3 REQ có ít nhất 1 TC PASS. Chưa phủ: REQ-LOGIN-03.

## 4. Nghi lỗi sản phẩm
| TC ID | REQ-ID | Mô tả ngắn | Bằng chứng | Bug |
|---|---|---|---|---|
| SHOP_LOGIN_TC_003 | REQ-LOGIN-03 | Không khóa sau 5 lần sai | screenshots/tc003-attempt6.png | BUG-SHOP-001 |

## 5. Test không ổn định
Không có.

## 6. Rủi ro còn lại & khuyến nghị
REQ-LOGIN-03 là yêu cầu suy luận, chưa được PO xác nhận số lần sai và thời gian khóa. Nên xác nhận trước khi coi BUG-SHOP-001 là lỗi.

## 7. Giới hạn của báo cáo
Chỉ chạy Chromium headless. TC_005 chưa chạy vì cần chờ 15 phút thật. Không kiểm tra thiết bị di động.
