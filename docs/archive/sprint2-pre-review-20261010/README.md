# Bản workspace trước rà soát 10/10/2026

Bộ lưu gồm tám bản phân tích có sẵn trong workspace trước lần rà soát Sprint 2 ngày 10/10. Đây là **bản workspace trước rà soát 10/10**, không phải snapshot Git ngày 15/09 và không phải bằng chứng rằng nhóm đã hoàn thành nội dung trong Sprint 1. Tên thư mục kế thừa từ nguồn; thời điểm từng bản được soạn không được suy ra từ tên thư mục hoặc thời gian file.

Nguồn được thu thập vào `2026-10-11T14:30:28.238909+07:00` (Asia/Saigon) từ workspace SE121; việc chuẩn bị archive diễn ra vào `2026-10-11T14:34:24.123492+07:00`. `manifest.json` ghi đường dẫn nguồn, loại tracked/untracked, kích thước và SHA-256. Git HEAD khi thu thập là `b565704e1b7f8d197a0a7375224866b7614daa11`; các file archive có sẵn là untracked nên không được coi là nội dung của commit đó.

Tám file được sao chép nguyên byte, bao gồm newline và liên kết cũ. Chỉ README và manifest này được thêm mới. Các bản phân tích hiện hành ở `docs/srs`, `docs/architecture` và `docs/sqa`; dùng bản hiện hành để triển khai hoặc báo cáo tiến độ.

## Mười ngoại lệ liên kết tương đối

Các liên kết dưới đây gãy khi bản nguồn được đặt vào thư mục archive. Giữ nguyên để bảo toàn byte; cột cuối là đường dẫn đối chiếu tính từ gốc repo. Đây là danh sách ngoại lệ chỉ áp dụng cho tám file liệt kê trong manifest, không áp dụng cho tài liệu hiện hành hoặc README mới.

| Mã | File và dòng nguồn | Liên kết cũ giữ nguyên | Đường dẫn đối chiếu từ gốc repo |
| --- | --- | --- | --- |
| archive-link-01 | `architecture/DATABASE_ERD.md:3` | `IMPLEMENTATION_MODEL.md` | `docs/architecture/IMPLEMENTATION_MODEL.md` |
| archive-link-02 | `architecture/DOMAIN_MODEL.md:3` | `IMPLEMENTATION_MODEL.md` | `docs/architecture/IMPLEMENTATION_MODEL.md` |
| archive-link-03 | `architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md:3` | `IMPLEMENTATION_MODEL.md` | `docs/architecture/IMPLEMENTATION_MODEL.md` |
| archive-link-04 | `sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md:3` | `IMPLEMENTATION_ACCEPTANCE.md` | `docs/sqa/IMPLEMENTATION_ACCEPTANCE.md` |
| archive-link-05 | `sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md:3` | `../architecture/IMPLEMENTATION_MODEL.md` | `docs/architecture/IMPLEMENTATION_MODEL.md` |
| archive-link-06 | `srs/PRODUCT_BACKLOG.md:3` | `../REQQUALITY_IMPLEMENTATION_PLAN.md` | `docs/REQQUALITY_IMPLEMENTATION_PLAN.md` |
| archive-link-07 | `srs/PRODUCT_BACKLOG.md:3` | `IMPLEMENTATION_AMENDMENT.md` | `docs/srs/IMPLEMENTATION_AMENDMENT.md` |
| archive-link-08 | `srs/SYSTEM_SCOPE_AND_VISION.md:3` | `IMPLEMENTATION_AMENDMENT.md` | `docs/srs/IMPLEMENTATION_AMENDMENT.md` |
| archive-link-09 | `srs/USE_CASE_SPECIFICATIONS.md:3` | `IMPLEMENTATION_AMENDMENT.md` | `docs/srs/IMPLEMENTATION_AMENDMENT.md` |
| archive-link-10 | `srs/USER_STORIES_DETAILED.md:3` | `IMPLEMENTATION_AMENDMENT.md` | `docs/srs/IMPLEMENTATION_AMENDMENT.md` |

Tham chiếu `file:///d:/...` ở `srs/SYSTEM_SCOPE_AND_VISION.md:66` cũng giữ nguyên theo nguồn. Đường dẫn đối chiếu di động là `charter/De Cuong DA1 - Nhom05.docx`; đây là tham chiếu môi trường cũ, được ghi riêng và không cộng vào mười ngoại lệ liên kết tương đối.

Không sửa nội dung hoặc chuẩn hóa newline của tám file này. Khi kiểm tra hash, dùng SHA-256 trên byte của file trong repo và đối chiếu `manifest.json`.
