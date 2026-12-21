# Workflow: Phân Tích & Khắc Phục Flaky Tests

> Xác định root cause và fix các automation test không ổn định.

## Khi nào dùng

- Test passes và fails xen kẽ
- CI/CD pipeline có kết quả không nhất quán
- Test results khác nhau giữa các lần chạy

## Analysis Workflow

0. **Đo trước khi sửa** — Chạy lại test nghi flaky **N = 20 lần** (hoặc ít hơn nếu mỗi lần chạy quá lâu, ghi rõ N) ở cùng điều kiện với CI, ghi `số lần fail / N`. Chạy thêm một lượt song song và một lượt tuần tự để biết có phụ thuộc thứ tự hay không. Kết quả này là cơ sở so sánh sau khi sửa. Fail 0/N không có nghĩa là hết flaky, chỉ là chưa tái hiện được: nói rõ như vậy.
1. **Detect** — Xác định test fail, reproduce failure
2. **Inspect** — Đọc error logs, stack traces, screenshots
3. **Classify** — Phân loại root cause
4. **Fix** — Áp dụng fix strategy phù hợp
5. **Verify** — Chạy lại theo Ngưỡng ổn định **mức cao** trong `qa-contract.md` (5 lần liên tiếp, có 1 lần chạy song song)
6. **Record** — Ghi test vào mục "Known flaky tests" trong `project-memory.md` (tên test, nguyên nhân gốc, cách sửa, ngày)

## Common Causes & Fixes

### 1. Unstable Locator

**Problem:** Dynamic class, positional xpath
```
//div[3]/button
.css-1n2xyz-btn
```

**Fix:** Thay bằng stable locator:
- `id`, `data-testid`, `name`, CSS selector (stable), relative xpath

### 2. Timing Issues

**Problem:** Hard sleep
```java
Thread.sleep(3000);
page.waitForTimeout(2000);
```

**Fix:** Smart waits:
```java
// Selenium
wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("result")));

// Playwright
await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible();
```

### 3. Test Data Conflicts

**Problem:** Tests share mutable data → parallel runs conflict

**Fix:** Unique, traceable random data per test:
```
<testName>_<timestamp>@test.com
```

### 4. Environment Dependency

**Problem:** External service down, data not cleaned up

**Fix:** Mock external services, proper setup/teardown

### 5. Phụ thuộc thứ tự test / state dùng chung

**Dấu hiệu:** pass khi chạy riêng, fail khi chạy cả bộ; fail khi đảo thứ tự hoặc chạy song song.
**Cách kiểm:** chạy riêng test đó, rồi chạy cả file, rồi chạy song song, so sánh.
**Fix:** mỗi test tự dựng và tự dọn dữ liệu; không dựa vào kết quả của test khác; cô lập tài khoản/dữ liệu theo test (xem mục 3).

### 6. Thời gian, múi giờ, locale

**Dấu hiệu:** fail theo giờ trong ngày, cuối tháng, hoặc chỉ fail trên máy/CI có timezone khác.
**Fix:** cố định đồng hồ/múi giờ/locale của test hoặc trình duyệt; không so sánh với `now()` bằng đẳng thức, dùng khoảng cho phép; tránh dữ liệu phụ thuộc ngày hiện tại.

### 7. Tài nguyên & chạy song song

**Dấu hiệu:** fail nhiều hơn khi CI tải nặng hoặc tăng số worker; timeout ngẫu nhiên.
**Fix:** giảm số worker để xác nhận; tăng timeout có căn cứ (không tăng mù quáng); tách test nặng; kiểm tra rò rỉ session/browser không `quit()`.

### 8. Mobile/Appium Flaky
**Problem & Fix:**
- Animation/transition chưa xong → chờ element visible/clickable bằng `WebDriverWait`, không sleep; có thể tắt animation trên emulator
- Keyboard che element → `hideKeyboard()` (trên `AndroidDriver`/`IOSDriver`) trước khi tap
- System popup (permission, alert) → `setAutoGrantPermissions(true)` (Android), `setAutoAcceptAlerts(true)` (iOS)
- Scroll chưa xong/chưa tới element → dùng W3C gesture hoặc `UiScrollable`, rồi chờ element hiển thị
- Session/app state không reset → mỗi test tạo session mới, `quit()` ở teardown, dùng `noReset`/`fullReset` hợp lý
Chi tiết: `appium-rules.md`.

## Bảng triệu chứng → nghi ngờ

| Triệu chứng | Nghi ngờ trước tiên |
|---|---|
| `ElementNotFound` / `TimeoutError` ngẫu nhiên | Locator không ổn định (1), chờ chưa đúng (2) |
| Pass riêng, fail cả bộ | Phụ thuộc thứ tự / state chung (5), dữ liệu đụng nhau (3) |
| Chỉ fail khi song song | Dữ liệu chung (3), tài nguyên (7) |
| Chỉ fail trên CI | Môi trường (4), múi giờ/locale (6), tài nguyên (7), viewport/headless |
| Fail theo giờ hoặc ngày | Thời gian (6) |
| Fail sau khi deploy mới | **Có thể là lỗi sản phẩm thật**, không coi là flaky; kiểm tra bằng chứng và dùng `SUSPECTED_PRODUCT_BUG` |

## Quarantine (cô lập tạm thời)

Test đã đo (bước 0) có tỉ lệ fail đáng kể mà chưa sửa kịp có thể bị **quarantine**, chỉ khi user đồng ý:
- Đánh dấu rõ (`test.fixme` / `@Test(enabled=false)` kèm TC ID và lý do), KHÔNG xóa test.
- Ghi vào "Known flaky tests" trong `project-memory.md`: tên test, tỉ lệ fail đo được, nguyên nhân nghi ngờ, ngày, người quyết định, hạn xem lại.
- Trong `results.md` ghi trạng thái `SKIP` với ghi chú "quarantine".
- Báo cáo (`report.md`) liệt kê test đang quarantine ở mục "Test không ổn định" để không bị quên.

## Stability Checklist

Sau khi fix, verify:
- [ ] Locator unique và stable across reloads
- [ ] No hard sleep hoặc fixed delays
- [ ] Test data unique và deterministic
- [ ] Test independent (no dependency on other tests)
- [ ] Đã đo tỉ lệ fail trước khi sửa (bước 0) và so với sau khi sửa
- [ ] Test passes đủ Ngưỡng ổn định mức cao (`qa-contract.md`), gồm 1 lần chạy song song
- [ ] Đã ghi vào "Known flaky tests" trong `project-memory.md`
