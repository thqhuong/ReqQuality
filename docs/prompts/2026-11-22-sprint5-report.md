# Nhật ký AI hỗ trợ chuẩn bị báo cáo tiến độ Sprint 5 ngày 22/11/2026

- **Document ID:** SE121-PROMPT-20261122; **Owner:** Trần Hữu Quốc Hướng; **Version:** 1.0.
- **Mục tiêu:** Tổng hợp kết quả Sprint 5 (09/11–22/11/2026), hoàn thiện bộ file `reports/Nhom05_20261122.md/.docx/.pdf` đạt chuẩn hình thức để nộp đúng hạn 23:59 ngày 22/11/2026 và cập nhật trạng thái nộp Đợt 3, Đợt 4.
- **Input:** Yêu cầu người dùng chốt nội dung báo cáo Đợt 5 phù hợp lộ trình, xác nhận đã nộp Đợt 3 (`25/10`) và Đợt 4 (`08/11`); lịch sử commit/PR trên `origin/main` và `origin/develop` (PR #19, #20, #21, #22, #36, #37), chuẩn định dạng `reports/REPORT_FORMAT_STANDARD.md` và mẫu gốc `reports/submitted (important)/my_version_27-9.docx`.
- **Chỉ dẫn hệ thống áp dụng (tóm tắt):** Giữ nguyên bản submitted và các báo cáo cũ (`11/10`, `25/10`, `08/11`); viết văn phong nhóm/thành viên bằng tiếng Việt; kế thừa chính xác bố cục, font Times New Roman 13/16, khổ Letter, lề 2,54 cm trên 1 trang và xuất PDF qua Microsoft Word.
- **Output:**
  - `reports/build_sprint5_docx.py`
  - `reports/Nhom05_20261122.md`, `reports/Nhom05_20261122.docx`, `reports/Nhom05_20261122.pdf`
  - Cập nhật trạng thái trong `reports/README.md` và `AGENTS.md`
- **Kết quả kiểm chứng:**
  - `Nhom05_20261122.pdf` xuất từ Microsoft Word (chế độ visible COM), đúng **1 trang**, khổ **Letter (612 × 792 pt)**, lề 4 phía **1 inch (2,54 cm)**, font **Times New Roman** cỡ **13 pt / 16 pt**, không bảng/header/footer/số trang.
  - Nội dung trích xuất từ PDF khớp 100% với DOCX và Markdown; SHA-256 của bộ `my_version_27-9.docx/.pdf` giữ nguyên không đổi.
- **Trạng thái:** Sẵn sàng để nhóm kiểm tra lần cuối và upload `Nhom05_20261122.pdf` lên Google Drive của GVHD trước 23:59 ngày 22/11/2026.

## Ghi chú kỹ thuật

- Word COM khi chạy ẩn (`Visible = $false`) bị treo trên môi trường Windows hiện tại (tương tự ghi nhận ngày 08/11); chuyển sang mở qua Word COM ở chế độ `Visible = $true` với `NoEncodingDialog = $true` cho phép `ExportAsFixedFormat` xuất PDF thành công và đóng tiến trình sạch sẽ.
