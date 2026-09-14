# **Đồ án 1** 

## Tóm tắt đề cương chính thức Nhóm 05

> **Nguồn tham chiếu:** [`charter/De Cuong DA1 - Nhom05.docx`](./charter/De%20Cuong%20DA1%20-%20Nhom05.docx). Phần này là bản tóm tắt nhanh dành cho agent khi lập kế hoạch, phân tích hoặc triển khai. Khi cần chi tiết trình bày, dùng DOCX; khi cần xác định phạm vi và lịch, ưu tiên nội dung dưới đây.

### Thông tin xác định

- **Đề tài:** Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm.
- **Nhóm:** Nhóm 05 - Trần Hữu Quốc Hướng (24520644) và Nguyễn Lê Đức Huy (24520680).
- **GVHD:** ThS. Võ Tuấn Kiệt.
- **Thời gian thực hiện:** 07/09/2026 đến 26/12/2026.
- **Trọng tâm Đồ án 1:** thiết kế domain model và truy vết `Requirement → Test Case → Bug` cho nhóm phát triển phần mềm quy mô nhỏ.

### Vấn đề, mục tiêu và phạm vi

Yêu cầu, kiểm thử và lỗi thường bị phân mảnh trong nhiều công cụ/tài liệu; khi yêu cầu thay đổi, nhóm khó biết test case và lỗi nào bị ảnh hưởng. Sản phẩm cần tập trung hóa các hiện vật này để kiểm soát thay đổi, chất lượng và tiến độ.

**Mục tiêu chức năng:**

- Quản lý project, thành viên, Product Backlog, User Story, FR/NFR và phiên bản yêu cầu.
- Quản lý Test Plan, Test Case, Test Execution và Defect/Bug theo vòng đời.
- Liên kết truy vết `Requirement → Test Case → Bug`.
- Cung cấp dashboard, thông báo, xuất báo cáo và phân quyền Project Manager, Developer, Tester.

**Trong phạm vi:** ứng dụng web nội bộ cho ba vai trò Project Manager, Developer và Tester. Luồng chính phải chạy được từ quản lý yêu cầu, lập/thực thi kiểm thử đến ghi nhận lỗi.

**Ngoài phạm vi Đồ án 1:** GitHub/GitLab, commit/pull request traceability, CI/CD, code coverage, static analysis, Quality Gate, mobile, microservices, triển khai production quy mô lớn và phân tích mã nguồn.

**Không đưa vào đề cương hoặc phạm vi hiện tại:** RAG và các tính năng AI. Không tự thêm AI/LLM vào backlog Đồ án 1 nếu chưa có quyết định mới của nhóm/GVHD.

### Kiến trúc và công nghệ đã chốt

```text
React + TypeScript (Vercel)
        ↓
NestJS REST API (Render)
        ↓
PostgreSQL (Supabase)
```

- **Frontend:** React + TypeScript, triển khai demo trên Vercel.
- **Backend:** Node.js + NestJS, cung cấp REST API, triển khai demo trên Render.
- **Dữ liệu:** PostgreSQL trên Supabase; dùng Prisma hoặc công cụ migration tương đương.
- **Bảo mật:** JWT và Role-Based Access Control (RBAC).
- **Kiểm thử:** Jest, React Testing Library và integration tests.
- **Đóng gói/dự phòng:** Docker; chạy Docker/local là phương án dự phòng khi demo.
- **Không sử dụng:** Google Cloud Run.

### Phương pháp và tiêu chí kết quả

- Nghiên cứu Requirements Engineering, SQA và ISO/IEC 25010; phân tích các công cụ tương tự.
- Mô hình hóa domain model, Use Case, ERD và traceability matrix trước khi phát triển.
- Phát triển theo sprint; kiểm thử từng chức năng, kiểm thử tích hợp và báo cáo tiến độ hai tuần một lần cho GVHD.
- Kết quả cần có: hệ thống web chạy được luồng chính với dữ liệu mẫu; ba vai trò có đúng quyền; dashboard/thông báo/xuất báo cáo; tài liệu hướng dẫn chạy; không có lỗi nghiêm trọng cản trở demo.

### Lịch 8 sprint và phân công

| Sprint | Thời gian | Trần Hữu Quốc Hướng | Nguyễn Lê Đức Huy |
| --- | --- | --- | --- |
| 1 | 07/09 - 20/09 | Nghiên cứu Requirements Engineering; xác định bài toán, mục tiêu, phạm vi; soạn đề cương và backlog sơ bộ. | Nghiên cứu SQA, ISO/IEC 25010, Test Plan/Test Case/Defect; đề xuất tiêu chí chất lượng. |
| 2 | 21/09 - 04/10 | Xây dựng User Story, Use Case và domain model cho Project, Requirement, Version. | Xây dựng ERD, luồng Test Plan/Test Case/Test Execution/Defect; rà soát truy vết. |
| 3 | 05/10 - 18/10 | Thiết kế frontend, quản lý project/thành viên/backlog; giao diện Project Manager. | Thiết kế backend/database, JWT/RBAC và API nền tảng cho project/thành viên. |
| 4 | 19/10 - 01/11 | Phát triển FR/NFR, User Story, Requirement Versioning và liên kết Requirement - Test Case. | Phát triển Test Plan/Test Case; chuẩn bị dữ liệu, kịch bản và quy tắc kiểm thử. |
| 5 | 02/11 - 15/11 | Phát triển Test Plan, Test Case và Test Execution; rà soát liên kết Requirement - Test Case. | Phát triển Defect/Bug Tracking và liên kết Test Case - Bug; chuẩn bị dữ liệu kiểm thử. |
| 6 | 16/11 - 29/11 | Hoàn thành tích hợp luồng lõi trước 21/11; dashboard, thông báo, export báo cáo và bộ prompt trước 24/11. | Kiểm thử tích hợp luồng lõi, tổng hợp chỉ số chất lượng và chuẩn bị bản thảo báo cáo. |
| 7 | 30/11 - 13/12 | Hoàn thiện bản thảo báo cáo trước 01/12; triển khai demo, chuẩn bị slide và video trước 08/12. | Kiểm thử tích hợp, xử lý lỗi và chuẩn bị kịch bản UAT/demo. |
| 8 | 14/12 - 26/12 | Tự rà soát phạm vi/traceability, hoàn thiện báo cáo cuối kỳ và dùng thời gian dự phòng. | Kiểm thử hệ thống cuối, xử lý defect còn lại và đối chiếu checklist nghiệm thu. |

### Hướng phát triển Đồ án 2

Mở rộng thành nền tảng DevQualityOps: GitHub/GitLab, commit/pull request/release traceability, CI/CD, coverage, static analysis, Quality Gate, test automation, audit log, observability và kiến trúc microservices. Chuỗi truy vết dự kiến: `Requirement → Commit → Test → Bug`.

**Tên:** Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm. 

Các chức năng chính: 

- Quản lý project và thành viên. 

- Product Backlog/User Story. 

- Functional/Non-functional requirements. 

- Version requirement. 

- Test Plan. 

- Test Case. 

- Defect/Bug Tracking. 

- Liên kết: 

`o` Requirement → Test Case. 

- Test Case → Bug. 

- Dashboard tiến độ. 

- Phân quyền Project Manager / Developer / Tester. 

- Thông báo. 

- Export báo cáo. 

Kiến trúc đề nghị: 

Web Client → REST API → Application Services → PostgreSQL 

Điểm quan trọng ở ĐA1 là sinh viên phải thiết kế tốt **domain model và traceability** . 

# **Mở rộng thành Đồ án 2** 

**Tên:** Nền tảng DevQualityOps hỗ trợ đảm bảo chất lượng dự án phần mềm. 

Bổ sung: 

- Tích hợp GitHub/GitLab. 

- Theo dõi commit, pull request. 

- Tích hợp CI/CD. 

- Code coverage. 

- Static code analysis. 

- Quality Gate. 

- Requirement → Commit → Test → Bug traceability. 

- Release management. 

- Test automation. 

- Dashboard: 

   - defect density, 

   - test coverage, 

   - lead time, 

`o` deployment frequency. 

- Audit log. 

- Notification service. 

- Docker deployment. 

- Observability. 

Có thể nâng kiến trúc thành microservices: 

```
Web
 │
API Gateway
 │
 ├── Project Service
```

- `├── Requirement Service` 

- `├── Testing Service` 

- `├── Defect Service` 

- `├── Integration Service` 

- `└── Notification Service │` 

```
       Message Broker
```
