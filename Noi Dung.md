# **Đồ án 1**

## Tóm tắt đề cương chính thức Nhóm 05

> **Bản hiện hành rà soát khi chuẩn bị xuất bản ngày 11/10/2026:** Phạm vi theo đề cương; lịch dưới đây giữ hiệu chỉnh đã ghi nhận ngày 27/09. DOCX đề cương cũ chưa phản ánh toàn bộ ngày hiệu chỉnh. Các mốc và bảng phân công là kế hoạch; trạng thái hoàn thành/nộp báo cáo xem [hướng dẫn báo cáo](./reports/README.md), không suy từ việc tồn tại mã nguồn hoặc tài liệu.

> **Nguồn tham chiếu:** [`charter/De Cuong DA1 - Nhom05.docx`](./charter/De%20Cuong%20DA1%20-%20Nhom05.docx). Phần này là bản tóm tắt nhanh dành cho agent khi lập kế hoạch, phân tích hoặc triển khai. Khi cần chi tiết trình bày, dùng DOCX; khi cần xác định phạm vi và lịch, ưu tiên nội dung dưới đây.

### Thông tin xác định

- **Đề tài:** Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm.
- **Nhóm:** Nhóm 05 - Trần Hữu Quốc Hướng (24520644) và Nguyễn Lê Đức Huy (24520680).
- **GVHD:** ThS. Võ Tuấn Kiệt.
- **Thời gian thực hiện:** 07/09/2026 đến 26/12/2026.
- **Hạn cuối riêng:** 26/12/2026 (Thứ Bảy), được người dùng xác nhận ngày 14/10; giữ ngoại lệ này trong lịch báo cáo định kỳ Chủ nhật.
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

Các mục coverage, CI/CD và Quality Gate nói trên là tính năng của sản phẩm. Kiểm thử và đo coverage mã nguồn ReqQuality để kiểm chứng chất lượng đồ án vẫn thuộc hoạt động phát triển của nhóm.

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

> **Hiệu chỉnh timeline ngày 27/09/2026:** Sprint 1 diễn ra từ 14/09 đến 27/09 và chỉ ghi nhận giai đoạn tìm hiểu, định hướng đề tài. Giai đoạn 07/09-13/09 dành cho chuẩn bị và xin duyệt đề cương. Sprint 2 bắt đầu ngày 28/09; Sprint 8 là giai đoạn nghiệm thu ngắn từ 21/12 đến 26/12. Mốc kết thúc học phần không đổi.

> Nội dung công việc của từng sprint giữ nguyên theo bảng “Kế hoạch thực hiện” trong đề cương. Chỉ các mốc ngày được hiệu chỉnh theo yêu cầu mới; không chuyển đầu ra của Sprint 2 về Sprint 1.

| Sprint | Thời gian | Trần Hữu Quốc Hướng | Nguyễn Lê Đức Huy |
| --- | --- | --- | --- |
| 1 | 14/09 - 27/09 | Nghiên cứu Requirements Engineering; xác định bài toán, mục tiêu, phạm vi; soạn đề cương và backlog sơ bộ. | Nghiên cứu SQA, ISO/IEC 25010, Test Plan/Test Case/Defect; đề xuất tiêu chí chất lượng. |
| 2 | 28/09 - 11/10 | Xây dựng User Story, Use Case và domain model cho Project, Requirement, Version. | Xây dựng ERD, luồng Test Plan/Test Case/Test Execution/Defect; rà soát truy vết. |
| 3 | 12/10 - 25/10 | Thiết kế frontend, quản lý project/thành viên/backlog; giao diện Project Manager. | Thiết kế backend/database, JWT/RBAC và API nền tảng cho project/thành viên. |
| 4 | 26/10 - 08/11 | Phát triển FR/NFR, User Story, Requirement Versioning và liên kết Requirement - Test Case. | Phát triển Test Plan/Test Case; chuẩn bị dữ liệu, kịch bản và quy tắc kiểm thử. |
| 5 | 09/11 - 22/11 | Phát triển Test Plan, Test Case và Test Execution; rà soát liên kết Requirement - Test Case. | Phát triển Defect/Bug Tracking và liên kết Test Case - Bug; chuẩn bị dữ liệu kiểm thử. |
| 6 | 23/11 - 06/12 | Hoàn thiện tích hợp luồng lõi, bộ prompt trước 24/11, dashboard, thông báo, export và bản thảo trước 01/12. | Kiểm thử tích hợp, tổng hợp chỉ số chất lượng và chuẩn bị nội dung báo cáo. |
| 7 | 07/12 - 20/12 | Triển khai demo trước 08/12; hoàn thiện slide, video và tài liệu hướng dẫn. | UAT, xử lý lỗi và chuẩn bị kịch bản demo/dự phòng local. |
| 8 | 21/12 - 26/12 | Tự rà soát phạm vi/traceability, hoàn thiện báo cáo cuối kỳ và đóng gói sản phẩm. | Kiểm thử hệ thống cuối, xử lý defect còn lại và đối chiếu checklist nghiệm thu. |

### Hướng phát triển Đồ án 2

Mở rộng thành nền tảng DevQualityOps: GitHub/GitLab, commit/pull request/release traceability, CI/CD, coverage, static analysis, Quality Gate, test automation, audit log, observability và kiến trúc microservices. Chuỗi truy vết dự kiến: `Requirement → Commit → Test → Bug`.

## Nội dung đề tài gốc để đối chiếu

Phần bên dưới giữ nội dung Đồ án 1 và hướng mở rộng Đồ án 2 của nguồn gốc. Khi lập kế hoạch hiện hành, dùng phần tóm tắt phía trên; chức năng Đồ án 2 chưa thuộc phạm vi sản phẩm Đồ án 1.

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
