# Nhật ký hỗ trợ rà soát & khắc phục căn chỉnh bố cục đa màn hình — Issue #59 (23/12/2026)

- **Document ID:** `SE121-PROMPT-ISSUE59-20261223` · **Version:** `1.0`
- **Mục tiêu:** Rà soát tự động căn chỉnh bố cục trên toàn bộ màn hình ReqQuality ở 3 kích thước (`1440×900`, `1024×768`, `390×844`, Light & Dark mode), gom các lỗi đã xác nhận thành Issue `#59`, sửa mã nguồn trên nhánh riêng, kiểm chứng lại bằng trình duyệt và mở PR xanh CI vào `develop` (không merge).
- **Đầu vào:** `project/frontend/src/index.css`, `project/frontend/src/App.tsx`, `project/frontend/src/workspace/projects.tsx`; kết quả đo đạc DOM geometry từ lượt rà soát `/login`, `/register` trực tiếp và toàn bộ màn hình sau đăng nhập trên Vite local + mock API trong bộ nhớ (do Render gói Free đang `hibernate-pending-wake` HTTP 503). Không lưu mật khẩu/secret vào Git.
- **Prompt chuẩn hóa:**
  ```text
  Kiểm tra toàn bộ màn hình ReqQuality ở 3 viewport (1440x900, 1024x768, 390x844) kèm Light/Dark mode: phát hiện tràn ngang (scrollWidth > innerWidth), lệch chiều cao/căn hàng sibling control trong topbar/page-head/toolbar, mũi tên trùng ở bộ chọn dự án, lưới chi tiết bị bóp trên mobile và dòng tên thành viên gãy nhiều dòng. Gom thành GitHub Issue (#59), sửa tối thiểu CSS/TSX (giữ nguyên nhãn accessibility và selector test), kiểm chứng lại trực tiếp trên trình duyệt, chạy npm run test:cov + build và mở PR vào develop chờ CI xanh (chưa merge).
  ```
- **Output:** Issue `#59` và nhánh `fix/issue-59-ui-layout-alignment` (`project/frontend/src/index.css`, `App.tsx`, `workspace/projects.tsx`, nhật ký này và cập nhật `PROMPT_COLLECTION.md` `v2.2`).
