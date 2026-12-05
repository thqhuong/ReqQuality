# Nhật ký hỗ trợ Issue #40 — Dashboard, Thông báo & Xuất báo cáo (05/12/2026)

- **Document ID:** `SE121-PROMPT-ISSUE40-20261205` · **Version:** `1.0`
- **Mục tiêu:** Hoàn thiện khoảng trống còn thiếu của Issue `#40` (Dashboard, Trung tâm thông báo, Xuất báo cáo CSV/HTML) trên nhánh `develop` sau khi hợp nhất PR `#53` (`#42`, `#43`) và PR `#54` (`#17`).
- **Đầu vào:** `project/backend/src/modules/notifications/notifications.module.ts`, `exports.module.ts`, `traceability.logic.ts`, `project/frontend/src/workspace/insights.tsx`, `App.tsx`, `index.css`, `export-filter.spec.ts`, `workspace.test.tsx`. (Không lưu secret hoặc thông tin kết nối thật.)
- **Chỉ dẫn & Prompt chuẩn hóa:**
  ```text
  Đối chiếu backend và frontend hiện có cho Issue #40 trong phạm vi Đồ án 1:
  (1) Backend NotificationsModule: thêm tham số unreadOnly=true|false (NotificationListDto) và trả kèm unreadCount trong cùng transaction (giữ nguyên tương thích ngược và hoạt động trên dự án ARCHIVED).
  (2) Frontend Dashboard & ReportsPage: hiển thị rõ baselineCoverageRate (giữ "Chưa có dữ liệu" khi mẫu số bằng 0), bổ sung bộ chọn resource (traceability | requirements | defects) và nút Xuất HTML bên cạnh Xuất CSV / In PDF kèm toast phản hồi.
  (3) Frontend NotificationsPage & Topbar: thêm QuickFilterBar (Tất cả / Chưa đọc), toast phản hồi đánh dấu đã đọc và badge số thông báo chưa đọc trên nút chuông ở App.tsx.
  (4) Mở rộng unit/component test kiểm chứng CSV formula injection, HTML XSS escaping, unreadOnly và UI mới; đẩy PR vào develop chờ 3/3 checks CI + Docker E2E PASS trước khi merge.
  ```
- **Output:** PR `#55` (`26556e9`) hợp nhất lên `develop`, đóng Issue `#40`.
- **Kết quả kiểm chứng (CI `47484881324` & Docker `47484881457`):**
  - Backend: **9/9 suite, 138/138 tests passed** (`0` skipped; Lines **98,92%**, Branches **92,25%**, Statements **98,20%**, Functions **99,57%**).
  - Frontend: **8/8 suite, 147/147 tests passed** (`0` skipped; Lines **93,77%**, Branches **87,14%**, Statements **93,21%**, Functions **89,35%**).
  - Docker E2E qua Nginx: **SUCCESS**.
