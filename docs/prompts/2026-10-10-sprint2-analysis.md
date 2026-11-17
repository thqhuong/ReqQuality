# Nhật ký hỗ trợ phân tích Sprint 2 và báo cáo lần 2

- **Ngày:** 10/10/2026, Asia/Saigon.
- **Mục tiêu:** hoàn thiện bản phân tích yêu cầu, mô hình dữ liệu, kiểm thử và truy vết cho báo cáo kỳ 28/09–11/10.
- **Yêu cầu người dùng:** chuẩn bị công việc cho đợt báo cáo tiếp theo dựa trên bản đã nộp trong `submitted (important)`; sau đó yêu cầu “bạn hãy làm giúp chúng tôi”.
- **Người phụ trách theo kế hoạch:** Quốc Hướng — trưởng nhóm, yêu cầu/domain; Đức Huy — dữ liệu/kiểm thử; hai người review chéo.

## Đầu vào

`AGENTS.md`, `Noi Dung.md`, `ToDo20-9.md`, bản nộp `reports/submitted (important)/my_version_27-9.pdf` và DOCX, lịch báo cáo, tài liệu Sprint 2, phụ lục SRS/mô hình triển khai hiện hành, Prisma schema và các service liên quan.

## Chỉ dẫn đã dùng

1. Đọc bản đã nộp để xác định việc nhóm đã hẹn, không lấy báo cáo nháp cũ làm kết quả.
2. Rà soát độc lập SRS, kiến trúc và bằng chứng mã nguồn; phân biệt đọc tĩnh với kiểm thử runtime.
3. Hoàn thiện User Story/Use Case/backlog/scope theo phạm vi Đồ án 1; tách thiết kế mong đợi và giới hạn triển khai.
4. Đồng bộ domain model, ERD, truy vết theo Requirement/RequirementVersion, RequirementTestCase, snapshot execution và nguồn defect; dùng Mermaid.
5. Hoàn thiện quy trình kiểm thử/vòng đời lỗi; phân biệt review liên kết, execution và retest.
6. Sao lưu nguyên bản trước khi chỉnh tài liệu; không sửa mã nguồn hoặc kết quả nghiệm thu lịch sử.
7. Soạn báo cáo ngắn theo bố cục bản đã nộp; giữ các bước hai thành viên xác nhận và nộp bài trong checklist.

## Đầu ra và cách kiểm tra

- Bộ phân tích tại `docs/srs/`, `docs/architecture/` và `docs/sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md`.
- Bản lưu trước rà soát tại `docs/archive/sprint2-pre-review-20261010/`.
- Kế hoạch tại `reports/PLAN_BAO_CAO_TIEN_DO_LAN_2.md`; báo cáo tại `reports/Nhom05_20261011.*`.
- Kiểm tra chéo tĩnh về vai trò, phiên bản/baseline, execution, defect, chỉ số và scope; kiểm tra liên kết Markdown, code fence và whitespace.
- Kiểm tra DOCX/PDF theo mẫu đã nộp, số trang và ảnh render; không suy diễn kết quả kiểm thử phần mềm từ chất lượng file báo cáo.

## Giới hạn và điểm cần theo dõi

Các tài liệu do AI hỗ trợ chuẩn bị chưa được hai thành viên hoặc GVHD xác nhận. Không có lần chạy kiểm thử/runtime mới trong phiên này. Phát hiện tĩnh về thời điểm chọn verification target và ngoại lệ sửa project ARCHIVED được lưu để nhóm quyết định và xử lý trong sprint triển khai.

## Yêu cầu giữ nguyên định dạng bản submitted

Người dùng yêu cầu thực hiện bộ việc đã chuẩn bị rồi xuất báo cáo có định dạng y nguyên bản submitted đầu tiên, chỉ thay nội dung. Đã thay chữ trên các nút `w:t` sẵn có, giữ nguyên toàn bộ cấu trúc XML/thuộc tính và mọi part ngoài `word/document.xml`; nguồn submitted không đổi. Kiểm tra cuối xác nhận 15 paragraph, 32 text node, PDF một trang, font/cỡ/màu và khổ giấy khớp bản nộp đầu tiên, nội dung PDF khớp DOCX. Bộ 13 Markdown có 102 liên kết file nội bộ hợp lệ. Biên bản máy lưu tại `tmp/report_20261011/strict_template_verification.json`; ảnh PDF cuối đã được xem toàn trang.
