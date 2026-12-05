# Nhật ký hỗ trợ Chốt Sprint 6 & Báo cáo Đợt 6 — 06/12/2026

- **Document ID:** `SE121-PROMPT-SPRINT6-REPORT-20261206` · **Version:** `1.0`
- **Mục tiêu:** Tổng hợp tiến độ Sprint 6 (`23/11–06/12/2026`), cập nhật bản thảo Báo cáo Đồ án 1 (`v1.2`), bộ sưu tập Prompt (`v2.1`), đồng bộ `develop → main` chuẩn bị cho Sprint 7 deploy (`#45`), và xuất bộ Báo cáo Tiến độ Đợt 6 (`Nhom05_20261206.pdf`) theo đúng chuẩn hình thức đã nộp.
- **Đầu vào:** Bản gốc bất biến `reports/submitted (important)/my_version_27-9.docx`, script mẫu `reports/build_sprint5_docx.py`, `reports/README.md`, `docs/report/BAO_CAO_DO_AN_1_DRAFT.md`, trạng thái các PR `#50`, `#38`, `#51`, `#52`, `#53`, `#54`, `#55` và Issues `#17`, `#40`, `#41`, `#42`, `#43`, `#44`.
- **Prompt chuẩn hóa:**
  ```text
  Tổng hợp kết quả thực tế Sprint 6 (23/11–06/12/2026) từ mã nguồn, CI và biên bản SQA đã xác minh (không dùng công cụ AI làm chủ thể, chỉ nêu Quốc Hướng / Đức Huy / Cả hai). Sinh reports/build_sprint6_docx.py kế thừa tuyệt đối bố cục Letter, Times New Roman 13/16, lề 2.54cm từ my_version_27-9.docx; xuất PDF qua Microsoft Word COM và đối chiếu bằng PyMuPDF đảm bảo đúng 1 trang, không sửa đổi các bản báo cáo lịch sử (kiểm tra SHA-256). Cập nhật reports/README.md (Đợt 5 đã nộp, Đợt 6 sẵn sàng) và AGENTS.md Snapshot.
  ```
- **Output:** `reports/build_sprint6_docx.py`, `reports/Nhom05_20261206.{md,docx,pdf}`, cập nhật `BAO_CAO_DO_AN_1_DRAFT.md` (`v1.2`), `PROMPT_COLLECTION.md` (`v2.1`), `reports/README.md`, `AGENTS.md` và PR release `develop → main`.
