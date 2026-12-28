# Nhật ký triển khai cải thiện tìm kiếm, bộ lọc và trải nghiệm UI/UX — Issue #62 (27/12/2026)

- **Document ID:** `SE121-PROMPT-ISSUE62-20261227` · **Version:** `1.0`
- **Mục tiêu:** Triển khai Issue `#62` (`[Demo · UI/UX] Khắc phục lỗi tìm kiếm/bộ lọc và hoàn thiện trải nghiệm giao diện`) trên nhánh `feat/issue-62-ui-ux-improvements`, tách bạch với phạm vi căn chỉnh bố cục responsive của `#59` (PR `#60`), đảm bảo build, test coverage BE/FE và E2E sẵn sàng mở PR vào `develop`.
- **Đầu vào:**
  - Backend: `project/backend/src/modules/domain/domain.dto.ts`, `tests/tests.service.ts`, `defects/defects.service.ts`, `exports/exports.module.ts`, `domain/domain.spec.ts`, `test/export-filter.spec.ts`.
  - Frontend: `project/frontend/index.html`, `src/lib/domain.ts`, `src/App.tsx`, `src/index.css`, `src/workspace/{ui,export,projects,requirements,testing,defects,insights}.tsx`, cùng các tệp kiểm thử `src/test/*.test.ts(x)` và `e2e/workflow.spec.ts`.
- **Prompt chuẩn hóa:**
  ```text
  Thực hiện Issue #62 trên nhánh feat/issue-62-ui-ux-improvements (tách từ develop, không đụng vùng sửa của PR #60/#59):
  1) Backend: mở rộng search test-plans (planCode/title) và test-cases (testCode/title); thêm lọc status cho executions và severity/source cho defects list/export (kèm validate DTO & unit test).
  2) Frontend shared UI: thêm script khởi tạo Dark Mode sớm trong index.html, debounce + nút xóa nhanh cho SearchBox, toast error role="alert", thay <select multiple> bằng MultiSelectField checkbox có tìm kiếm/chọn nhanh, bổ sung ConfirmDialog thay toàn bộ window.confirm và nút Hủy trong FormDialog, toast/error handling sạch cho ExportButton.
  3) Workspace: bộ lọc mới cho Executions/Plans/Defects/Traceability, giữ listQuery khi quay lại chi tiết, tránh mutate URLSearchParams, thêm nút hiện/ẩn mật khẩu ở AuthPage, gợi ý trạng thái rỗng/khóa nút Kiểm tra lại, đổi icon Báo cáo sang FileSpreadsheet, disable nút đánh dấu tất cả đã đọc khi unreadCount === 0, phân biệt icon/nhãn thông báo và cập nhật document.title theo route/dự án.
  4) Cập nhật unit tests BE/FE và E2E workflow.spec.ts, chạy build + coverage >= 70% và mở PR vào develop tham chiếu Closes #62.
  ```
- **Output:** Nhánh `feat/issue-62-ui-ux-improvements` và PR vào `develop` (chờ review chéo của `@dhuyy-06`).
