# Playwright TypeScript Template

Template Playwright (TypeScript, `@playwright/test` 1.66) cho web automation, theo Page Object, có sẵn báo cáo HTML và JUnit XML.

> **Trạng thái:** `login.spec.ts` (3 test, trang demo `tests/demo-login.html` đi kèm, không cần mạng hay app thật) đã chạy thật với Google Chrome đã cài (`PW_CHANNEL=chrome`): **3/3 pass**, 2 lần liên tiếp, `tsc --noEmit` sạch, `results/junit.xml` chứa TC ID trong tên test. **Chưa chạy:** Chromium do Playwright tải (`npx playwright install`), Firefox/WebKit, chạy trên CI. Test chỉ minh họa cấu trúc, không kiểm tra ứng dụng thật.

## Yêu cầu
- Node.js 18+ (đã thử với Node 26)

## Chạy
```bash
npm install
npx playwright install chromium        # tải trình duyệt (bỏ qua nếu dùng Chrome đã cài)
npm test                               # headless, trang demo
npm run test:headed                    # xem trình duyệt khi debug
PW_CHANNEL=chrome npm test             # dùng Google Chrome đã cài, không cần tải Chromium
BASE_URL=https://staging.example.com/login npm test   # trang thật (sửa LoginPage cho khớp)
```
Credential không lưu trong file: đọc từ biến môi trường hoặc sinh lúc chạy.

## Báo cáo JUnit XML (cho Xray)
`results/junit.xml`. Sao chép vào `qa-output/{slug}/05_execution/junit/{module}-{YYYYMMDD-HHmm}.xml` theo `workflow-execute-tests.md`. Tên test chứa TC ID nên Xray khớp được test.

## Cấu trúc
```
playwright.config.ts      # reporter list + html + junit, viewport 1920×1080, trace khi fail
tests/pages/LoginPage.ts  # Page Object mẫu
tests/login.spec.ts       # SAMPLE, tên test có TC ID
tests/demo-login.html     # trang demo tự chứa
```

## Khi dùng cho dự án thật
1. Đổi `SAMPLE_LOGIN` trong tên test thành TC ID thật (`{PROJECT}_{MODULE}_TC_{NNN}`).
2. Sửa locator và `LoginPage.open()` cho trang thật; không đoán locator, inspect DOM trước (`playwright-rules.md`).
3. Xóa `tests/demo-login.html` khi không cần.
