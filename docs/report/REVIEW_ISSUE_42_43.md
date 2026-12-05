# Biên bản Review chéo Bản thảo Báo cáo Đồ án 1 — Issue #42 & #43

| Thông tin kiểm soát | Chi tiết |
| --- | --- |
| **Mã biên bản** | `DOC-REPORT-REVIEW-42-43` |
| **Ngày rà soát & ghép bản** | `04/12/2026` (Asia/Saigon) |
| **Người thực hiện (`#43` & review `#42`)** | Nguyễn Lê Đức Huy (`@dhuyy-06`, MSSV: `24520680`) |
| **Người chủ trì (`#42` & review `#43`)** | Trần Hữu Quốc Hướng (`@thqhuong`, MSSV: `24520644`) |
| **Tài liệu đầu ra hợp nhất** | [BAO_CAO_DO_AN_1_DRAFT.md](./BAO_CAO_DO_AN_1_DRAFT.md) (`v1.1`) |

---

## 1. Kết quả rà soát chéo phần Issue #42 (Quốc Hướng)

| Hạng mục đối chiếu | Nguồn kiểm tra | Kết luận rà soát |
| --- | --- | --- |
| **Phạm vi Đồ án 1 / Anti-goals** | [Noi Dung.md](../../Noi%20Dung.md) | **Đạt:** Giữ đúng ranh giới (không có AI/RAG, không có Git/CI/code traceability trong sản phẩm); phân tách rõ hoạt động CI/coverage tự kiểm chứng repository với tính năng sản phẩm; giữ hướng `DevQualityOps` sang Đồ án 2. |
| **Cấu trúc & Quy chuẩn trình bày** | `AGENTS.md`, `PRODUCT_BACKLOG.md`, `USE_CASE_SPECIFICATIONS.md` | **Đạt:** Có Document Control, Danh mục từ viết tắt, 6 Epics / 25 US (110 SP) / 15 UC, sơ đồ Mermaid chuẩn (`flowchart LR`, `flowchart TD`, `classDiagram`). |
| **Ngăn xếp công nghệ (`2.4`)** | [TECH_STACK.md](../architecture/TECH_STACK.md) | **Đạt:** Khớp chính xác toàn bộ phiên bản React `19.3.0`, NestJS `11.2.10`, Prisma `6.19.3`, PostgreSQL `15`, Jest `29.7.0`, Playwright `1.63.0`, Nginx `1.28-alpine`, 15 model và 12 SQL constraints. |
| **Thuật toán truy vết & chỉ số (`4.3`)** | [traceability.logic.ts](../../project/backend/src/modules/traceability/traceability.logic.ts), [IMPLEMENTATION_ACCEPTANCE.md](../sqa/IMPLEMENTATION_ACCEPTANCE.md) | **Đạt:** Khớp 4 điều kiện xác định `latestStatus` và công thức Coverage/Pass rate/Defect density (mẫu số 0 trả `null`, tách riêng `SKIPPED`, loại `REJECTED`). |
| **Điểm đã hiệu chỉnh khi ghép (`v1.1`)** | [schema.prisma](../../project/backend/prisma/schema.prisma), GitHub Actions (`46174683269`, `46174683326`, `46175413791`) | **Đã chỉnh:** (1) Làm rõ lớp trạng thái `RequirementStatus` (chưa `DEPRECATED` / `DEPRECATED` thay cho cách gọi tắt `ACTIVE/DEPRECATED` dễ nhầm enum); (2) Chuyển tham chiếu `RE_RESEARCH_AND_SPECIFICATION.md` và `SQA_ISO25010_QUALITY_MODEL.md` thành liên kết Markdown; (3) Phân tách nguồn kiểm chứng local Windows (`144/144` FE) với workflow GitHub Actions (`CI` + `Docker runtime verification`). |

---

## 2. Nội dung đã hoàn thiện và ghép từ Issue #43 (Đức Huy)

| Yêu cầu của Issue #43 | Vị trí trong `BAO_CAO_DO_AN_1_DRAFT.md` | Nguồn đối chiếu trực tiếp |
| --- | --- | --- |
| **Thiết kế CSDL (ERD 15 bảng, từ điển nhóm bảng/index, 12 ràng buộc SQL CHECK/FK, chính sách `onDelete: Restrict`, transaction `Serializable`, chiến lược migration/seed)** | Mục **4.4** (`4.4.1` – `4.4.4`) | [DATABASE_ERD.md](../architecture/DATABASE_ERD.md), [schema.prisma](../../project/backend/prisma/schema.prisma), [202609220002_integrity/migration.sql](../../project/backend/prisma/migrations/202609220002_integrity/migration.sql), [migrations/README.md](../../project/backend/prisma/migrations/README.md), [seed.ts](../../project/backend/prisma/seed.ts), [domain.util.ts](../../project/backend/src/modules/domain/domain.util.ts) |
| **Thiết kế bảo mật JWT / RBAC** | Mục **4.5** | [auth.service.ts](../../project/backend/src/modules/auth/auth.service.ts), [auth.module.ts](../../project/backend/src/modules/auth/auth.module.ts), [jwt-auth.guard.ts](../../project/backend/src/modules/auth/jwt-auth.guard.ts), [login-throttle.guard.ts](../../project/backend/src/modules/auth/login-throttle.guard.ts), [access.service.ts](../../project/backend/src/common/access.service.ts), [roles.guard.ts](../../project/backend/src/common/guards/roles.guard.ts), [main.ts](../../project/backend/src/main.ts) |
| **Cơ sở SQA (ISO/IEC 25010:2011, quy trình kiểm thử & vòng đời Defect 8 trạng thái)** | Mục **5.2** (`5.2.1` – `5.2.2`) | [SQA_ISO25010_QUALITY_MODEL.md](../sqa/SQA_ISO25010_QUALITY_MODEL.md), [TEST_PROCESS_AND_DEFECT_LIFECYCLE.md](../sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md) |
| **Kết quả triển khai kiểm thử (Unit / PostgreSQL Integration / Docker E2E / Dependency Audit / Cổng CI)** | Mục **5.3** | [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md), [ISSUE_6_DOCKER_RUNTIME.md](../sqa/ISSUE_6_DOCKER_RUNTIME.md), [ISSUE_7_DEPENDENCY_AUDIT.md](../sqa/ISSUE_7_DEPENDENCY_AUDIT.md), [ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md), [ISSUE_16_CI_POSTGRES_COVERAGE.md](../sqa/ISSUE_16_CI_POSTGRES_COVERAGE.md), [2026-11-25-ui-ux-refinement.md](../prompts/2026-11-25-ui-ux-refinement.md) |
| **Tổng hợp chỉ số chất lượng và đối chiếu ngưỡng nghiệm thu** | Mục **5.4** & Chương **6** | [jest.config.cjs](../../project/backend/jest.config.cjs), [frontend/jest.config.cjs](../../project/frontend/jest.config.cjs), [IMPLEMENTATION_ACCEPTANCE.md](../sqa/IMPLEMENTATION_ACCEPTANCE.md) |

---

## 3. Việc còn chờ đồng bộ trước khi chốt báo cáo cuối kỳ

1. Quốc Hướng (`@thqhuong`) rà soát chéo các mục `4.4`, `4.5`, `5.2–5.4` vừa ghép để chốt đóng cả `#42` và `#43`.
2. Bổ sung số liệu từ biên bản kiểm chứng `#17` (Requirement–Test Case trên SHA cuối) và `#41` (tích hợp toàn luồng + số liệu Dashboard/Notification/Export) trước hạn cuối Sprint 6 (`06/12/2026`).
3. Bổ sung URL triển khai demo (`Vercel / Render / Supabase`) và kết quả UAT ở Sprint 7 (`07/12–20/12/2026`).
