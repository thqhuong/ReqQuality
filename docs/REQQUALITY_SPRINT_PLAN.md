# ReqQuality — Kế hoạch thực hiện theo sprint

> **Trạng thái hiện hành ngày 14/10/2026:** Người dùng xác nhận đã nộp báo cáo lần 2 ngày 11/10 đúng bộ bản đang lưu; giữ nguyên ba file báo cáo. Ngày xác nhận không phải ngày thực nộp và không xác nhận hai thành viên đã review hoặc nghiệm thu. Đang thuộc lịch Sprint 3, báo cáo kế tiếp **25/10**; hạn cuối riêng **26/12 (Thứ Bảy)** đã được xác nhận. Chuẩn hình thức là [DOCX submitted lần 1](../reports/submitted%20%28important%29/my_version_27-9.docx); trạng thái và lịch ở [hướng dẫn báo cáo](../reports/README.md).

> **Ghi nhận lịch sử ngày 10/10/2026:** Người dùng xác nhận đã nộp báo cáo lần 1; bản thực tế nằm tại `reports/submitted (important)/my_version_27-9.pdf`. Theo yêu cầu mới, AI đã hoàn thiện bản phân tích Sprint 2 và chuẩn bị báo cáo `Nhom05_20261011` (MD/DOCX/PDF). Các đầu ra chờ Quốc Hướng và Đức Huy đọc lại, chưa được ghi là đã nghiệm thu hoặc đã nộp lần 2. Checklist và danh mục tài liệu ở [Chuẩn bị báo cáo lần 2](../reports/PLAN_BAO_CAO_TIEN_DO_LAN_2.md).

> **Cập nhật ngày 27/09/2026:** Báo cáo `Nhom05_20260927` là báo cáo tiến độ lần thứ nhất, tương ứng Sprint 1. Trong Sprint 1 nhóm mới tìm hiểu đề tài và kiến thức nền, chưa bắt đầu phân tích chi tiết, thiết kế hoặc lập trình. Sprint 2 bắt đầu ngày 28/09/2026.

> Nhóm 05 — SE121. Trưởng nhóm: Trần Hữu Quốc Hướng. Thành viên: Nguyễn Lê Đức Huy.
> Nguồn phạm vi: [Noi Dung.md](../Noi%20Dung.md). Nguồn công việc dự kiến: [Product Backlog](./srs/PRODUCT_BACKLOG.md).

## 1. Nguyên tắc ghi nhận tiến độ

- Giai đoạn 07/09–13/09/2026 là thời gian chuẩn bị đề cương, trao đổi với giảng viên và không tính là một sprint.
- Sprint 1 chỉ ghi nhận hoạt động tìm hiểu. Không báo cáo rằng nhóm đã hoàn thành User Story, Use Case, ERD, giao diện, mã nguồn hoặc kiểm thử.
- Các tài liệu kỹ thuật và mã nguồn đã có trong workspace chỉ được xem là bản nháp hoặc tài liệu chuẩn bị. Chúng không phải bằng chứng nhóm đã hoàn thành công việc chính thức nếu hai thành viên chưa rà soát và xác nhận.
- Mỗi sprint kéo dài hai tuần, ngoại trừ Sprint 8 là giai đoạn ngắn để nghiệm thu, đóng gói và dự phòng trước ngày kết thúc đồ án 26/12/2026.

## 2. Sprint 1 — 14/09 đến 27/09: tìm hiểu đề tài

### Mục tiêu

Hiểu bài toán quản lý yêu cầu và chất lượng dự án phần mềm, thống nhất phạm vi đề tài và chuẩn bị kiến thức nền cho giai đoạn phân tích.

### Phân chia công việc đề xuất để ghi trong báo cáo

| Thành viên | Nội dung tìm hiểu dự kiến | Kết quả có thể dùng làm minh chứng |
| --- | --- | --- |
| Trần Hữu Quốc Hướng | Nghiên cứu Requirements Engineering; xác định bài toán, mục tiêu, phạm vi và backlog sơ bộ; tìm hiểu React, TypeScript, Vite, Tailwind CSS | Ghi chú nghiệp vụ, phạm vi chức năng và định hướng frontend |
| Nguyễn Lê Đức Huy | Nghiên cứu SQA, ISO/IEC 25010, Test Plan, Test Case, Defect; tìm hiểu NestJS, PostgreSQL, Prisma, JWT/RBAC và công cụ kiểm thử | Ghi chú chất lượng, kiểm thử và định hướng backend/database |
| Cả nhóm | Khảo sát mô hình React frontend - NestJS REST API - PostgreSQL, phương án Vercel/Render/Supabase và Docker/local; hoàn thiện đề cương | Đề cương đã được GVHD duyệt, không có yêu cầu điều chỉnh thêm |

Chỉ đưa một nội dung vào báo cáo khi người phụ trách xác nhận đã thực sự tìm hiểu hoặc có ghi chú tương ứng.

### Điều kiện kết thúc Sprint 1

- [x] Nội dung nghiên cứu của hai thành viên được đối chiếu với bảng kế hoạch trong đề cương.
- [x] Bài toán, mục tiêu và phạm vi đề tài được ghi trong đề cương.
- [x] Đề cương được giảng viên hướng dẫn duyệt, không có nhận xét bổ sung.
- [x] Báo cáo tiến độ lần 1 đã được nộp theo xác nhận của người dùng ngày 10/10; bản thực tế lưu trong `submitted (important)`.

## 3. Sprint 2 — 28/09 đến 11/10: phân tích yêu cầu và mô hình nghiệp vụ

Mục tiêu: chuyển kết quả tìm hiểu thành bộ tài liệu phân tích đủ làm cơ sở thiết kế và phát triển.

| Giai đoạn | Quốc Hướng | Đức Huy | Kết quả chung |
| --- | --- | --- | --- |
| 28/09–02/10 | Xây dựng User Story và Use Case | Xác định thực thể cho ERD và phác thảo luồng kiểm thử | Phạm vi phân tích và thuật ngữ ban đầu |
| 03/10–07/10 | Xây dựng domain model cho Project, Requirement, Version | Hoàn thiện ERD và luồng Test Plan–Test Case–Test Execution–Defect | Các mô hình sử dụng thống nhất thực thể và quan hệ |
| 08/10–11/10 | Rà soát User Story, Use Case và domain model | Rà soát ERD, luồng kiểm thử và truy vết | Review chéo và sửa các điểm chưa nhất quán |

Điều kiện kết thúc Sprint 2 dự kiến:

Ngày 10/10, bản User Story/Use Case/backlog/scope, domain model, ERD, quy trình kiểm thử/lỗi và ma trận truy vết đã được AI soạn và kiểm tra chéo tĩnh. Các checkbox dưới đây là điều kiện **hai thành viên xác nhận**, không tự đánh dấu chỉ vì AI đã chuẩn bị file. Kiểm thử runtime lịch sử 22–24/09 không được tính là kết quả mới của kỳ báo cáo này.

- [ ] User Story và Use Case được hai thành viên review.
- [ ] Domain model cho Project, Requirement, Version được mô tả rõ.
- [ ] ERD nhất quán với domain model.
- [ ] Luồng Test Plan–Test Case–Test Execution–Defect được mô tả và truy vết được rà soát.
- [ ] Các giả định hoặc điểm chưa chốt được ghi lại, không trình bày như kết quả hoàn thành.

## 4. Lộ trình các sprint còn lại

| Sprint | Thời gian | Trọng tâm dự kiến |
| --- | --- | --- |
| Sprint 3 | 12/10–25/10 | Nền tảng frontend/backend, xác thực, dự án, thành viên và backlog cơ bản |
| Sprint 4 | 26/10–08/11 | Quản lý FR/NFR, phê duyệt, phiên bản yêu cầu, Test Plan và Test Case |
| Sprint 5 | 09/11–22/11 | Test Execution, Defect và truy vết hai chiều |
| Sprint 6 | 23/11–06/12 | Dashboard, thông báo, export và kiểm thử tích hợp |
| Sprint 7 | 07/12–20/12 | Hoàn thiện sản phẩm, tài liệu, triển khai thử nghiệm và chuẩn bị demo |
| Sprint 8 | 21/12–26/12 | Nghiệm thu, sửa lỗi còn lại, đóng gói và dự phòng |

Chi tiết của các sprint sau là kế hoạch và có thể điều chỉnh theo kết quả review của sprint trước. Mốc kết thúc đồ án vẫn là 26/12/2026.

## 5. Việc cần làm tiếp theo

1. Quốc Hướng đọc lại User Story/Use Case/domain; Đức Huy đọc ERD/quy trình/truy vết; ghi các quyết định và nội dung cần điều chỉnh.
2. Giữ nguyên bộ báo cáo 11/10 đã nộp theo xác nhận ngày 14/10. Nếu review phân tích phát sinh điều chỉnh, ghi quyết định mới riêng; không sửa lại bản đã nộp.
3. Chuẩn bị báo cáo kế tiếp **25/10** theo hình thức DOCX submitted lần 1; chỉ ghi kết quả thực tế có minh chứng, kế hoạch và khó khăn của kỳ **12/10–25/10**.
4. Sprint 3 (12/10–25/10): Quốc Hướng thiết kế frontend project/member/backlog và UI PM; Đức Huy thiết kế backend/database, JWT/RBAC và API project/member; cả hai review hợp đồng tích hợp và các điểm nghiệp vụ còn mở.

Tài liệu này là kế hoạch nội bộ. Không tự suy diễn tài liệu nháp hoặc skeleton mã nguồn là tiến độ chính thức; không tự nộp báo cáo, push hoặc deploy khi chưa có yêu cầu.
