# Selenium Java Template

Template Selenium WebDriver (Java 17, Maven, TestNG, Selenium 4.34.0) cho web automation, theo Page Object và smart wait.

> **Trạng thái:** `LoginTest` (3 test, trang demo `src/test/resources/demo-login.html` đi kèm, không cần mạng hay app thật) đã chạy thật với Chrome 159 headless: **3/3 pass**, 2 lần liên tiếp (JDK 17, Maven 3.9). **Chưa chạy:** Firefox, Edge, chạy song song, screenshot khi fail (`saveScreenshot`), trên CI. Test chỉ minh họa cấu trúc, không kiểm tra ứng dụng thật. Chạy lần đầu Maven cần mạng để tải dependency và Selenium Manager tải chromedriver.

## Yêu cầu
- JDK 17, Maven 3.9+, trình duyệt cần dùng (Chrome mặc định)

## Chạy
```bash
mvn test                                # Chrome headless, trang demo
mvn test -Dheadless=false               # xem trình duyệt khi debug
mvn test -Dbrowser=firefox              # chrome | firefox | edge
mvn test -Dbase.url=https://staging.example.com/login   # trang thật (sửa LoginPage cho khớp)
```
Cấu hình đọc từ `-D<key>` hoặc biến môi trường (`BROWSER`, `HEADLESS`, `BASE_URL`, `TIMEOUT_SECONDS`). Credential không lưu trong file: đọc từ biến môi trường hoặc sinh lúc chạy.

## Báo cáo JUnit XML (cho Xray)
Surefire ghi `target/surefire-reports/TEST-*.xml`. Sao chép vào `qa-output/{slug}/05_execution/junit/{module}-{YYYYMMDD-HHmm}.xml` theo `workflow-execute-tests.md`. Tên method chứa TC ID nên Xray khớp được test.

## Cấu trúc
```
src/main/java/com/qakit/selenium/
├── config/Config.java          # đọc -D / env
├── pages/BasePage.java         # smart wait
├── pages/LoginPage.java        # Page Object mẫu
└── utils/DriverFactory.java    # ThreadLocal driver
src/test/java/.../tests/        # BaseTest (teardown + screenshot), LoginTest (SAMPLE)
testng.xml                      # suite
```

## Khi dùng cho dự án thật
1. Đổi `SAMPLE_LOGIN` trong tên test thành TC ID thật (`{PROJECT}_{MODULE}_TC_{NNN}`).
2. Sửa locator và `LoginPage.open()` cho trang thật; không đoán locator, inspect DOM trước (`selenium-rules.md`).
3. Cảnh báo `Unable to find CDP implementation` khi chạy là vô hại nếu Chrome mới hơn Selenium; muốn tắt thì nâng Selenium hoặc thêm đúng `selenium-devtools-v*`.
