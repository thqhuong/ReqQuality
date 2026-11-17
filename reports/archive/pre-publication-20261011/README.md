# Lưu lịch sử báo cáo trước công bố 11/10/2026

Thư mục giữ nguyên byte của 12 bản nháp, script và chuẩn báo cáo cũ từ bản sao workspace được kiểm chứng. Nguồn thu thập lúc `2026-10-11T14:30:28.238909+07:00` (Asia/Saigon); archive chuẩn bị lúc `2026-10-11T14:34:24.123492+07:00`. Tên file biểu thị kỳ báo cáo hoặc tên script cũ, không chứng minh thời điểm tạo, chạy, nghiệm thu hay nộp. `manifest.json` ghi nguồn, SHA-256, kích thước và trạng thái từng file.

## Ánh xạ file

| Đường dẫn nguồn từ gốc repo | File trong archive | Tư cách sử dụng |
| --- | --- | --- |
| `reports/Nhom05_20260920.md` | `Nhom05_20260920.md` | Bản nháp lịch sử |
| `reports/Nhom05_20260920.pdf` | `Nhom05_20260920.pdf` | Bản nháp lịch sử |
| `reports/Nhom05_20260920.docx` | `Nhom05_20260920.docx` | Bản nháp lịch sử |
| `reports/Nhom05_20260927.md` | `Nhom05_20260927.md` | Bản nháp lịch sử |
| `reports/Nhom05_20260927.docx` | `Nhom05_20260927.docx` | Bản nháp lịch sử |
| `reports/Nhom05_20260927_natural.docx` | `Nhom05_20260927_natural.docx` | Bản nháp lịch sử |
| `reports/Nhom05_20260927_updated.docx` | `Nhom05_20260927_updated.docx` | Bản nháp lịch sử |
| `reports/build_sprint1_report.py` | `build_sprint1_report.py` | Script lịch sử |
| `reports/build_sprint2_docx.py` | `build_sprint2_docx.py` | Script lịch sử |
| `reports/update_sprint1_docx.py` | `update_sprint1_docx.py` | Script lịch sử |
| `reports/export_report_pdf.py` | `export_report_pdf.py` | Script lịch sử |
| `reports/REPORT_FORMAT_STANDARD.md` | `REPORT_FORMAT_STANDARD.md` | Chuẩn cũ |

Các nháp ngày 20/09 và 27/09 đều có byte khác nhau; giữ tất cả để truy vết nội dung và cách trình bày. Chuẩn cũ mô tả lề và tiêu đề khác bản thực tế đã nộp, nên chỉ dùng làm lịch sử. Các script cũ có nội dung khác nhau và phụ thuộc đường dẫn/mẫu của giai đoạn trước; không coi đây là quy trình tạo báo cáo hiện hành.

## Bản đã nộp và các bản trùng

Nguồn đối chiếu cho báo cáo lần 1 là [PDF đã nộp](../../submitted%20%28important%29/my_version_27-9.pdf) và [DOCX nguồn](../../submitted%20%28important%29/my_version_27-9.docx). Người dùng xác nhận đã nộp ngày 10/10/2026. Hai file trong `submitted (important)` giữ nguyên byte; hash nằm ở `submitted_originals` trong manifest.

Hai bản `reports/my_version_27-9.docx` và `reports/my_version_27-9.pdf` trùng byte với nguồn đã nộp tương ứng, được loại khỏi thư mục gốc khi công bố. Manifest ghi rõ hash và đường dẫn bản giữ lại. Các bản nháp ở đây không thay thế bản đã nộp.

## Báo cáo 04/10 và báo cáo hiện hành

`reports/Nhom05_20261004.md` và `.pdf` đã bị xóa trong workspace trước khi thu thập do kỳ 04/10 không còn phù hợp lịch hiệu chỉnh. Khi cần tra cứu, đọc hai path này tại Git commit `b565704e1b7f8d197a0a7375224866b7614daa11` bằng `git show <commit>:<path>` hoặc lịch sử repo. Không khôi phục vào tài liệu hiện hành, không tạo lại và không ghi lùi ngày.

Báo cáo Sprint 2 hiện hành là bộ `reports/Nhom05_20261011.*`; đợt chuẩn bị archive này không thay đổi các file đó. Trạng thái nộp lần 2 vẫn chưa được xác nhận. Chuẩn hiện hành ở [REPORT_FORMAT_STANDARD.md](../../REPORT_FORMAT_STANDARD.md); dùng DOCX đã nộp để đối chiếu Letter, Times New Roman 13, tiêu đề 16 và lề bốn phía 2,54 cm.
