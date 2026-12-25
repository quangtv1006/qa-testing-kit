# Test Plan — demo-shop

> **DỮ LIỆU MINH HỌA (bịa).** Shop, URL, kết quả và lỗi trong file này không có thật. Dùng để tham chiếu định dạng, không phải báo cáo thật.

## 1. Phạm vi
| Module | REQ-ID | In/Out | Lý do |
|---|---|---|---|
| login | REQ-LOGIN-01, REQ-LOGIN-02, REQ-LOGIN-03 | In | Luồng chính, chặn mọi chức năng sau |

## 2. Đánh giá rủi ro
| Module | Likelihood | Impact | Risk | Lý do |
|---|---|---|---|---|
| login | 2 | 3 | High (2×3=6) | Ảnh hưởng toàn bộ người dùng, có yêu cầu bảo mật |

## 3. Chiến lược
| Module | Mức rủi ro | Cách sinh TC | Automation |
|---|---|---|---|
| login | High | QUICK (ví dụ rút gọn) | Tag smoke + negative |

## 4. Môi trường & công cụ
URL: `https://shop.example.test` · Stack: Playwright TypeScript · Tài khoản test: biến `SHOP_USER_EMAIL`, `SHOP_USER_PASSWORD`.

## 5. Tiêu chí vào / ra
- Entry: requirements đã duyệt, môi trường truy cập được.
- Exit: 100% TC Critical/High đã chạy, không còn lỗi mở mức Critical, mọi REQ in scope có ít nhất 1 TC.

## 6. Rủi ro & giả định
Giả định số lần sai tối đa là 5 (chưa được PO xác nhận).

## 7. Câu hỏi còn mở
Thời gian khóa tài khoản.
