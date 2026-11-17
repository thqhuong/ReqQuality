# Phụ lục SRS — Quyết định triển khai 22/09/2026

> Mã: `DOC-SRS-20260922` · Quốc Hướng chủ trì; Đức Huy review.
> Phụ lục thay thế các phần xung đột trong SRS soạn trước; phạm vi học phần vẫn theo `Noi Dung.md`.

| Yêu cầu | Tiêu chí được chốt |
| --- | --- |
| REQ-VERSION | Mỗi lần lưu nội dung tạo snapshot; bản nháp mới không thay baseline; PM duyệt đúng revision đã gửi |
| REQ-IMPACT | Chỉ duyệt baseline mới đánh NEEDS_REVIEW; lưu version đã rà soát trên từng liên kết |
| REQ-TRACE | Requirement–TestCase nhiều–nhiều; lỗi truy qua execution hoặc phiên bản thủ công; không gom ba thực thể trong một bảng link |
| REQ-EXECUTION | Lưu snapshot test và tập requirement version; lịch sử không đổi nghĩa khi hiện vật được sửa |
| REQ-DEFECT | Lỗi từ FAILED/thủ công; Developer chỉ xử lý lỗi được giao đến RESOLVED; Tester retest execution mới để đóng/mở lại |
| REQ-RBAC | JWT nhận diện, membership quyết định quyền; kiểm tra project của tất cả ID tham chiếu |
| REQ-METRICS | Chỉ số kiểm thử/tiến độ định nghĩa rõ; không điểm ISO tùy ý; mẫu số 0 hiển thị chưa có dữ liệu |
| REQ-NOTIFICATION | Thông báo trong ứng dụng khi baseline đổi, lỗi được giao và chờ retest; đọc/chưa đọc và dẫn tới hiện vật |
| REQ-EXPORT | CSV theo bộ lọc cho yêu cầu/ma trận/lỗi; báo cáo tổng hợp có chế độ in PDF |
| REQ-MEMBERS | Thêm tài khoản đã đăng ký bằng email; không gửi thư mời trong bản này |
| NFR-UX | UI tiếng Việt, URL theo project, loading/error/empty/read-only; form giữ nội dung khi lỗi và hỗ trợ bàn phím |

User Story kiểm thử quan trọng: **Là Tester, tôi muốn nhìn rõ baseline đang có hiệu lực và từng liên kết còn cần rà soát để không dùng PASS cũ xác minh nội dung mới.** Given một test liên kết yêu cầu A và B, When baseline A được duyệt mới, Then link A cần rà soát; review A không thay đổi tình trạng của B và không tạo PASS.

User Story kiểm thử lỗi: **Là Tester, tôi muốn chọn test xác nhận trước retest và lưu execution mới để có bằng chứng đóng lỗi.** Given lỗi đã RESOLVED, When cấu hình test/baseline thay đổi sau khi chọn test, Then phải chọn lại cấu hình; không dùng kết quả PASS cũ để đóng lỗi.

Mức hoàn thành theo [checklist triển khai](../REQQUALITY_IMPLEMENTATION_PLAN.md) và [bằng chứng nghiệm thu](../sqa/IMPLEMENTATION_ACCEPTANCE.md); mô tả yêu cầu không tự chứng minh đã triển khai/kiểm thử.
