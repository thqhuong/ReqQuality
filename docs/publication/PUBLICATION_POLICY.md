# Quy tắc xuất bản lịch sử ReqQuality

> **Tài liệu của đợt công bố 11/10/2026:** Giữ trạng thái và chỉ dẫn tại thời điểm đó. Người dùng xác nhận ngày 14/10 đã nộp đúng bản báo cáo 11/10 đang lưu; trạng thái hiện hành ở [hướng dẫn báo cáo](../../reports/README.md). Xác nhận mới không thay đổi nội dung lịch sử bên dưới.

Nhóm 05 — SE121. Quốc Hướng điều phối lịch sử/frontend/tài liệu/PR; Đức Huy rà backend/migration/kiểm thử; hai thành viên review chéo. Đây là phân công của kế hoạch, không xác nhận thành viên đã review.

- Giữ nguyên hai commit ngày 15/09/2026; commit mới dùng ngày và danh tính Git thực tế.
- Các mốc 21–24/09, 27/09, 10/10 là ngày nguồn tài liệu; không tái tạo snapshot khi thiếu bằng chứng.
- Stage theo danh sách file cho từng commit, không stage toàn workspace.
- Giữ lockfile và môi trường mẫu; loại môi trường thật, tmp, .local, dependencies và output build/test.
- Văn bản hiện hành dùng LF; archive nguyên byte dùng -text, kèm manifest SHA-256 và giới hạn chứng cứ.
- Bản submitted giữ nguyên byte; bản báo cáo 11/10 chưa xác nhận nộp.
- Mỗi commit thay đổi code phải build/test phần liên quan trên cây riêng. Kiểm tra toàn hệ thống trước push.
- Không đổi API/schema trong đợt xuất bản; không deploy cloud, merge PR hay nộp báo cáo.
- Nếu Docker Engine không sẵn sàng, ghi runtime NOT RUN và mở PR nháp sau khi các gate bắt buộc khác đạt.
