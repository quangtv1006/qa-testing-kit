# Workflow: Chạy Test (Execution)

> Chạy automation theo module, thu kết quả thật, ghi `results.md` và xuất JUnit XML. Auto-heal và Ngưỡng ổn định theo `qa-contract.md`, không lặp lại ở đây.

## Điều kiện

- Phân giải `{slug}` và `{module}` theo `qa-contract.md` (module-required).
- Có code ở `04_automation/` và `task.md` có test `AUTOMATED`. Thiếu → in đường dẫn và lệnh `automation`, dừng.
- Mobile: device/emulator/simulator đang chạy, Appium server sẵn sàng (xem `workflow-generate-automation.md`, mục Mobile).
- Credentials của app test chỉ qua biến môi trường. KHÔNG đọc `.env`, KHÔNG in credential.

## Các bước thực hiện

### 1. Chọn lệnh chạy theo stack

| Stack | Lệnh (chạy từ thư mục automation của module) | Báo cáo JUnit |
|---|---|---|
| Playwright TS | `PLAYWRIGHT_JUNIT_OUTPUT_FILE=junit-results.xml npx playwright test --reporter=list,junit` | `junit-results.xml` |
| Selenium Java | `mvn test` | `target/surefire-reports/TEST-*.xml` |
| Appium Java | `mvn test -Dplatform=android` (hoặc `ios`) | `target/surefire-reports/TEST-*.xml` |
| pytest | `pytest --junitxml=junit-results.xml` | `junit-results.xml` |

Lệnh khác với dự án thực tế (đã scaffold bằng `framework`) → ưu tiên lệnh trong README của dự án.
Debug: headed. Chạy cuối / CI: headless (`qa-contract.md` → Defaults).

### 2. Chạy và auto-heal
- Chạy test của module. FAIL → áp dụng **Auto-Heal Rule** (phạm vi được sửa, phân loại lỗi test hay nghi lỗi sản phẩm, tối đa 5 vòng).
- PASS → chạy tiếp cho đủ **Ngưỡng ổn định** (mặc định 3 lần liên tiếp, 5 lần với test flaky).
- Dừng và hỏi user khi: nghi lỗi sản phẩm, server không truy cập được, business rule mâu thuẫn, hết 5 vòng.

### 3. Lưu JUnit XML
Sao chép báo cáo của **lần chạy cuối** vào `05_execution/junit/{module}-{YYYYMMDD-HHmm}.xml` (khóa `execution_junit`). Không ghi đè file cũ.

### 4. Ghi `results.md`
Chỉ ghi từ kết quả chạy thật. KHÔNG điền trạng thái khi chưa chạy.

```markdown
# Execution Results — {slug} / {module}
Ngày: {date} · Stack: {stack} · Môi trường: {url/device} · Chế độ: headed|headless
Tổng: {n} PASS / {n} FAIL / {n} SKIP / {n} SUSPECTED_PRODUCT_BUG / {n} NOT_AUTOMATED

| TC ID | REQ-ID | Trạng thái | Số lần pass liên tiếp | Số vòng heal | Bằng chứng | Ghi chú |
```

Trạng thái hợp lệ: `PASS`, `FAIL`, `SKIP`, `SUSPECTED_PRODUCT_BUG`, `NOT_AUTOMATED`. Mỗi `SUSPECTED_PRODUCT_BUG` kèm bằng chứng (bước fail, log, screenshot) đủ để người khác tái hiện.

### 5. Cập nhật bộ nhớ
Test đã heal từ 3 vòng trở lên hoặc fail không ổn định → thêm vào "Known flaky tests" trong `project-memory.md`.

### 6. Bàn giao
Báo: số liệu tổng, danh sách `SUSPECTED_PRODUCT_BUG` cần user quyết định, đường dẫn `results.md` và `junit/`. Bước tiếp theo: `report` (hoặc `xray-push` nếu dùng Xray).

## Anti-Patterns

- ❌ Báo PASS khi chưa chạy hoặc chạy chưa đủ Ngưỡng ổn định
- ❌ Sửa expected result hoặc skip test để cho pass
- ❌ Ghi đè `results.md` hay `junit/` cũ khi chưa hỏi user
- ❌ In token, mật khẩu hoặc nội dung `.env` ra chat hay vào file kết quả
