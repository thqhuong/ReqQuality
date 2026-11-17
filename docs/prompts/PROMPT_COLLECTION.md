# BỘ SƯU TẬP PROMPT ENGINEERING (PROMPT COLLECTION FOR REQQUALITY)

> **Chỉ mục cập nhật 14/10/2026:** [Nhật ký phân tích Sprint 2 ngày 10/10](2026-10-10-sprint2-analysis.md) ghi đầu vào, cách rà soát tài liệu và chuẩn bị báo cáo lần 2. Nhật ký có ngày giữ bối cảnh lúc thực hiện; trạng thái nộp mới ở [hướng dẫn báo cáo](../../reports/README.md). Bộ prompt phục vụ mốc **24/11/2026**.

> **Bổ sung 11/10/2026:** [Nhật ký prompt công bố lịch sử](2026-10-11-publication.md) ghi kế hoạch commit/push, bảo toàn nguồn và giới hạn xác minh của đợt này.

> **Bổ sung 22/09/2026:** [Nhật ký prompt triển khai cải tổ](2026-09-22-implementation.md) ghi yêu cầu người dùng, phân chia, output và giới hạn kiểm chứng. Các prompt nghiên cứu trước đây được giữ nguyên để truy vết.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)
> **Nhóm thực hiện**: **Nhóm 05** (Trần Hữu Quốc Hướng - Nguyễn Lê Đức Huy)
> **Mục đích**: Lưu trữ có hệ thống các câu nhắc (Prompts), cấu trúc ngữ cảnh và kết quả phục vụ mốc báo cáo ngày **24/11/2026** theo chỉ thị số 3 trong `AGENTS.md`.
> **Mã tài liệu**: `DOC-PROMPT-01` | Cập nhật: Sprint 1 & Sprint 2

---

## 1. Nhật ký Prompt Sprint 1: Nghiên cứu Kỹ nghệ Yêu cầu & SQA

### Prompt #01: Đối chiếu Tiêu chuẩn Đặc tả Yêu cầu IEEE 830 vs ISO/IEC/IEEE 29148
- **Mục tiêu**: So sánh ưu nhược điểm của hai bộ tiêu chuẩn quốc tế để chọn chuẩn đặc tả phù hợp với hệ thống quản lý yêu cầu số hóa (ReqQuality).
- **System Prompt**:
  ```text
  Bạn là chuyên gia Kỹ nghệ Yêu cầu Phần mềm (Requirements Engineering Expert). Hãy phân tích và so sánh chi tiết giữa tiêu chuẩn IEEE 830-1998 và ISO/IEC/IEEE 29148:2018 theo các tiêu chí: triết lý tiếp cận, tính linh hoạt trong mô hình Agile, khả năng quản lý yêu cầu dạng nguyên tử (Atomic Requirements) và hỗ trợ ma trận truy vết (Traceability Matrix). Đưa ra đề xuất cụ thể cho một hệ thống web quản lý yêu cầu quy mô nhóm nhỏ.
  ```
- **Kết quả áp dụng**: Hình thành tài liệu `docs/srs/RE_RESEARCH_AND_SPECIFICATION.md`, lựa chọn áp dụng triết lý quản lý thông tin của chuẩn ISO/IEC/IEEE 29148.

---

### Prompt #02: Ánh xạ 8 Đặc tính Chất lượng ISO/IEC 25010 vào Hệ thống Quản lý Dự án
- **Mục tiêu**: Chuyển hóa 8 đặc tính chất lượng lý thuyết của ISO/IEC 25010 thành các tiêu chí kỹ thuật cụ thể và KPI đo lường được cho hệ thống ReqQuality.
- **System Prompt**:
  ```text
  Bạn là Chuyên gia Đảm bảo Chất lượng Phần mềm (SQA Lead). Dựa trên tiêu chuẩn ISO/IEC 25010:2011, hãy ánh xạ đầy đủ 8 đặc tính chất lượng sản phẩm phần mềm (Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, Maintainability, Portability) vào hệ thống Quản lý Yêu cầu và Chất lượng (ReqQuality). Với mỗi đặc tính, hãy nêu rõ mục tiêu kỹ thuật cụ thể, phương pháp kiểm chứng và KPI chấp nhận khi nghiệm thu.
  ```
- **Kết quả áp dụng**: Hình thành tài liệu `docs/sqa/SQA_ISO25010_QUALITY_MODEL.md`.

---

## 2. Nhật ký Prompt Sprint 2: Thiết kế Chi tiết Use Case, Domain Model & ERD

### Prompt #03: Sinh Kịch bản Gherkin cho Tiêu chí Nghiệm thu (Acceptance Criteria)
- **Mục tiêu**: Chuẩn hóa Acceptance Criteria cho 6 Epics trong Product Backlog theo cú pháp BDD Gherkin (`Given-When-Then`).
- **System Prompt**:
  ```text
  Bạn là Product Owner và Senior Business Analyst. Hãy viết các kịch bản kiểm thử hành vi BDD (Given - When - Then) chi tiết cho các User Story quan trọng: Tạo mới dự án, Phân quyền thành viên (RBAC), Tạo phiên bản yêu cầu mới (Versioning), Gắn cờ cảnh báo rà soát (Needs Review) trên Test Case và Tạo Bug tức thì từ Test Execution thất bại.
  ```
- **Kết quả áp dụng**: Hình thành tài liệu `docs/srs/USER_STORIES_DETAILED.md`.

---

### Prompt #04: Thiết kế Mô hình Miền Nghiệp vụ (Domain Model) và Ma trận Truy vết
- **Mục tiêu**: Xây dựng kiến trúc DDD và thiết kế cơ sở dữ liệu quan hệ tối ưu cho chuỗi truy vết hai chiều `Requirement ↔ Test Case ↔ Defect`.
- **System Prompt**:
  ```text
  Bạn là Kiến trúc sư Phần mềm (Software Architect). Hãy thiết kế Domain Model theo Domain-Driven Design và Database ERD cho PostgreSQL phục vụ hệ thống quản lý yêu cầu và chất lượng phần mềm. Đảm bảo mô hình hóa xuất sắc mối quan hệ truy vết hai chiều giữa Requirement, RequirementVersion, TestPlan, TestCase, TestExecution, Defect và TraceabilityLink. Cung cấp biểu đồ Mermaid Class Diagram và PostgreSQL Data Dictionary đầy đủ các ràng buộc toàn vẹn.
  ```
- **Kết quả áp dụng**: Hình thành hai tài liệu kiến trúc `docs/architecture/DOMAIN_MODEL.md` và `docs/architecture/DATABASE_ERD.md`.
