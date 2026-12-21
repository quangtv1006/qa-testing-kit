# Ví dụ đầu ra mẫu

`demo-shop/qa-output/demo-shop/` là một bộ artifact nhỏ cho cửa hàng giả định, đi từ requirements đến bug report. **Toàn bộ dữ liệu là bịa để minh họa định dạng**, không phải kết quả của dự án thật.

Bộ mẫu cố ý có một REQ chưa phủ (REQ-LOGIN-03), một test `NOT_AUTOMATED` và một bug, để thấy cách kit trình bày các tình huống đó.

Kiểm tra tính nhất quán (mọi REQ có TC, mọi TC có kết quả, tổng khớp, bug trỏ đúng TC):

```bash
node tools/check-artifacts.js examples/demo-shop/qa-output/demo-shop
```

Công cụ này cũng dùng được trên `qa-output/{slug}/` thật của bạn.
