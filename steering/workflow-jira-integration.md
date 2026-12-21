# Workflow: Tích Hợp Jira & Xray (via MCP)

> Sử dụng MCP server `jira-xray` để lấy requirements từ Jira và đẩy kết quả test lên Xray.

## Available MCP Tools

| Tool | Mô tả |
|---|---|
| `fetch_jira_issue` | Lấy 1 issue theo key → markdown requirement |
| `fetch_jira_issues` | Lấy nhiều issues (project/type/JQL) |
| `fetch_epic_children` | Lấy children của Epic |
| `xray_authenticate` | Xác thực Xray Cloud |
| `xray_import_results` | Push test results lên Xray |
| `test_jira_connection` | Kiểm tra kết nối Jira |

## Workflow: Fetch Requirements từ Jira

### 1. Test connection trước

Gọi tool `test_jira_connection` để verify credentials hoạt động.

### 2. Fetch issue(s)

**Lấy 1 issue cụ thể:**
```
Tool: fetch_jira_issue
Args: { "issue_key": "PROJ-123", "format": "md" }
```

**Lấy theo project + type:**
```
Tool: fetch_jira_issues
Args: { "project": "PROJ", "issue_type": "Story", "max_results": 20, "format": "md" }
```

**Tìm theo JQL:**
```
Tool: fetch_jira_issues
Args: { "jql": "project = PROJ AND status = 'To Do'", "format": "md" }
```

**Lấy children của Epic:**
```
Tool: fetch_epic_children
Args: { "epic_key": "PROJ-10", "format": "md" }
```

### 3. Lưu requirement

Sau khi fetch, phân giải `{slug}` theo `qa-contract.md` rồi lưu output vào:
```
qa-output/{slug}/01_requirements/jira/{EPIC_KEY}/{ISSUE_KEY}/
├── {ISSUE_KEY}_requirement.md
└── (screenshots nếu có)
```

Sau đó **gộp tóm tắt** từng issue (key, tiêu đề, acceptance criteria) vào `qa-output/{slug}/01_requirements/requirements.md`, mỗi module một section `## Module: {module_slug}`. Nếu không gộp, `next` và `status` sẽ không thấy requirement từ Jira.

## Workflow: Push Test Results lên Xray

### 1. Authenticate (Xray Cloud)

```
Tool: xray_authenticate
```

### 2. Import results

**Mặc định: JUnit XML.** Workflow `execution` luôn xuất kết quả vào `qa-output/{slug}/05_execution/junit/` (khóa `execution_junit`), nên `xray-push` đọc từ đó:

```
Tool: xray_import_results
Args: {
  "format": "junit",
  "results_json": "<nội dung file .xml trong 05_execution/junit/>",
  "project_key": "PROJ",
  "test_plan_key": "PROJ-50"  // optional
}
```

Mỗi file XML import một lần. Nhiều file → import lần lượt và tổng hợp kết quả từng file.

> ⚠️ **Không dùng `format: "playwright"` làm mặc định.** Endpoint Xray Cloud `/import/execution` nhận Xray JSON, không chắc nhận báo cáo JSON gốc của Playwright. Chỉ dùng khi đã tự xác nhận Xray của bạn chấp nhận.

**Nguồn file JUnit theo framework** (sao chép vào `05_execution/junit/` ở bước execution):
- Playwright: `reporter: [['junit', { outputFile: 'junit-results.xml' }]]`
- Java/TestNG (Selenium, Appium): Surefire sinh `target/surefire-reports/TEST-*.xml`
- pytest: `--junitxml=junit-results.xml`

**Khớp test với Jira/Xray:** tên test đã chứa TC ID (`qa-contract.md` → ID Conventions). Nếu cột `Jira Key` trong `test-cases.md` có giá trị, thêm key đó vào tên test (ví dụ `[SHOP_LOGIN_TC_001][SHOP-123] …`) để Xray khớp được test đã tạo sẵn. Cách Xray khớp test từ JUnit phụ thuộc phiên bản và cấu hình; kiểm tra một lần import thử trước khi import hàng loạt.

## Test Key Convention

Đặt cả TC ID và Jira key trong tên test để truy vết và để Xray ánh xạ đúng test case:
```typescript
test('[SHOP_LOGIN_TC_001][SHOP-123] Đăng nhập thành công', async ({ page }) => { ... });
```
Chưa có Jira key thì chỉ cần TC ID (`[SHOP_LOGIN_TC_001]`).

## Environment Variables (Prerequisites)

Cần cấu hình trước khi dùng MCP tools:

| Variable | Mô tả |
|---|---|
| `JIRA_BASE_URL` | URL Jira (e.g., `https://domain.atlassian.net`) |
| `JIRA_DEPLOYMENT` | `cloud` hoặc `server`. Bỏ trống → tự đoán từ URL; Jira Cloud dùng domain riêng thì PHẢI đặt `cloud` |
| `JIRA_EMAIL` + `JIRA_API_TOKEN` | Auth cho Jira Cloud |
| `JIRA_PAT` | Auth cho Jira Server/DC |
| `XRAY_CLIENT_ID` + `XRAY_CLIENT_SECRET` | Auth cho Xray Cloud |

### Cách lấy Jira API Token (Cloud)

1. Truy cập https://id.atlassian.com/manage-profile/security/api-tokens
2. Create API token → copy → set env var `JIRA_API_TOKEN`

### Cách lấy Xray Cloud API Key

1. Truy cập Jira → Apps → Xray → Settings → API Keys
2. Tạo API Key → copy Client ID + Client Secret

## Troubleshooting

| Lỗi | Nguyên nhân | Giải pháp |
|---|---|---|
| HTTP 401 | Token sai | Kiểm tra JIRA_API_TOKEN hoặc JIRA_PAT |
| HTTP 403 | Không có quyền | Kiểm tra permission trên project |
| HTTP 404 | URL sai / issue không tồn tại | Kiểm tra JIRA_BASE_URL |
| `ENOTFOUND` | DNS không resolve | Kiểm tra domain |

## Lưu ý bảo mật

- **KHÔNG** commit credentials vào repo
- **KHÔNG** đọc .env trực tiếp trong agent
- Credentials qua environment variables trong mcp.json
