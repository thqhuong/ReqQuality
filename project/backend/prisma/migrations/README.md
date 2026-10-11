# Quy tắc migration

- `202609220001_core` khởi tạo mô hình; `202609220002_integrity` bổ sung ràng buộc nguồn defect, project của liên kết/thực thi và ownership của phiên bản.
- Các unique composite trong migration 002 được khai báo tương ứng trong `schema.prisma`. Các foreign key composite bổ sung và CHECK `defect_origin_consistent` được quản lý bằng SQL; chúng tăng cường các quan hệ đơn hiện có trong Prisma.
- Khi sinh migration tiếp theo, review SQL để giữ các CHECK/foreign key bổ sung. Không chấp nhận tự động DROP các ràng buộc chỉ vì Prisma không mô hình hóa quan hệ phụ trùng với quan hệ chính. Không sửa migration đã áp dụng.
- Môi trường đã có dữ liệu sử dụng `prisma migrate deploy`; không thay bằng `db push` hoặc reset. Hai migration hiện tại khởi tạo database mới; không tự động nhập dữ liệu từ mô hình prototype cũ.
- Seed không xóa dữ liệu. Project demo có marker riêng; nếu mã project đã thuộc dữ liệu khác, seed dừng và rollback. Chạy lại giữ nguyên hiện vật, lịch sử và mật khẩu.
