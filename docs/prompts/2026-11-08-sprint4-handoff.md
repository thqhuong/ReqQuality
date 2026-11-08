# Nhật ký AI hỗ trợ hoàn thành phần Quốc Hướng ngày 08/11

- **Document ID:** SE121-PROMPT-20261108; **Owner:** Trần Hữu Quốc Hướng; **Version:** 1.0.
- **Mục tiêu:** Hoàn thành phần triển khai của Quốc Hướng trong #11/#13/#14/#18 và đối soát hồ sơ/issue cũ trước hạn Sprint 4.
- **Input:** Yêu cầu người dùng “Bạn tự làm việc để hoàn thành phần việc của tôi, đồng thời dọn những gì cần dọn. Đừng hỏi tôi câu hỏi gì khác, cứ làm việc đi”; diff local trên `63bdcb6`, nội dung issue GitHub, kế hoạch 30/10, phạm vi và DOCX submitted lần 1.
- **Chỉ dẫn hệ thống áp dụng (tóm tắt, không phải toàn bộ system prompt):** Điều tra nguyên nhân, kiểm chứng thực tế; giữ báo cáo đã nộp và thay đổi local; tiếng Việt cho tài liệu, tiếng Anh cho code/commit; không tự xác nhận review của Đức Huy/GVHD; không thêm AI/Git/CI vào tính năng sản phẩm.
- **Prompt tác nghiệp:** Tái hiện session restore cũ sau login/logout mới; gỡ assignment bằng null với hợp đồng API rõ ràng; review/tích hợp các bộ lọc và snapshot đã chuẩn bị; test unit/integration/browser trên PostgreSQL riêng; soạn báo cáo theo mẫu submitted; dọn chỉ dẫn ngày cũ và tài liệu giả giọng GVHD.
- **Output:** Guard generation trong API/AuthProvider; contract nullable cho PATCH và UI gửi null; regression; kiểm chứng increment requirements/Plan/Case; báo cáo MD/DOCX/PDF; [bàn giao](../sprints/SPRINT4_HANDOFF_20261108.md).
- **Kết quả:** 140 test frontend, 109 test backend (không skip) và 3 E2E đạt; hai build đạt. Coverage và fingerprint được lưu tại `docs/sqa/evidence/20261108/`. Một AI khác review tĩnh không thấy lỗi mới cần chặn; không phải review Đức Huy.
- **Giới hạn:** Chưa có review của hai thành viên/GVHD, chưa có bằng chứng nộp báo cáo. CI #16 chưa sửa; retest #9 và dependency #7 giữ owner/lịch sử. Các kết quả 23–25/10 không được tính thành lượt chạy mới.

## Bài học có thể tái sử dụng

Guard phải dùng generation tăng sau mọi thay token, kể cả chuỗi token giống nhau (ABA). Kiểm tra equality của token không đủ để nhận biết phiên mới. Test mới buộc response cũ về sau login/logout thay vì dựa vào độ trễ ngẫu nhiên.

PowerShell 5 đọc UTF-8 phải chỉ định encoding hoặc dùng ReadAllText; script npm.ps1 có thể làm mất cờ test. Các lượt kiểm chứng cuối dùng npm.cmd; probe test chọn tên dùng node trực tiếp vào Jest. PostgreSQL Windows cần binary/data ở đường dẫn ASCII trong môi trường này, nên dùng cluster loopback tạm riêng, không đụng DB đang phát triển.

Gstack cài trên máy thiếu `gstack-skill-start` và các helper mới; không ghi là toàn bộ pipeline /ship đã chạy. Kiểm tra thực hiện trực tiếp bằng công cụ repository, review độc lập và ghi bằng chứng. Export Word COM nền bị treo; chuyển sang Word UI để xuất PDF và kiểm tra bằng Poppler, không sửa nguồn submitted.
