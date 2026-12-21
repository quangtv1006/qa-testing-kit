# Workflow: Sinh API Tests từ Swagger/OpenAPI

> Sinh automation tests cho REST API dựa trên Swagger/OpenAPI specification.

## Input

- Swagger URL hoặc OpenAPI spec file (JSON/YAML)
- Base URL của API
- Authentication method (Bearer token, API key, Basic auth...)

## Điều kiện

- Phân giải `{slug}` và module theo `qa-contract.md`. API test cũng đi theo chuỗi truy vết: mỗi endpoint/hành vi cần test gắn với REQ-ID (từ `requirements.md`) và có TC ID trong `test-cases.md`. Chưa có TC → sinh TC trước (`test-cases`), KHÔNG sinh code API test không có TC.
- Credential chỉ qua biến môi trường (`qa-contract.md` → Security Rules). Không ghi token vào code, fixture hay báo cáo.

## Các bước thực hiện

### 1. Parse Swagger Spec

- Đọc và parse OpenAPI specification
- Liệt kê tất cả endpoints: method, path, parameters, request body, responses
- Xác định authentication scheme

### 2. Phân loại Endpoints

| Loại | Ví dụ | Test Strategy |
|---|---|---|
| CRUD | GET/POST/PUT/DELETE /users | Full CRUD cycle |
| Auth | POST /login, /register | Token flow, invalid credentials |
| Search/Filter | GET /users?name=X | Query params, pagination |
| File | POST /upload | File types, size limits |

### 3. Sinh Test Cases cho mỗi Endpoint

Với mỗi endpoint, sinh:

**Positive tests:**
- Happy path với valid data
- Verify response status code, body structure, headers

**Negative tests:**
- Missing required fields → 400
- Invalid data format → 400
- Unauthorized → 401
- Forbidden → 403
- Not found → 404

**Boundary tests:**
- Min/max length cho string fields
- Min/max value cho number fields
- Empty arrays, null values

**Contract tests (response khớp spec):**
- Mọi response có status được khai báo trong spec; status không khai báo là lỗi
- Kiểm tra body theo schema của spec: field bắt buộc có mặt, đúng kiểu, đúng `enum`, đúng `format` (date-time, email, uuid)
- Field không khai báo trong spec xuất hiện → ghi nhận như cảnh báo, không tự coi là lỗi
- Header `Content-Type` khớp spec

**Phân trang, lọc, sắp xếp:**
- Trang đầu, trang cuối, trang vượt quá tổng (kỳ vọng rỗng hoặc 4xx theo spec)
- `limit`/`size` bằng 0, âm, vượt tối đa của API
- Tổng số bản ghi nhất quán giữa các trang, không trùng bản ghi giữa 2 trang
- Sắp xếp ổn định khi các giá trị bằng nhau

**Idempotency & nhất quán:**
- `PUT`/`DELETE` gọi 2 lần liên tiếp cho kết quả đúng theo spec (thường lần 2 là 404 hoặc 204)
- `POST` có `Idempotency-Key` (nếu API hỗ trợ): gửi lại cùng key không tạo bản ghi thứ hai
- Sau `POST`/`PUT`/`DELETE`, `GET` phản ánh đúng thay đổi

**Xác thực nhiều bước:**
- Lấy token qua endpoint login, dùng cho các test khác (fixture dùng chung, không đăng nhập lại mỗi test)
- Token hết hạn / sai chữ ký → 401; refresh token (nếu có) cấp token mới, token cũ không dùng được nếu spec yêu cầu
- Quyền: user thường gọi endpoint admin → 403

### 4. Sinh Automation Code

**Quy ước truy vết (bắt buộc):** tên test chứa đúng 1 TC ID (xem `ID Conventions`). Ví dụ Java: `testSHOP_USERS_TC_012_createUserSuccess()`. Playwright: `test('[SHOP_USERS_TC_012] tạo user thành công', …)`. Chạy xong phải xuất **JUnit XML** vào `05_execution/junit/` (khóa `execution_junit`) như `workflow-execute-tests.md`: REST Assured + TestNG dùng báo cáo surefire/testng; Playwright API dùng `reporter: junit`.

**REST Assured (Java):**
```java
@Test
public void testCreateUserSuccess() {
    given()
        .header("Authorization", "Bearer " + token)
        .contentType(ContentType.JSON)
        .body(requestBody)
    .when()
        .post("/api/users")
    .then()
        .statusCode(201)
        .body("name", equalTo("Test User"));
}
```

**Playwright API (TypeScript):**
```typescript
test('create user successfully', async ({ request }) => {
    const response = await request.post('/api/users', {
        headers: { Authorization: `Bearer ${token}` },
        data: { name: 'Test User', email: 'test@example.com' }
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.name).toBe('Test User');
});
```

### 5. Verify & Deliver

- Chạy tests against actual API
- Verify response schemas match spec
- Report: endpoints covered, pass/fail summary

### Anti-Patterns

- ❌ Test API không có TC ID hoặc REQ-ID
- ❌ Hard-code token/URL, hoặc in token ra log
- ❌ Test phụ thuộc dữ liệu có sẵn trên môi trường mà không tự tạo/dọn
- ❌ Sửa expected status/body để test pass khi API lệch spec: ghi `SUSPECTED_PRODUCT_BUG` (xem Auto-Heal Rule)
- ❌ Chạy test phá dữ liệu (`DELETE`, `POST` hàng loạt) trên môi trường chưa được user xác nhận là môi trường test

## Output

- API test classes (organized by endpoint/module)
- Request/response models (DTOs)
- Test data fixtures
- Authentication helpers
- Execution report
