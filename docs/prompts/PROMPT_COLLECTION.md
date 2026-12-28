# BỘ SƯU TẬP PROMPT ENGINEERING — REQQUALITY (SPRINT 1 – SPRINT 6)

| Kiểm soát tài liệu | Nội dung |
| --- | --- |
| **Document ID** | `DOC-PROMPT-01` |
| **Phiên bản** | `2.2` (Cập nhật Sprint 8: rà soát bố cục UI `#59`) |
| **Ngày cập nhật** | `23/12/2026` (Asia/Saigon) |
| **Phụ trách chính** | Trần Hữu Quốc Hướng (MSSV: `24520644` — Trưởng nhóm) |
| **Phối hợp & Review** | Nguyễn Lê Đức Huy (MSSV: `24520680` — Đồng phát triển) |
| **Môn học / Đề tài** | Đồ án 1 (`SE121`) · Đề tài STT 119: *Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)* |
| **Phạm vi tham chiếu** | [Noi Dung.md](../../Noi%20Dung.md) · [AGENTS.md](../../AGENTS.md) |

> **Nguyên tắc ghi nhận:** Bộ sưu tập này hệ thống hóa toàn bộ prompt kỹ thuật phục vụ nghiên cứu, phân tích, thiết kế, hiện thực, kiểm thử SQA, quản trị CI/Docker và báo cáo của Nhóm 05 từ Sprint 1 đến Sprint 6. Mọi prompt được chuẩn hóa cấu trúc (Mục tiêu – Đầu vào – Chỉ dẫn/System Prompt – Đầu ra – Kết quả kiểm chứng) và loại bỏ hoàn toàn thông tin nhạy cảm (mật khẩu DB, JWT secret, token).

---

## 1. Bảng chỉ mục truy vết nhật ký Prompt theo Sprint

| Sprint | Ngày | Nhật ký chi tiết | Nội dung & hiện vật trọng tâm |
| :---: | :---: | :--- | :--- |
| **Sprint 1** | 14–27/09 | Mục 2 bên dưới (`#01`, `#02`) | Đối chiếu chuẩn IEEE 830 / ISO 29148 & ánh xạ ISO/IEC 25010:2011 |
| **Sprint 1–2** | 22/09 | [2026-09-22-implementation.md](./2026-09-22-implementation.md) | Cải tổ prototype thành luồng dữ liệu thật React–NestJS–Prisma–PostgreSQL |
| **Sprint 2** | 10/10 | [2026-10-10-sprint2-analysis.md](./2026-10-10-sprint2-analysis.md) | Rà soát tĩnh & chuẩn hóa 25 User Story, Use Case, Domain Model, ERD, báo cáo Đợt 2 |
| **Sprint 2** | 11/10 | [2026-10-11-publication.md](./2026-10-11-publication.md) | Chuỗi commit lịch sử có kiểm chứng trên clone sạch (`docs/publication/`) |
| **Sprint 3** | 22/10 | [2026-10-22-dual-agent-bridge.md](./2026-10-22-dual-agent-bridge.md) | Sửa cầu nối điều phối dual-agent (`scripts/dual_agent_bridge.py`) với ghi atomic & hash |
| **Sprint 3** | 23/10 | [2026-10-23-sprint4-implementation.md](./2026-10-23-sprint4-implementation.md) | Chuẩn bị sớm increment Sprint 4: filter yêu cầu/test, snapshot 6 trường, giữ membership lịch sử |
| **Sprint 3** | 25/10 | [2026-10-25-report-audit.md](./2026-10-25-report-audit.md) | Audit kỹ thuật HEAD vs báo cáo Đợt 3, phát hiện 2 lỗi UI (`session` & `assignee`) |
| **Sprint 4** | 30/10 | [2026-10-30-sprint4-planning.md](./2026-10-30-sprint4-planning.md) | Lập kế hoạch tác nghiệp Sprint 4 (20 SP), tạo Milestone & Issues #11–#18 trên GitHub |
| **Sprint 4** | 08/11 | [2026-11-08-sprint4-handoff.md](./2026-11-08-sprint4-handoff.md) | Khắc phục session generation guard (#11), gỡ assignee null (#12/#13), bàn giao & báo cáo Đợt 4 |
| **Sprint 5** | 12/11 | [2026-11-12-issue5-foundation.md](./2026-11-12-issue5-foundation.md) | Bộ 16 integration test nền tảng (#5), kiểm chứng migration/seed 16 bảng & 12 SQL constraints |
| **Sprint 5** | 16/11 | [2026-11-16-issue7-dependencies.md](./2026-11-16-issue7-dependencies.md) | Xử lý 6 cảnh báo bảo mật production backend về 0 vulnerabilities (#7) |
| **Sprint 5** | 22/11 | [2026-11-22-issue9-retest.md](./2026-11-22-issue9-retest.md) | Chặn verification target trước `RESOLVED` (#9) theo quy trình RED → GREEN |
| **Sprint 5** | 22/11 | [2026-11-22-sprint5-report.md](./2026-11-22-sprint5-report.md) | Xuất báo cáo Đợt 5 đúng chuẩn DOCX submitted (`Nhom05_20261122.pdf`) |
| **Sprint 6** | 24/11 | [2026-11-24-issue16-ci.md](./2026-11-24-issue16-ci.md) | Cổng CI PostgreSQL service, preflight `*_test`, zero-skip & coverage ≥ 70% (#16) |
| **Sprint 6** | 25/11 | [2026-11-25-ui-ux-refinement.md](./2026-11-25-ui-ux-refinement.md) | Cải tiến UI/UX (`QuickFilterBar`, `ProgressSummary`, split `FormDialog`, `ToastProvider`) |
| **Sprint 6** | 29/11 | [2026-11-29-sprint6-consolidation.md](./2026-11-29-sprint6-consolidation.md) | Review/merge PR #50→#38→#51, chốt quyết định #3, tổng hợp #39 & bản thảo báo cáo #42 |
| **Sprint 6** | 04/12 | [2026-12-04-issue17-req-tc-verification.md](./2026-12-04-issue17-req-tc-verification.md) | Kiểm chứng AC Requirement–Test Case (`Q17-01..Q17-06`, 135/135 BE + bằng chứng SHA-256, `#17`) |
| **Sprint 6** | 05/12 | [2026-12-05-issue40-dashboard-notif-export.md](./2026-12-05-issue40-dashboard-notif-export.md) | Hoàn thiện `baselineCoverageRate`, lọc `unreadOnly`/badge và xuất HTML/CSV 3 tài nguyên (`#40`) |
| **Sprint 6** | 06/12 | [2026-12-06-sprint6-report.md](./2026-12-06-sprint6-report.md) | Chốt Sprint 6, cập nhật bản thảo `v1.2`, xuất `Nhom05_20261206.pdf` và đồng bộ `develop → main` |
| **Sprint 8** | 23/12 | [2026-12-23-ui-layout-alignment-audit.md](./2026-12-23-ui-layout-alignment-audit.md) | Rà soát & sửa căn chỉnh bố cục đa màn hình (`1440/1024/390px`, `#59`) |

---

## 2. Bộ Prompt Sprint 1 — Nghiên cứu Kỹ nghệ Yêu cầu & SQA

### Prompt #01: Đối chiếu chuẩn đặc tả IEEE 830 vs ISO/IEC/IEEE 29148
- **Mục tiêu:** Lựa chọn chuẩn đặc tả yêu cầu phù hợp với hệ thống quản lý yêu cầu số hóa quy mô nhóm nhỏ.
- **Đầu vào:** Phạm vi đề tài 119 ([Noi Dung.md](../../Noi%20Dung.md)) và tài liệu nghiên cứu ban đầu.
- **Prompt chuẩn hóa:**
  ```text
  Bạn là chuyên gia Kỹ nghệ Yêu cầu Phần mềm (Requirements Engineering Expert). Hãy phân tích và so sánh chi tiết giữa tiêu chuẩn IEEE 830-1998 và ISO/IEC/IEEE 29148:2018 theo các tiêu chí: triết lý tiếp cận, tính linh hoạt trong mô hình Agile, khả năng quản lý yêu cầu dạng nguyên tử (Atomic Requirements) và hỗ trợ ma trận truy vết (Traceability Matrix). Đưa ra đề xuất cụ thể cho một hệ thống web quản lý yêu cầu quy mô nhóm nhỏ.
  ```
- **Đầu ra & kết quả:** Hình thành `docs/srs/RE_RESEARCH_AND_SPECIFICATION.md`, áp dụng triết lý đặc tả yêu cầu nguyên tử, tách rõ mô tả và tiêu chí chấp nhận (AC) theo ISO/IEC/IEEE 29148.

### Prompt #02: Ánh xạ 8 đặc tính chất lượng ISO/IEC 25010:2011 vào ReqQuality
- **Mục tiêu:** Chuyển hóa 8 đặc tính chất lượng ISO/IEC 25010 thành tiêu chí kỹ thuật và chỉ số đo lường được (tách bạch với chứng nhận ISO).
- **Đầu vào:** Mô hình SQuaRE ISO/IEC 25010:2011 và danh sách chức năng ReqQuality.
- **Prompt chuẩn hóa:**
  ```text
  Bạn là Chuyên gia Đảm bảo Chất lượng Phần mềm (SQA Lead). Dựa trên tiêu chuẩn ISO/IEC 25010:2011, hãy ánh xạ đầy đủ 8 đặc tính chất lượng sản phẩm phần mềm (Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, Maintainability, Portability) vào hệ thống ReqQuality. Với mỗi đặc tính, nêu rõ mục tiêu kỹ thuật cụ thể, phương pháp kiểm chứng và ghi chú rõ dashboard chỉ hiển thị chỉ số kiểm thử/tiến độ, không tự gán chứng nhận ISO.
  ```
- **Đầu ra & kết quả:** Hình thành [SQA_ISO25010_QUALITY_MODEL.md](../sqa/SQA_ISO25010_QUALITY_MODEL.md).

---

## 3. Bộ Prompt Sprint 2 — Phân tích Yêu cầu, Domain Model, ERD & Truy vết

### Prompt #03: Chuẩn hóa 25 User Story, Use Case và rà soát chéo tĩnh
- **Mục tiêu:** Chuyển tài liệu phân tích sang bộ đặc tả nhất quán theo cấu trúc dữ liệu thật và chuẩn bị báo cáo Đợt 2 đúng mẫu đã nộp.
- **Đầu vào:** [IMPLEMENTATION_AMENDMENT.md](../srs/IMPLEMENTATION_AMENDMENT.md), Prisma `schema.prisma`, bản báo cáo gốc `my_version_27-9.docx`.
- **Prompt chuẩn hóa:**
  ```text
  Rà soát độc lập SRS, User Story, Use Case và Product Backlog theo phạm vi Đồ án 1 (không thêm AI/RAG, không thêm Git/CI/code traceability). Giữ 25 User Story và phân công nhóm; viết AC theo cấu trúc Given–When–Then; tách rõ quy tắc đã hiện thực trong mã nguồn với các giới hạn/câu hỏi mở cần hai thành viên xác nhận. Không sửa đổi file báo cáo gốc đã nộp; xuất bản nháp báo cáo kỳ mới kế thừa đúng bố cục Letter, Times New Roman 13/16.
  ```
- **Đầu ra & kết quả:** Bộ tài liệu v2.0 tại [PRODUCT_BACKLOG.md](../srs/PRODUCT_BACKLOG.md), [USER_STORIES_DETAILED.md](../srs/USER_STORIES_DETAILED.md), [USE_CASE_SPECIFICATIONS.md](../srs/USE_CASE_SPECIFICATIONS.md) và `reports/Nhom05_20261011.pdf` (1 trang khớp mẫu chuẩn).

### Prompt #04: Thiết kế Domain Model, ERD 15 bảng và luồng Truy vết bất biến
- **Mục tiêu:** Mô hình hóa chuỗi `Requirement → RequirementVersion → RequirementTestCase → TestExecution → Defect` bảo toàn lịch sử khi baseline hoặc ca kiểm thử thay đổi.
- **Đầu vào:** `project/backend/prisma/schema.prisma`, `202609220002_integrity/migration.sql`, `traceability.logic.ts`.
- **Prompt chuẩn hóa:**
  ```text
  Thiết kế Domain Model (Mermaid Class Diagram) và ERD PostgreSQL 15 model (Mermaid erDiagram) bám sát Prisma schema hiện hành và 12 ràng buộc SQL CHECK/FK. Làm rõ sự tách biệt giữa working head và approved baseline, quan hệ nhiều–nhiều RequirementTestCase với reviewedVersionId, snapshot bất biến của TestExecution + ExecutionRequirementVersion, và quy tắc tính latestStatus/coverage/passRate (mẫu số 0 trả null, SKIPPED tách riêng).
  ```
- **Đầu ra & kết quả:** Hình thành [DOMAIN_MODEL.md](../architecture/DOMAIN_MODEL.md), [DATABASE_ERD.md](../architecture/DATABASE_ERD.md), [TRACEABILITY_MATRIX_AND_TEST_FLOW.md](../architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md) và [TEST_PROCESS_AND_DEFECT_LIFECYCLE.md](../sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md).

### Prompt #05: Triển khai và kiểm chứng hệ thống lõi (React + NestJS + PostgreSQL)
- **Mục tiêu:** Hoàn thiện ứng dụng web thật thay thế prototype tĩnh, kèm kiểm thử đơn vị, tích hợp PostgreSQL thật và Playwright E2E.
- **Đầu vào:** Kế hoạch `docs/REQQUALITY_IMPLEMENTATION_PLAN.md`, `Noi Dung.md`.
- **Prompt chuẩn hóa:**
  ```text
  Triển khai kế hoạch ReqQuality với React/TypeScript, NestJS và PostgreSQL/Prisma trong phạm vi Đồ án 1. Bảo đảm xác thực JWT/RBAC theo ProjectMember, kiểm soát xung đột bằng expectedRevision, giao diện tiếng Việt có trạng thái loading/error/empty và khả năng truy cập bàn phím. Kiểm thử trên database riêng kết thúc _test (không mock DB ở suite integration), giữ ngưỡng coverage >= 70% ở cả 4 chỉ số và ghi nhận trung thực giới hạn môi trường.
  ```
- **Đầu ra & kết quả:** Hoàn thiện mã nguồn trong `project/`, đạt 100/100 backend tests (lines 98,10%), 103/103 frontend tests (lines 94,74%), 2/2 Playwright E2E và lập hồ sơ công bố Git ([VERIFICATION.md](../publication/VERIFICATION.md)).

---

## 4. Bộ Prompt Sprint 3 — Cầu nối Phối hợp, Audit & Chuẩn bị Increment

### Prompt #06: Xây dựng cầu nối điều phối Dual-Agent an toàn (`scripts/dual_agent_bridge.py`)
- **Mục tiêu:** Chuẩn hóa cơ chế giao tiếp giữa các phiên AI hỗ trợ với khóa phiên tường minh, kiểm tra SHA-256 khi ghi file và giới hạn phạm vi lệnh.
- **Đầu vào:** `CODEX.md`, `scripts/dual_agent_bridge.py`.
- **Prompt chuẩn hóa:**
  ```text
  Cải thiện bridge điều phối bằng Python: dùng session ID tường minh (không dùng --last), lưu state riêng từng run, validate payload trước thực thi, ghi atomic có kiểm tra SHA-256 gốc, giới hạn timeout tiến trình và tách biệt trạng thái thành công/thất bại/thiếu kiểm chứng. Bổ sung bộ unittest kiểm tra bằng worker giả lập trên local.
  ```
- **Đầu ra & kết quả:** Bộ module `scripts/dual_agent_bridge.py`, `bridge_runtime.py`, `bridge_mailbox.py` đạt 70/71 unittest (1 skip quyền symlink Windows).

### Prompt #07: Audit kỹ thuật đối chiếu báo cáo Đợt 3 & tái hiện lỗi UI
- **Mục tiêu:** Kiểm tra độc lập chất lượng luồng lõi trước báo cáo `25/10` để phát hiện các lỗi ẩn ngoài test tự động sẵn có.
- **Đầu vào:** Mã nguồn `HEAD`, báo cáo `Nhom05_20261025.*`, cơ sở dữ liệu kiểm thử cục bộ.
- **Prompt chuẩn hóa:**
  ```text
  Thực hiện audit đối chiếu báo cáo tiến độ với hành vi runtime thực tế của auth, project, member, backlog, RBAC, versioning, traceability và retest. Tái hiện có kiểm soát mọi sai lệch UI/API bằng probe và test tự động; phân biệt rõ lỗi thật, thiếu sót CI và hạng mục chưa chạy. Tuyệt đối giữ nguyên mã nguồn và dữ liệu demo trong quá trình audit.
  ```
- **Đầu ra & kết quả:** Phát hiện 2 lỗi giao diện thực tế (session restore cũ ghi đè phiên mới và thao tác gỡ assignee bỏ mất `null`) cùng khoảng trống CI skip integration khi thiếu DB (`docs/sqa/AUDIT_20261025.md`).

### Prompt #08: Chuẩn bị increment Sprint 4 (Bộ lọc kết hợp, Snapshot 6 trường, Membership lịch sử)
- **Mục tiêu:** Bổ sung bộ lọc theo `priority`/`assignee`/`plan`/`needsReview`, xem đủ 6 trường snapshot và bảo toàn membership của `TestPlan`/`TestCase` đã lưu trữ.
- **Đầu vào:** `requirements.tsx`, `testing.tsx`, `tests.service.ts`.
- **Prompt chuẩn hóa:**
  ```text
  Đối chiếu core đã có, chỉ bổ sung phần còn thiếu: (1) bộ lọc priority/assignee giữ URL và reset page, xem đủ 6 trường snapshot kể cả storyPoints=0; (2) bộ lọc Test Plan/priority/needsReview cho cả true và false; (3) khi UPDATE membership plan–case, chỉ thay đổi phần đang hoạt động và bảo toàn join lịch sử của plan ARCHIVED/case DEPRECATED. Viết regression test trước, kiểm chứng bằng build/test/E2E thật.
  ```
- **Đầu ra & kết quả:** Bổ sung 23 frontend tests, 4 RTL membership tests, 7 backend integration tests; khôi phục rule hiển thị menu mobile trên `<= 768px` (`docs/sprints/SPRINT4_IMPLEMENTATION_20261022.md`).

---

## 5. Bộ Prompt Sprint 4 — Lập kế hoạch Issue & Sửa lỗi Luồng Phiên / Phân công

### Prompt #09: Lập kế hoạch tác nghiệp Sprint 4 và tạo Backlog trên GitHub (#11–#18)
- **Mục tiêu:** Chia 20 SP cân bằng giữa hai thành viên (10 SP/người) với AC kiểm chứng được, phụ thuộc rõ ràng và không tạo trùng với các issue nền tảng `#3–#9`.
- **Đầu vào:** `Noi Dung.md`, `PRODUCT_BACKLOG.md`, trạng thái issues `#2–#9` trên GitHub.
- **Prompt chuẩn hóa:**
  ```text
  Lập kế hoạch Sprint 4 theo lịch chính thức (26/10–08/11), chỉ giao phần việc còn lại cần review/sửa lỗi/tích hợp, chia đều 2 thành viên Quốc Hướng (yêu cầu/frontend/báo cáo) và Đức Huy (API/Test Plan-Case/CI/SQA). Mỗi issue cần đủ: phụ trách, người review chéo, phụ thuộc, tiêu chí chấp nhận quan sát được và định dạng UTF-8 chuẩn qua GitHub CLI.
  ```
- **Đầu ra & kết quả:** Tài liệu [SPRINT4_PLAN_20261030.md](../sprints/SPRINT4_PLAN_20261030.md), Milestone Sprint 4 và 8 issues `#11–#18`.

### Prompt #10: Khắc phục Session Race (#11), Hợp đồng Gỡ Assignee (#12/#13) & Bàn giao Sprint 4 (#18)
- **Mục tiêu:** Sửa dứt điểm 2 lỗi phát hiện ở audit `25/10`, đính chính tài liệu nội bộ và xuất báo cáo `Nhom05_20261108.pdf`.
- **Đầu vào:** `session.tsx`, `api.ts`, `domain.dto.ts`, `requirements.tsx`, `SPRINT4_PLAN_20261030.md`.
- **Prompt chuẩn hóa:**
  ```text
  (1) Bảo vệ AuthProvider/API client bằng biến đếm generation tăng theo mọi lần đổi phiên (kể cả chuỗi token ABA) để hủy tác động của response /auth/me đến muộn; (2) Mở rộng DTO PATCH Requirement phân biệt rõ: bỏ trường = giữ nguyên, UUID = gán, null = gỡ gán; cập nhật UI gửi null và giữ form khi lỗi 400/403/409; (3) Viết test tái hiện RED trước sửa và kiểm chứng GREEN với PostgreSQL local + E2E.
  ```
- **Đầu ra & kết quả:** PR #19 hợp nhất lên `develop`; đạt 140/140 frontend tests, 109/109 backend tests (0 skip), 3/3 Playwright E2E, bằng chứng SHA-256 tại `docs/sqa/evidence/20261108/` và báo cáo Đợt 4 (`Nhom05_20261108.pdf`).

---

## 6. Bộ Prompt Sprint 5 — Nghiệm thu Nền tảng, Docker, Bảo mật & Retest

### Prompt #11: Kiểm chứng Nền tảng (#5), Bảo mật Dependency (#7) & Docker Runtime (#6)
- **Mục tiêu:** Đóng các khoảng trống kỹ thuật tồn đọng từ Sprint 3 trước khi khóa cố định Tech Stack.
- **Đầu vào:** `foundation.integration.spec.ts`, `project/backend/package*.json`, `docker-compose.yml`, `nginx.conf`.
- **Prompt chuẩn hóa:**
  ```text
  Thực hiện độc lập theo từng nhánh feature/fix/test từ develop:
  - Issue #5: Bổ sung integration test cho JWT sai/hết hạn, PM cuối cùng cập nhật đồng thời, ARCHIVED, idempotence seed 16 bảng và 12 SQL constraints.
  - Issue #7: Triage npm audit --omit=dev; gỡ override cũ và nâng tương thích trong phạm vi semver để đưa production vulnerabilities về 0 mà không dùng --force phá toolchain.
  - Issue #6: Viết script verify-docker-runtime.mjs cô lập cổng/volume, kiểm tra migration, seed lặp, nginx proxy/deep-link, Playwright E2E và restart persistence trên workflow ubuntu-24.04.
  ```
- **Đầu ra & kết quả:** PR #20 (116/116 BE tests, lines 98,22%), PR #22 (0 production vulnerabilities), PR #21 (Docker runtime & 3/3 E2E qua nginx PASS), và PR #36/#37 khóa phiên bản [TECH_STACK.md](../architecture/TECH_STACK.md).

### Prompt #12: Ràng buộc Thứ tự Xác nhận Retest Target sau `RESOLVED` (#9) & Báo cáo Đợt 5
- **Mục tiêu:** Khắc phục lỗ hổng thứ tự thời gian trong `DefectsService` và xuất báo cáo tiến độ Đợt 5 (`22/11/2026`).
- **Đầu vào:** `defects.service.ts`, `defects.tsx`, `USER_STORIES_DETAILED.md` (US-17), mẫu `my_version_27-9.docx`.
- **Prompt chuẩn hóa:**
  ```text
  Viết trước integration test RED cho 4 kịch bản R01–R04 tái hiện việc chọn verification target trước RESOLVED hoặc tái sử dụng target qua vòng reopen → resolve. Sau đó cập nhật DefectsService trong transaction Serializable: chặn verification trước RESOLVED (409), xóa target cũ khi resolve và khi FAILED → REOPENED, và kiểm tra lịch sử phòng vệ để trả 409 nếu retest dùng target lỗi thời mà không ghi dữ liệu dở dang.
  ```
- **Đầu ra & kết quả:** PR #38 (129/129 backend tests, 141/141 frontend tests, biên bản [ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md)) và bộ báo cáo Đợt 5 `reports/Nhom05_20261122.pdf` xuất qua Microsoft Word đúng chuẩn 1 trang Letter.

---

## 7. Bộ Prompt Sprint 6 — Cổng CI, Tinh chỉnh UI/UX, Chốt Nghiệp vụ & Tổng hợp Báo cáo

### Prompt #13: Cưỡng chế PostgreSQL Integration & Coverage Gate trên GitHub Actions (#16)
- **Mục tiêu:** Chấm dứt tình trạng CI xanh khi bỏ qua các suite integration vì thiếu `TEST_DATABASE_URL` và thực thi ngưỡng coverage ≥ 70%.
- **Đầu vào:** `.github/workflows/ci.yml`, `project/backend/test/*.integration.spec.ts`.
- **Prompt chuẩn hóa:**
  ```text
  Nâng cấp .github/workflows/ci.yml với service postgres:15-alpine kèm health check pg_isready. Viết script preflight kiểm tra TEST_DATABASE_URL kết thúc bằng _test (che credentials khi log lỗi), helper resolveIntegrationSuite() ném lỗi thay vì skip khi CI=true hoặc REQUIRE_INTEGRATION_DB=true, và script verify-ci-results.cjs phát hiện động mọi file *.integration.spec.ts, ép zero-skip và coverage >= 70% ở cả 4 chỉ số. Kiểm chứng cả 5 kịch bản âm tính (exit 1) và lượt dương tính đầy đủ.
  ```
- **Đầu ra & kết quả:** PR #50 hợp nhất vào `develop`; kiểm chứng 5/5 lượt âm tính thất bại đúng kỳ vọng và toàn bộ job live trên GitHub Actions PASS ([ISSUE_16_CI_POSTGRES_COVERAGE.md](../sqa/ISSUE_16_CI_POSTGRES_COVERAGE.md)).

### Prompt #14: Cải tiến UI/UX Frontend & Tổng hợp Hồ sơ Chốt Sprint 6 (#3, #39, #42)
- **Mục tiêu:** Nâng cao tính thực dụng của thao tác lọc/thực thi/phản hồi người dùng mà vẫn giữ bản sắc giao diện, đồng thời hoàn tất bộ quyết định nghiệp vụ, bộ prompt và bản thảo báo cáo Đồ án 1.
- **Đầu vào:** `project/frontend/src/workspace/*.tsx`, `index.css`, `Noi Dung.md`, các tài liệu SRS/Architecture/SQA.
- **Prompt chuẩn hóa:**
  ```text
  (1) Bổ sung ToastProvider, QuickFilterBar đồng bộ URL, ProgressSummary (giữ trung thực trạng thái null = "Chưa có dữ liệu"), sticky detail aside và split FormDialog 2 cột cho Thực thi / Retest mà không thêm thư viện ngoài và giữ nguyên toàn bộ test E2E/RTL hiện có.
  (2) Tổng hợp và chốt 4 quyết định nghiệp vụ (#3), hoàn thiện bộ sưu tập Prompt Engineering Sprint 1–6 (#39) và biên tập bản thảo Báo cáo Đồ án 1 (#42) bám sát phạm vi đề cương và số liệu đã kiểm chứng.
  ```
- **Đầu ra & kết quả:** PR #51 hợp nhất vào `develop` (144/144 frontend tests, coverage lines 93,86%, 3/3 checks CI + Docker E2E PASS); tài liệu [BUSINESS_DECISIONS_ISSUE_3.md](../srs/BUSINESS_DECISIONS_ISSUE_3.md), [PROMPT_COLLECTION.md](./PROMPT_COLLECTION.md) v2.0 và [BAO_CAO_DO_AN_1_DRAFT.md](../report/BAO_CAO_DO_AN_1_DRAFT.md).

---

## 8. Tổng kết bài học Prompt Engineering của Nhóm 05

1. **Neo ngữ cảnh bằng nguồn sự thật duy nhất:** Luôn đưa `AGENTS.md` và `Noi Dung.md` vào ngữ cảnh để ngăn AI tự ý mở rộng sang tính năng của Đồ án 2 (AI/RAG, tích hợp Git/CI vào sản phẩm, microservices).
2. **Quy trình kiểm chứng `RED → GREEN` có rào chắn:** Yêu cầu viết test tái hiện lỗi trước rồi mới sửa mã nguồn (`#11`, `#13`, `#9`, `#16`), kết hợp tách biệt DB `*_test` để tránh ghi đè dữ liệu demo hoặc dùng mock che lấp lỗi PostgreSQL.
3. **Phân biệt rạch ròi ba trạng thái:** Mã nguồn tồn tại, kết quả test cục bộ và nghiệm thu nhóm/GVHD luôn được yêu cầu tách riêng kèm revision/SHA, ngày thực hiện và bằng chứng checksum `SHA-256`.
4. **Bảo toàn tài liệu lịch sử & định dạng chuẩn:** Khi sinh lại báo cáo định kỳ bằng script, luôn thao tác sao chép từ mẫu gốc `my_version_27-9.docx` và xuất PDF qua Microsoft Word kèm kiểm tra trích xuất văn bản, không ghi đè các bản đã nộp.
