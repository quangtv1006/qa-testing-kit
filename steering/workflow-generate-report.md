# Workflow: Sinh Báo Cáo & Traceability

> Tổng hợp từ các artifact có sẵn thành `report.md` và `traceability.md`. Mọi con số phải tính được từ file nguồn, KHÔNG ước lượng hay bịa.

## Điều kiện

- Phân giải `{slug}` theo `qa-contract.md`. Cần ít nhất 1 `05_execution/results.md`. Thiếu → in đường dẫn và lệnh `execution`, dừng.
- Nguồn đọc: `requirements.md`, `test-cases.md` (mọi module), `task.md`, `results.md`, `junit/*.xml`, `project-memory.md`, `test-plan.md` (nếu có, để đối chiếu tiêu chí ra).
- Đã có `report.md` hoặc `traceability.md` → hỏi user trước khi ghi đè.

## Các bước thực hiện

### 1. Dựng `traceability.md`
Một dòng mỗi cặp REQ-ID ↔ TC ID (theo `ID Conventions`), lấy trạng thái từ `results.md` **mới nhất** của TC đó. Cột Bug lấy từ `07_bugs/` (để trống nếu không có).

```markdown
| REQ-ID | TC ID | Có test? | Trạng thái mới nhất | Bug | Ghi chú |
```

Cuối file liệt kê:
- **REQ chưa có TC**
- **TC chưa có test** và không ở trạng thái `NOT_AUTOMATED` (lỗi truy vết)
- **TC có test nhưng chưa từng chạy**

### 2. Đối chiếu nguồn
So `results.md` với `junit/*.xml`. Hai nguồn lệch nhau (số lượng, trạng thái) → ghi rõ chỗ lệch trong báo cáo, KHÔNG tự chọn một bên.

### 3. Viết `report.md`

```markdown
# Báo cáo kiểm thử — {slug}
Ngày: {date} · Phạm vi: {modules}

## 1. Tóm tắt
Số liệu tổng PASS / FAIL / SKIP / SUSPECTED_PRODUCT_BUG / NOT_AUTOMATED, tính từ results.md.
Kết luận 2-3 câu: sẵn sàng hay chưa so với tiêu chí ra trong test-plan.md (nếu có).

## 2. Kết quả theo module
| Module | Tổng TC | PASS | FAIL | SKIP | Nghi lỗi SP | Chưa tự động |

## 3. Độ phủ yêu cầu
Số REQ có ≥1 TC PASS / tổng REQ in scope. Liệt kê REQ chưa phủ.

## 4. Nghi lỗi sản phẩm
| TC ID | REQ-ID | Mô tả ngắn | Bằng chứng | Bug |
(Chưa có bug → đề xuất `bug-report`; đã có thì ghi BUG-ID.)

## 5. Test không ổn định
Từ "Known flaky tests" trong project-memory.md.

## 6. Rủi ro còn lại & khuyến nghị
## 7. Giới hạn của báo cáo
Những gì KHÔNG được chạy hoặc KHÔNG kiểm chứng được (môi trường, thiết bị, TC chưa tự động hóa…).
```

### 3b. Kiểm tra nhất quán
Nếu có Node, chạy `node tools/check-artifacts.js qa-output/{slug}` và xử lý lỗi (REQ không có TC, tổng lệch, bug trỏ sai TC…) trước khi bàn giao. Không có Node → nêu rõ trong mục "Giới hạn của báo cáo".

### 4. Bàn giao
Báo đường dẫn `report.md` và `traceability.md`, nêu 3 phát hiện quan trọng nhất. Có REQ chưa phủ hoặc nghi lỗi sản phẩm → đề xuất bước tiếp theo cụ thể (sinh thêm TC, hoặc `impact` nếu requirement cần đổi).

## Anti-Patterns

- ❌ Điền số liệu không truy được về `results.md` hoặc `junit/`
- ❌ Gọi là "đạt" khi còn FAIL hoặc nghi lỗi sản phẩm chưa được user quyết định
- ❌ Bỏ qua mục "Giới hạn của báo cáo"
- ❌ Ghi đè báo cáo cũ khi chưa hỏi user
