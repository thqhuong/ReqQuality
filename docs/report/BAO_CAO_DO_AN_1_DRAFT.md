# BÁO CÁO ĐỒ ÁN 1 (BẢN THẢO HỢP NHẤT — SPRINT 6)

**Đề tài (STT 119):** Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (**ReqQuality**)

| Thông tin kiểm soát tài liệu | Chi tiết |
| --- | --- |
| **Document ID** | `DOC-REPORT-DA1-DRAFT` |
| **Phiên bản** | `1.2` (Cập nhật ngày `05/12/2026` sau khi hợp nhất `#17` PR `#54` và `#40` PR `#55`) |
| **Môn học** | Đồ án 1 (`SE121`) — Khoa Kỹ thuật Phần mềm, ĐH Công nghệ Thông tin (UIT – VNUHCM) |
| **Nhóm thực hiện** | **Nhóm 05**: Trần Hữu Quốc Hướng (`24520644` — Trưởng nhóm) & Nguyễn Lê Đức Huy (`24520680` — Đồng phát triển) |
| **Giảng viên hướng dẫn** | ThS. Võ Tuấn Kiệt (`kietvt@uit.edu.vn`) |
| **Thời gian thực hiện** | `07/09/2026 – 26/12/2026` (8 Sprint) |
| **Tình trạng ghép phần** | Đã hoàn thiện và review chéo phần `#42` & `#43` (`v1.1`), ghép số liệu kiểm chứng `#17` (PR `#54`) và `#40` (PR `#55`); chờ Đức Huy chốt bảng chỉ số SQA cuối `#41` và ghép kết quả deploy/UAT Sprint 7–8 |

---

## Tóm tắt đồ án

Trong phát triển phần mềm quy mô nhóm nhỏ, tài liệu yêu cầu, kế hoạch/ca kiểm thử và theo dõi lỗi thường bị phân tán qua nhiều bảng tính hoặc công cụ rời rạc. Khi một yêu cầu thay đổi phiên bản, nhóm khó xác định chính xác những ca kiểm thử nào cần rà soát lại và các kết quả kiểm thử cũ có còn hợp lệ hay không.

Đề tài **ReqQuality** xây dựng một ứng dụng web nội bộ tập trung hóa chuỗi nghiệp vụ **Requirement → Test Case → Bug**, sử dụng kiến trúc **React + TypeScript** (Frontend), **NestJS REST API** (Backend) và **PostgreSQL + Prisma** (Cơ sở dữ liệu). Trọng tâm của Đồ án 1 là thiết kế **Domain Model bất biến theo phiên bản** và **Ma trận truy vết hai chiều** phục vụ ba vai trò **Project Manager (PM)**, **Developer** và **Tester**, giúp kiểm soát tác động thay đổi yêu cầu, bảo toàn bằng chứng thực thi kiểm thử và tổng hợp các chỉ số tiến độ/chất lượng trung thực.

---

## Danh mục từ viết tắt

| Ký hiệu | Diễn giải |
| --- | --- |
| **AC** | Acceptance Criteria — Tiêu chí chấp nhận |
| **API** | Application Programming Interface — Giao diện lập trình ứng dụng |
| **CI** | Continuous Integration — Tích hợp liên tục (cổng kiểm chứng repository) |
| **ERD** | Entity-Relationship Diagram — Sơ đồ thực thể kết hợp |
| **FR / NFR** | Functional / Non-Functional Requirement — Yêu cầu chức năng / phi chức năng |
| **JWT** | JSON Web Token — Chuẩn mã thông báo xác thực |
| **PM** | Project Manager — Quản lý dự án |
| **RBAC** | Role-Based Access Control — Phân quyền dựa trên vai trò |
| **SQA** | Software Quality Assurance — Đảm bảo chất lượng phần mềm |
| **UC / US** | Use Case / User Story — Ca sử dụng / Câu chuyện người dùng |

---

## Chương 1: Tổng quan đề tài

### 1.1. Đặt vấn đề và động lực thực hiện
Ở nhiều dự án phần mềm cỡ nhỏ và vừa, danh sách yêu cầu (User Story, FR/NFR), kịch bản kiểm thử và danh sách lỗi thường được quản lý tách rời. Hệ quả phổ biến gồm:
1. **Mất đồng bộ khi yêu cầu thay đổi:** Khi yêu cầu cập nhật nội dung, các ca kiểm thử cũ vẫn giữ trạng thái "Đạt" dù chưa được rà soát lại theo phiên bản mới.
2. **Thiếu truy vết hai chiều:** Khó kiểm tra nhanh một yêu cầu đã có ca kiểm thử phủ hay chưa (*Orphan Requirement*), hoặc truy ngược một lỗi phát sinh từ lần thực thi trên phiên bản yêu cầu nào.
3. **Báo cáo tiến độ thiếu trung thực:** Độ bao phủ kiểm thử dễ bị thổi phồng khi một ca kiểm thử lỗi sinh nhiều bug hoặc lấy kết quả kiểm thử cũ áp cho baseline mới.

### 1.2. Mục tiêu đề tài
Hệ thống **ReqQuality** giải quyết các vấn đề trên với 4 nhóm mục tiêu chức năng chính theo đề cương:
- **Quản lý dự án và cộng tác theo vai trò:** Tạo dự án, quản lý thành viên với phân quyền RBAC chặt chẽ cho 3 vai trò `PROJECT_MANAGER`, `DEVELOPER` và `TESTER`.
- **Quản lý yêu cầu có kiểm soát phiên bản:** Hỗ trợ Product Backlog (`USER_STORY`), FR/NFR, quy trình nháp → gửi duyệt → phê duyệt baseline (`DRAFT → UNDER_REVIEW → APPROVED`) với lịch sử snapshot bất biến.
- **Quản lý kiểm thử và theo dõi lỗi:** Hỗ trợ `TestPlan`, `TestCase`, `TestExecution` (lưu snapshot kịch bản và tập phiên bản yêu cầu lúc chạy) và vòng đời `Defect` đầy đủ (phát hiện từ `FAILED` hoặc thủ công, phân công, sửa lỗi, chọn mục tiêu xác minh sau `RESOLVED` và retest).
- **Truy vết, cảnh báo tác động, Dashboard & Xuất báo cáo:** Tự động đánh dấu liên kết `NEEDS_REVIEW` khi baseline đổi, thông báo trong ứng dụng, tổng hợp chỉ số kiểm thử trung thực trên Dashboard và xuất dữ liệu CSV/HTML.

### 1.3. Phạm vi Đồ án 1 và ranh giới mở rộng
Theo đề cương chính thức [Noi Dung.md](../../Noi%20Dung.md), phạm vi hệ thống được xác định rõ:
- **Trong phạm vi Đồ án 1:** Ứng dụng web nội bộ cho 3 vai trò PM, Developer, Tester chạy thông suốt luồng chính từ quản lý yêu cầu, lập/thực thi kiểm thử đến ghi nhận/xử lý lỗi, kèm dashboard, thông báo và xuất báo cáo; triển khai demo dự kiến trên Vercel (Frontend), Render (Backend) và Supabase (PostgreSQL), kèm Docker/local làm phương án dự phòng.
- **Ngoài phạm vi Đồ án 1 (giữ cho Đồ án 2):** Tích hợp GitHub/GitLab, truy vết commit/pull request, CI/CD, đo code coverage của dự án khách hàng, static analysis, Quality Gate, kiến trúc microservices và các tính năng AI/RAG. *(Lưu ý: việc nhóm dùng GitHub Actions CI và Jest coverage để tự kiểm chứng mã nguồn của chính ReqQuality là hoạt động phát triển nội bộ, không phải tính năng sản phẩm).*

### 1.4. Kế hoạch thực hiện và phân công nhóm
Đồ án triển khai từ `07/09/2026` đến `26/12/2026` gồm giai đoạn chuẩn bị đề cương (`07/09–13/09`) và 8 Sprint (`14/09–26/12`):
- **Trần Hữu Quốc Hướng (`24520644` — Trưởng nhóm):** Kiến trúc tổng thể, phân hệ Quản lý Yêu cầu/Phiên bản/Truy vết, giao diện Frontend React, Dashboard/Thông báo/Export, điều phối tiến độ, bộ Prompt Engineering và báo cáo.
- **Nguyễn Lê Đức Huy (`24520680` — Đồng phát triển):** Cơ sở dữ liệu PostgreSQL/Prisma, xác thực JWT/RBAC, phân hệ Kiểm thử & Theo dõi lỗi, nghiên cứu SQA (ISO/IEC 25010), thiết lập cổng kiểm chứng CI/Docker/Security Audit và kiểm thử tổng thể.

---

## Chương 2: Cơ sở lý thuyết và Công nghệ

### 2.1. Kỹ nghệ Yêu cầu (Requirements Engineering) và Quản lý Phiên bản
Dựa trên khảo sát đối chiếu chuẩn IEEE 830-1998 và **ISO/IEC/IEEE 29148:2018** ([RE_RESEARCH_AND_SPECIFICATION.md](../srs/RE_RESEARCH_AND_SPECIFICATION.md)), hệ thống áp dụng nguyên tắc đặc tả yêu cầu **nguyên tử** (mỗi yêu cầu có mã định danh ổn định trong dự án, tách biệt mô tả và tiêu chí chấp nhận `acceptanceCriteria`). Để kiểm soát thay đổi mà không gián đoạn hoạt động kiểm thử hiện tại, mô hình tách bạch **Working Head** (`currentVersionId`) và **Approved Baseline** (`approvedVersionId`): mọi chỉnh sửa nháp tạo snapshot `v1, v2, v3...` mới mà không làm mất hiệu lực của baseline đang được kiểm thử cho đến khi PM phê duyệt chính thức.

### 2.2. Truy vết hai chiều (Bidirectional Traceability) và Đánh giá Tác động
- **Truy vết xuôi (`Requirement → Test Case → Execution → Defect`):** Cho phép kiểm tra mức độ bao phủ yêu cầu và trạng thái kiểm chứng hiện hành.
- **Truy vết ngược (`Defect → Execution/RequirementVersion → Requirement`):** Giúp lập trình viên xác định đúng phiên bản yêu cầu và bước kiểm thử đã phát hiện lỗi.
- **Cơ chế Impact Analysis:** Khi PM duyệt một baseline mới (`approvedVersionId` thay đổi), hệ thống đánh dấu các liên kết `RequirementTestCase` đang trỏ phiên bản cũ sang trạng thái `NEEDS_REVIEW`, đồng thời gửi thông báo cho Tester mà không xóa bằng chứng lịch sử.

### 2.3. Khung tiêu chí chất lượng ISO/IEC 25010:2011 trong phạm vi SQA
Nhóm nghiên cứu 8 đặc tính của **ISO/IEC 25010:2011** (Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, Maintainability, Portability) để làm khung định hướng thiết kế bảo mật, khả năng sử dụng và kiểm thử tự động ([SQA_ISO25010_QUALITY_MODEL.md](../sqa/SQA_ISO25010_QUALITY_MODEL.md)). Dashboard của hệ thống tuân thủ nguyên tắc **chỉ hiển thị các chỉ số kiểm thử và tiến độ thực đo** (Coverage liên kết, Coverage baseline, Pass rate, Số lỗi mở, Defect density), không tự suy diễn thành "điểm ISO" hay chứng nhận ISO.

### 2.4. Ngăn xếp công nghệ đã chốt (Tech Stack)
Toàn bộ phiên bản công nghệ được khóa chính xác (`save-exact=true`, `.nvmrc`, `engines.node: 22.x`) tại [TECH_STACK.md](../architecture/TECH_STACK.md):

| Tầng hệ thống | Công nghệ & Phiên bản chốt | Vai trò chính |
| --- | --- | --- |
| **Frontend** | React `19.3.0`, TypeScript `5.9.3`, Vite `6.4.3`, React Router `7.18.4`, TanStack Query `5.103.2`, Tailwind CSS `3.4.19`, Lucide React `0.475.0` | SPA responsive Light/Dark mode, quản lý trạng thái cache theo dự án |
| **Backend** | Node.js `22.17.0`, NestJS `11.2.10`, Express `5.2.1`, Swagger `@nestjs/swagger 11.4.8`, Passport JWT `4.0.1`, Bcrypt `6.0.0`, Class Validator `0.14.4` | REST API chuẩn `/api/v1`, xác thực JWT, kiểm soát RBAC và optimistic locking |
| **Dữ liệu & ORM** | PostgreSQL `15` (`15-alpine`), Prisma `6.19.3` | Quan hệ toàn vẹn với 15 model và 12 ràng buộc SQL bổ sung |
| **Kiểm thử & Đóng gói** | Jest `29.7.0`, Supertest `7.2.2`, React Testing Library `16.3.3`, Playwright `1.63.0`, Docker Compose + Nginx `1.28-alpine` | Unit/API Integration trên DB `_test`, E2E qua nginx và cổng CI |

---

## Chương 3: Phân tích và Đặc tả Yêu cầu

### 3.1. Tác nhân và Ma trận phân quyền (RBAC)
Vai trò của người dùng được gán theo từng dự án (`ProjectMember`), bảo đảm cách ly dữ liệu hoàn toàn giữa các dự án (`AccessService`):

| Nhóm hành động trong dự án đã tham gia | PM | Developer | Tester |
| --- | :---: | :---: | :---: |
| Xem dự án, thành viên, yêu cầu, test, execution, lỗi, ma trận, dashboard & export | Có | Có | Có |
| Quản lý metadata dự án, trạng thái dự án & thành viên (giữ tối thiểu 1 PM) | Có | Không | Không |
| Tạo yêu cầu; sửa working head `DRAFT`; gửi duyệt `UNDER_REVIEW` | Có | Có | Không |
| Tạo nháp mới từ head đã gửi/duyệt; phê duyệt baseline; ngừng sử dụng yêu cầu | Có | Không | Không |
| Tạo/sửa/lưu trữ Test Plan & Test Case; tạo/gỡ/rà soát liên kết yêu cầu | Không | Không | Có |
| Ghi nhận Test Execution; tạo lỗi; chọn mục tiêu xác minh & retest lỗi | Không | Không | Có |
| Phân công / phân công lại hoặc từ chối lỗi (`NEW`) | Có | Không | Không |
| Tiếp nhận và xử lý lỗi được giao (`ASSIGNED/REOPENED → IN_PROGRESS → RESOLVED`) | Không | Có | Không |
| Xem và đánh dấu đã đọc thông báo của chính mình | Có | Có | Có |

### 3.2. Tổng quan Use Case và 25 User Stories
Sản phẩm được phân rã thành **6 Epics, 25 User Stories (110 Story Points)** và **15 Use Cases (`UC-01` đến `UC-15`)** theo [PRODUCT_BACKLOG.md](../srs/PRODUCT_BACKLOG.md) và [USE_CASE_SPECIFICATIONS.md](../srs/USE_CASE_SPECIFICATIONS.md):

```mermaid
flowchart LR
    VISITOR["Người dùng"] --> AUTH["UC-09: Đăng ký / đăng nhập"]
    MEMBER["Thành viên dự án"] --> NAV["UC-10: Chuyển dự án"]
    MEMBER --> TRACE["UC-07: Truy vết"]
    MEMBER --> DASH["UC-08 / UC-15: Chỉ số / Export"]
    MEMBER --> NOTICE["UC-12: Thông báo"]
    PM["Project Manager"] --> PROJECT["UC-01 / UC-13: Dự án / Thành viên"]
    PM --> REQ["UC-02: Yêu cầu / Baseline"]
    DEV["Developer"] --> REQ
    PM --> BUG["UC-06: Quản lý lỗi"]
    DEV --> BUG
    TESTER["Tester"] --> PLAN["UC-14: Test Plan"]
    TESTER --> CASE["UC-04: Test Case / Liên kết"]
    TESTER --> REVIEW["UC-03: Rà soát tác động"]
    TESTER --> EXEC["UC-05: Test Execution"]
    TESTER --> BUG
    TESTER --> RETEST["UC-11: Retest"]
```

- **EPIC-01 (US-01..US-04, 13 SP):** Xác thực JWT, tạo dự án, phân quyền thành viên, chuyển ngữ cảnh dự án an toàn.
- **EPIC-02 (US-05..US-09, 24 SP):** Tạo FR/NFR/User Story, tìm kiếm/lọc backlog, gửi duyệt/phê duyệt baseline, lưu snapshot `v1..vn` và xem lịch sử so sánh 6 trường.
- **EPIC-03 (US-10..US-13, 16 SP):** Lập Test Plan, thiết kế Test Case (`DRAFT`/`READY`), liên kết nhiều–nhiều với baseline yêu cầu, tra cứu thư viện theo trạng thái rà soát.
- **EPIC-04 (US-14..US-18, 25 SP):** Ghi nhận `TestExecution` bất biến, tạo lỗi (`EXECUTION`/`MANUAL`), phân công/xử lý lỗi và quy trình retest sau `RESOLVED`.
- **EPIC-05 (US-19..US-22, 19 SP):** Ma trận truy vết hai chiều, phát hiện yêu cầu mồ côi (`ORPHAN`), rà soát liên kết `NEEDS_REVIEW` và truy ngược lỗi.
- **EPIC-06 (US-23..US-25, 13 SP):** Dashboard tiến độ/chất lượng, phân bố mức độ nghiêm trọng lỗi (`Severity`) và xuất báo cáo CSV/HTML.

### 3.3. Quyết định nghiệp vụ nền tảng đã chốt (Issue #3)
Để thống nhất tuyệt đối giữa tài liệu đặc tả và hành vi hệ thống khi nghiệm thu, nhóm đã chốt 4 chính sách nghiệp vụ tại [BUSINESS_DECISIONS_ISSUE_3.md](../srs/BUSINESS_DECISIONS_ISSUE_3.md):
1. **PM tự phê duyệt baseline (`US-07`):** Chấp nhận trong quy mô nhóm nhỏ Đồ án 1 nhằm tránh bế tắc dự án chỉ có 1 PM; tách người tạo/duyệt xếp vào hướng phát triển Đồ án 2.
2. **Ngoại lệ trên dự án `ARCHIVED` (`US-02`):** Chặn toàn bộ thao tác ghi hiện vật và thành viên (`EnsureEditable`), chỉ giữ quyền PM khôi phục/cập nhật dự án và quyền thành viên đánh dấu đã đọc thông báo cá nhân.
3. **Vòng đời tiến độ yêu cầu (`US-05..US-09`):** Duy trì 3 lớp trạng thái tách bạch: trạng thái hoạt động/lưu trữ của hiện vật (chưa `DEPRECATED` / `DEPRECATED` trong enum `RequirementStatus`), trạng thái phê duyệt snapshot (`DRAFT/UNDER_REVIEW/APPROVED` trong `ReviewStatus`) và trạng thái suy dẫn trên ma trận truy vết (`ORPHAN/NEEDS_REVIEW/IN_PROGRESS/AT_RISK/VERIFIED`), không cho phép gán tay `VERIFIED`.
4. **Ràng buộc mục tiêu retest sau `RESOLVED` (`US-17`, Issue #9):** Bắt buộc chọn/xác nhận lại ca kiểm thử xác minh sau lần `RESOLVED` gần nhất; vô hiệu hóa target cũ khi `resolve` và khi `FAILED → REOPENED`.

---

## Chương 4: Thiết kế Kiến trúc và Mô hình Miền Nghiệp vụ

### 4.1. Kiến trúc tổng thể và phương án triển khai
Hệ thống áp dụng kiến trúc Modular Monolith 3 tầng rõ ràng theo đề cương (`Web Client → REST API → Application Services → PostgreSQL`), phù hợp triển khai trên Vercel, Render và Supabase:

```mermaid
flowchart TD
    UI["React + TypeScript SPA (Vercel / Nginx)"] -->|"HTTPS JSON + JWT (/api/v1)"| API["NestJS REST API (Render / Docker Node 22)"]
    API --> AUTH["AuthModule & AccessService (JWT + ProjectMember RBAC)"]
    API --> REQ["RequirementsModule (Snapshot & Baseline)"]
    API --> TEST["TestsModule (Plan, Case, Link, Execution)"]
    API --> DEF["DefectsModule (Lifecycle & Retest Guard)"]
    API --> TRACE["TraceabilityModule, Metrics, Notifications & Exports"]
    REQ --> DB["PostgreSQL 15 via Prisma ORM (Supabase / Docker)"]
    TEST --> DB
    DEF --> DB
    TRACE --> DB
```

### 4.2. Mô hình miền nghiệp vụ bất biến (Domain Model)
Điểm cốt lõi của kiến trúc dữ liệu nằm ở sự tách biệt giữa **định danh ổn định** (`Requirement`, `TestCase`) và **bằng chứng tại thời điểm kiểm thử** (`RequirementVersion`, `TestExecution`, `ExecutionRequirementVersion`):

```mermaid
classDiagram
    direction LR
    class Project {
        +String id
        +String key
        +ProjectStatus status
        +Int revision
    }
    class Requirement {
        +String id
        +String reqCode
        +RequirementType type
        +RequirementStatus status
        +String currentVersionId
        +String approvedVersionId
        +Int revision
    }
    class RequirementVersion {
        +String id
        +Int sequence
        +String versionNumber
        +String title
        +ReviewStatus reviewStatus
    }
    class RequirementTestCase {
        +String id
        +String reviewedVersionId
        +LinkStatus status
    }
    class TestCase {
        +String id
        +String testCode
        +TestCaseStatus status
        +Int revision
    }
    class TestExecution {
        +String id
        +Int testCaseRevision
        +Json testCaseSnapshot
        +ExecutionStatus status
        +DateTime executedAt
    }
    class Defect {
        +String id
        +String defectCode
        +DefectSource source
        +DefectStatus status
        +Int revision
    }
    Project "1" --> "0..*" Requirement
    Project "1" --> "0..*" TestCase
    Project "1" --> "0..*" Defect
    Requirement "1" --> "1..*" RequirementVersion : versions
    Requirement "1" --> "0..*" RequirementTestCase
    TestCase "1" --> "0..*" RequirementTestCase
    TestCase "1" --> "0..*" TestExecution
    TestExecution "0..1" --> "0..*" Defect : sourceExecution
```

- **Optimistic Concurrency Control:** Các thực thể chính (`Project`, `Requirement`, `TestPlan`, `TestCase`, `Defect`) mang trường `revision` nguyên tử; mọi API cập nhật/chuyển trạng thái đều kiểm tra `expectedRevision` và trả `409 Conflict` nếu dữ liệu đã thay đổi.
- **Bất biến bằng chứng (`TestExecution`):** Khi lưu một lượt chạy, hệ thống chụp nguyên `testCaseSnapshot` và ghi danh sách toàn bộ `ExecutionRequirementVersion` đang có hiệu lực. Việc sửa test case, thay đổi baseline hoặc gỡ liên kết sau đó không làm biến dạng ý nghĩa lịch sử của execution cũ.

### 4.3. Thuật toán truy vết, xác định kết quả hiện hành và chỉ số Dashboard
Trong [traceability.logic.ts](../../project/backend/src/modules/traceability/traceability.logic.ts), một `TestCase` chỉ được công nhận có kết quả hiện hành (`latestStatus` ≠ `NOT_RUN`) khi thỏa mãn đồng thời 4 điều kiện trên execution mới nhất (`executedAt DESC, id DESC`):
1. Ca kiểm thử ở trạng thái `READY`.
2. `execution.testCaseRevision === testCase.revision`.
3. Toàn bộ liên kết tới các yêu cầu chưa `DEPRECATED` đều ở trạng thái `VALID` và có `reviewedVersionId === requirement.approvedVersionId`.
4. Tập `requirementVersionId` lưu trong `ExecutionRequirementVersion` trùng khớp chính xác với tập `approvedVersionId` của các liên kết hoạt động hiện tại.

Các chỉ số trên Dashboard (`MetricsModule`) được tính chặt chẽ, trả `null` (hiển thị *"Chưa có dữ liệu"*) khi mẫu số bằng 0:
- **Coverage liên kết:** Số yêu cầu chưa `DEPRECATED` có ≥ 1 test hoạt động / Tổng yêu cầu chưa `DEPRECATED`.
- **Coverage baseline:** Số yêu cầu đang có baseline có ≥ 1 liên kết `VALID` đúng `approvedVersionId` / Tổng yêu cầu đang có baseline.
- **Pass rate hiện hành:** `PASSED / (PASSED + FAILED + BLOCKED)` (chỉ tính từ `latestStatus` hợp lệ; `SKIPPED` thống kê riêng).
- **Mật độ lỗi trên yêu cầu (`defectDensity`):** Số lỗi phân biệt không bị `REJECTED` / Số yêu cầu hoạt động.

### 4.4. Thiết kế Cơ sở dữ liệu vật lý, ERD và Ràng buộc toàn vẹn *(Issue #43)*

Cơ sở dữ liệu PostgreSQL 15 được định nghĩa bằng Prisma tại [schema.prisma](../../project/backend/prisma/schema.prisma) và đối chiếu chi tiết tại [DATABASE_ERD.md](../architecture/DATABASE_ERD.md), gồm **15 model (15 bảng vật lý)** và **15 enum**. Trong đó, 12 bảng chính sử dụng khóa chính chuỗi UUID (`@id @default(uuid())`), 3 bảng nối (`test_plan_cases`, `execution_requirement_versions`, `defect_requirement_versions`) sử dụng khóa chính ghép (`@@id`), kết hợp ánh xạ `@@map` / `@map` theo quy ước `snake_case`.

#### 4.4.1. Sơ đồ thực thể kết hợp (ERD — 15 bảng)

```mermaid
erDiagram
    User {
        string id PK
        string email UK
        boolean isActive
    }
    Project {
        string id PK
        string key UK
        string ownerId FK
        int revision
    }
    ProjectMember {
        string id PK
        string projectId FK
        string userId FK
        string role
    }
    Requirement {
        string id PK
        string projectId FK
        string reqCode
        string currentVersionId FK "nullable"
        string approvedVersionId FK "nullable"
        string createdById FK
        string assignedToId FK "nullable"
        int revision
    }
    RequirementVersion {
        string id PK
        string requirementId FK
        int sequence
        string versionNumber
        string modifiedById FK
        string approvedById FK "nullable"
        string reviewStatus
    }
    TestPlan {
        string id PK
        string projectId FK
        string planCode
        string leadTesterId FK
        int revision
    }
    TestCase {
        string id PK
        string projectId FK
        string testCode
        string authorId FK
        int revision
    }
    TestPlanCase {
        string testPlanId PK "FK to TestPlan"
        string testCaseId PK "FK to TestCase"
    }
    RequirementTestCase {
        string id PK
        string projectId FK
        string requirementId FK
        string testCaseId FK
        string reviewedVersionId FK
        string status
        string reviewedById "scalar"
    }
    TestExecution {
        string id PK
        string projectId FK
        string testCaseId FK
        string testPlanId FK "nullable"
        string executedById FK
        int testCaseRevision
        json testCaseSnapshot
        string status
    }
    ExecutionRequirementVersion {
        string testExecutionId PK "FK to TestExecution"
        string requirementVersionId PK "FK to RequirementVersion"
    }
    Defect {
        string id PK
        string projectId FK
        string defectCode
        string source
        string testExecutionId FK "nullable"
        string reporterId FK
        string assigneeId FK "nullable"
        string verificationTestCaseId FK "nullable"
        int verificationTestCaseRevision "nullable"
        json verificationVersionIds "scalar JSON"
        int revision
    }
    DefectRequirementVersion {
        string defectId PK "FK to Defect"
        string requirementVersionId PK "FK to RequirementVersion"
    }
    DefectStatusHistory {
        string id PK
        string defectId FK
        string actorId FK
        string testExecutionId FK "nullable"
        string fromStatus "nullable"
        string toStatus
    }
    Notification {
        string id PK
        string projectId FK
        string userId FK
        string entityType
        string entityId "polymorphic"
        datetime readAt "nullable"
    }
    User ||--o{ Project : owner
    User ||--o{ ProjectMember : member
    Project ||--o{ ProjectMember : authorizes
    Project ||--o{ Requirement : contains
    User ||--o{ Requirement : creates
    User o|--o{ Requirement : assigned_to
    Requirement ||--o{ RequirementVersion : owns
    RequirementVersion o|--o{ Requirement : current_head
    RequirementVersion o|--o{ Requirement : approved_baseline
    User ||--o{ RequirementVersion : modifies
    User o|--o{ RequirementVersion : approves
    Project ||--o{ TestPlan : contains
    User ||--o{ TestPlan : lead_tester
    Project ||--o{ TestCase : contains
    User ||--o{ TestCase : authors
    TestPlan ||--o{ TestPlanCase : includes
    TestCase ||--o{ TestPlanCase : scheduled_in
    Project ||--o{ RequirementTestCase : scopes
    Requirement ||--o{ RequirementTestCase : links
    TestCase ||--o{ RequirementTestCase : verifies
    RequirementVersion ||--o{ RequirementTestCase : reviewed_against
    Project ||--o{ TestExecution : contains
    TestCase ||--o{ TestExecution : executes
    TestPlan o|--o{ TestExecution : optional_plan
    User ||--o{ TestExecution : performs
    TestExecution ||--o{ ExecutionRequirementVersion : preserves
    RequirementVersion ||--o{ ExecutionRequirementVersion : tested_version
    Project ||--o{ Defect : tracks
    TestExecution o|--o{ Defect : discovery_origin
    User ||--o{ Defect : reports
    User o|--o{ Defect : assigned_to
    TestCase o|--o{ Defect : verification_target
    Defect ||--o{ DefectRequirementVersion : source_versions
    RequirementVersion ||--o{ DefectRequirementVersion : affected_version
    Defect ||--o{ DefectStatusHistory : history
    User ||--o{ DefectStatusHistory : actor
    TestExecution o|--o{ DefectStatusHistory : retest_evidence
    Project ||--o{ Notification : scopes
    User ||--o{ Notification : receives
```

#### 4.4.2. Nhóm bảng vật lý, khóa duy nhất và chỉ mục

| Nhóm nghiệp vụ | Model → Bảng vật lý | Khóa duy nhất (`UK` / `PK`) và Index trọng yếu |
| --- | --- | --- |
| **Định danh & Dự án** | `User → users`, `Project → projects`, `ProjectMember → project_members` | `users(email)`, `projects(key)`, `project_members(project_id, user_id)` |
| **Yêu cầu & Phiên bản** | `Requirement → requirements`, `RequirementVersion → requirement_versions` | `requirements(project_id, req_code)`, `requirement_project_identity(id, project_id)`, index `(project_id, status)`; `requirement_versions(requirement_id, version_number)`, `(requirement_id, sequence)`, `version_requirement_identity(id, requirement_id)` |
| **Kế hoạch & Ca kiểm thử** | `TestPlan → test_plans`, `TestCase → test_cases`, `TestPlanCase → test_plan_cases`, `RequirementTestCase → requirement_test_cases` | `test_plans(project_id, plan_code)`; `test_cases(project_id, test_code)`, `test_case_project_identity(id, project_id)`; PK ghép `(test_plan_id, test_case_id)`; `requirement_test_cases(requirement_id, test_case_id)`, index `(project_id, status)` |
| **Thực thi & Bằng chứng** | `TestExecution → test_executions`, `ExecutionRequirementVersion → execution_requirement_versions` | `execution_project_identity(id, project_id)`, index `(project_id, executed_at)` và `(test_case_id, executed_at)`; PK ghép `(test_execution_id, requirement_version_id)` |
| **Lỗi & Thông báo** | `Defect → defects`, `DefectRequirementVersion → defect_requirement_versions`, `DefectStatusHistory → defect_status_history`, `Notification → notifications` | `defects(project_id, defect_code)`, index `(project_id, status)`; PK ghép `(defect_id, requirement_version_id)`; index `defect_status_history(defect_id, created_at)`; index `notifications(project_id, user_id, read_at)` |

#### 4.4.3. Ràng buộc toàn vẹn SQL bổ sung (Migration 002), Chính sách xóa và Giao dịch

Ngoài các quan hệ chuẩn của Prisma, [migration 202609220002_integrity](../../project/backend/prisma/migrations/202609220002_integrity/migration.sql) bổ sung **12 ràng buộc SQL** trực tiếp ở tầng PostgreSQL để chống ghi lệch phạm vi dự án hoặc sai nguồn lỗi kể cả khi truy vấn SQL trực tiếp:

| Nhóm ràng buộc | Tên constraint SQL | Cơ chế bảo vệ dữ liệu |
| --- | --- | --- |
| **CHECK nguồn lỗi (1)** | `defect_origin_consistent` | Bắt buộc lỗi `MANUAL` phải có `test_execution_id IS NULL` và lỗi `EXECUTION` phải có `test_execution_id IS NOT NULL` |
| **UNIQUE định danh ghép (4)** | `requirement_project_identity`, `test_case_project_identity`, `execution_project_identity`, `version_requirement_identity` | Tạo khóa ứng viên `(id, project_id)` và `(id, requirement_id)` làm đích cho các FK ghép |
| **FK ghép phạm vi dự án & ownership (7)** | `coverage_requirement_scope`, `coverage_case_scope`, `coverage_version_owner`, `execution_case_scope`, `defect_execution_scope`, `current_version_owner`, `approved_version_owner` | Chặn chèn liên kết `RequirementTestCase`, `TestExecution` hoặc `Defect` trỏ chéo sang thực thể của dự án khác; ép `current_version_id`, `approved_version_id` và `reviewed_version_id` phải thuộc đúng `Requirement` sở hữu |

- **Chính sách xóa (`onDelete: Restrict`) và bảo toàn lịch sử:** Toàn bộ FK tới `Project`, hiện vật nghiệp vụ, phiên bản, lịch sử và `ProjectMember.user` đều đặt `onDelete: Restrict`, không dùng `Cascade` tự động. Các hiện vật nghiệp vụ không bị xóa vật lý mà lưu trữ qua trạng thái (`DEPRECATED`, `ARCHIVED`). Khi gỡ liên kết `RequirementTestCase`, dữ liệu lịch sử trong `ExecutionRequirementVersion` và `DefectRequirementVersion` vẫn nguyên vẹn.
- **Cô lập giao dịch (`Serializable`):** Hàm `transaction()` trong [domain.util.ts](../../project/backend/src/modules/domain/domain.util.ts) chạy mọi thao tác ghi liên bảng ở mức cô lập `Prisma.TransactionIsolationLevel.Serializable` (timeout `15s`, tự động thử lại tối đa 3 lần khi gặp lỗi xung đột tuần tự `P2034`), kết hợp `assertRevision()` để chống ghi đè đồng thời (`409 Conflict`).

#### 4.4.4. Chiến lược Migration và Seed Idempotent

- **Quy trình Migration ([migrations/README.md](../../project/backend/prisma/migrations/README.md)):** Hệ thống quản lý 2 migration chuẩn (`202609220001_core` và `202609220002_integrity`). Mọi môi trường có dữ liệu bắt buộc chạy `prisma migrate deploy` (không dùng `prisma db push` hay reset làm mất dữ liệu); khi sinh migration mới phải rà soát giữ nguyên 12 ràng buộc SQL bổ sung của migration `002`.
- **Chiến lược Seed an toàn ([seed.ts](../../project/backend/prisma/seed.ts)):** Script seed chạy trong transaction `Serializable` (timeout `30s`), tạo 3 tài khoản mẫu (`pm@reqquality.local`, `dev@reqquality.local`, `tester@reqquality.local` với `bcrypt` cost `12`) bằng `upsert`, kiểm tra `DEMO_MARKER = "[ReqQuality demo v1]"` để từ chối ghi đè nếu mã dự án `ECOMM` hoặc `PRIVATE` đã thuộc dữ liệu khác, và bảo toàn nguyên trạng dữ liệu, mật khẩu, lịch sử khi chạy lặp lại nhiều lần (tạo 6 yêu cầu — gồm `ECOMM-REQ-001` có `v2` duyệt làm `NEEDS_REVIEW` mẫu — 12 test case, 4 lỗi và 13 execution ở `ECOMM`, cùng dự án `PRIVATE` chỉ có PM để kiểm thử cô lập quyền).

### 4.5. Thiết kế Bảo mật Xác thực (JWT) và Phân quyền (RBAC) *(Issue #43)*

Kiến trúc bảo mật áp dụng cơ chế **phòng vệ theo lớp** từ tầng HTTP đến tầng truy vấn cơ sở dữ liệu:

| Lớp bảo vệ | Thành phần cài đặt | Cơ chế chi tiết |
| --- | --- | --- |
| **Băm mật khẩu** | [auth.service.ts](../../project/backend/src/modules/auth/auth.service.ts) | Dùng `bcrypt` với **cost factor = 12**; chặn mật khẩu vượt quá **72 byte UTF-8** trước khi băm/so sánh để tránh hành vi cắt ngắn âm thầm của thuật toán bcrypt. |
| **Xác thực JWT** | [auth.module.ts](../../project/backend/src/modules/auth/auth.module.ts), [jwt-auth.guard.ts](../../project/backend/src/modules/auth/jwt-auth.guard.ts) | Bắt buộc biến môi trường `JWT_SECRET` dài `>= 32` ký tự khi khởi động; ký chuẩn `HS256`, thời hạn `8h`, khóa `issuer: 'reqquality'` và `audience: 'reqquality-web'`. Guard toàn cục (`APP_GUARD`) bảo vệ mọi endpoint trừ `@Public()`. |
| **Đọc danh tính tức thời** | `AuthService.identify()` | Token JWT chỉ chứa `{ sub: user.id }` (**không tin role trong token**). Mỗi request đều truy vấn lại bảng `users` kiểm tra `isActive === true`, giúp thu hồi truy cập ngay khi tài khoản bị vô hiệu hóa. |
| **Chống Brute-force** | [login-throttle.guard.ts](../../project/backend/src/modules/auth/login-throttle.guard.ts) | Giới hạn tốc độ gọi `/auth/login` và `/auth/register` tối đa **30 lượt / 60 giây theo IP**, trả `HTTP 429 Too Many Requests` khi vượt ngưỡng. |
| **Phân quyền RBAC theo dự án** | [access.service.ts](../../project/backend/src/common/access.service.ts), [roles.guard.ts](../../project/backend/src/common/guards/roles.guard.ts) | Vai trò (`PROJECT_MANAGER`, `DEVELOPER`, `TESTER`) gắn vào `ProjectMember` theo từng `projectId`. Mọi dịch vụ gọi `requireMember(projectId, userId, roles?)` để cô lập hoàn toàn giữa các dự án (`403 Forbidden` kể cả với JWT hợp lệ nếu không phải thành viên); `ensureEditable(projectId)` khóa ghi trên dự án `ARCHIVED` trừ 2 ngoại lệ đã chốt tại Issue `#3`. |
| **Kiểm soát đầu vào & đầu ra** | [main.ts](../../project/backend/src/main.ts), [api-exception.filter.ts](../../project/backend/src/common/api-exception.filter.ts), `exports.module.ts` | `ValidationPipe` bật `whitelist: true, forbidNonWhitelisted: true, transform: true`; `ApiExceptionFilter` chuẩn hóa JSON lỗi và không trả `passwordHash` (`publicUserSelect`); cấu hình CORS rõ nguồn (`credentials: false`); xuất CSV thoát ký tự kích hoạt công thức (`=`, `+`, `-`, `@`). |

---

## Chương 5: Kết quả Hiện thực và Đảm bảo Chất lượng

### 5.1. Tổng quan các phân hệ đã hiện thực
Toàn bộ các phân hệ chức năng cốt lõi của Đồ án 1 đã được xây dựng đầy đủ trên nhánh `develop` với giao diện tiếng Việt thống nhất (hỗ trợ Light/Dark mode và responsive `1440px / 1024px / 390px`):
1. **Quản lý Dự án, Thành viên & Phiên đăng nhập:** Đăng ký/đăng nhập JWT, tạo dự án, thêm/đổi/xóa thành viên theo 3 vai trò, chống ghi đè phiên đăng nhập cũ bằng cơ chế *session generation guard* (`session.tsx`).
2. **Quản lý Yêu cầu & Phiên bản:** Tạo/sửa FR/NFR/User Story, gỡ người phụ trách (`assignedToId: null`), lưu nháp không làm thay đổi baseline, gửi duyệt/phê duyệt baseline, lịch sử và so sánh 6 trường giữa các snapshot (`requirements.tsx`).
3. **Quản lý Kiểm thử & Truy vết:** Quản lý `TestPlan`/`TestCase` với bảo toàn membership lịch sử (`ARCHIVED`/`DEPRECATED`), liên kết nhiều–nhiều, rà soát từng liên kết sau khi baseline đổi, ghi nhận `TestExecution` kèm hộp thoại chia 2 cột trực quan (`testing.tsx`).
4. **Quản lý Lỗi (Defect Tracking) & Retest:** Tạo lỗi từ `FAILED` hoặc thủ công, phân công/xử lý/từ chối lỗi, cưỡng chế chọn mục tiêu xác minh sau lần `RESOLVED` gần nhất (`defects.service.ts`), retest đóng/mở lại lỗi trong transaction `Serializable`.
5. **Dashboard, Thông báo, Export & Tinh chỉnh UI/UX:** Thẻ chỉ số tiến độ kèm `baselineCoverageRate` (giữ `Chưa có dữ liệu` khi thiếu mẫu số), dải tóm tắt xác minh ma trận truy vết (`insights.tsx`), chip lọc nhanh 1 chạm (`QuickFilterBar`), thông báo `ToastProvider`, trung tâm thông báo lọc `Tất cả`/`Chưa đọc` kèm badge trên topbar (`notifications.module.ts`, `App.tsx`) và xuất báo cáo đa tài nguyên CSV/HTML kèm in PDF (`exports.module.ts`).

### 5.2. Cơ sở Đảm bảo Chất lượng (SQA), Mô hình ISO/IEC 25010:2011 và Vòng đời Defect *(Issue #43)*

#### 5.2.1. Phân tầng SQA – SQC – Testing và Ánh xạ ISO/IEC 25010:2011
Nhóm phân tách rõ ba lớp hoạt động chất lượng tại [SQA_ISO25010_QUALITY_MODEL.md](../sqa/SQA_ISO25010_QUALITY_MODEL.md): **SQA** (chuẩn hóa quy trình, quy tắc migration/review, cổng kiểm chứng CI), **SQC** (rà soát chéo tài liệu, kiểm tra điều kiện truy vết và hợp lệ baseline) và **Testing** (thực thi unit, API integration trên PostgreSQL thật, E2E trình duyệt và UAT).

Tám đặc tính của **ISO/IEC 25010:2011** được dùng làm khung định hướng kỹ thuật cho toàn hệ thống (Dashboard không tự quy đổi thành điểm hay chứng nhận ISO):

| Đặc tính ISO/IEC 25010:2011 | Đặc tính con trọng tâm | Ánh xạ thiết kế và kiểm chứng trên ReqQuality |
| --- | --- | --- |
| **Functional Suitability** | Completeness, Correctness | Đáp ứng đủ chuỗi nghiệp vụ đề cương (`Requirement → TestCase → Execution → Defect`); công thức truy vết/dashboard chuẩn xác, không sai lệch khi đổi baseline |
| **Reliability** | Availability, Fault Tolerance | Giao dịch `Serializable` chống race condition; `assertRevision` trả `409`; `ApiExceptionFilter` bắt lỗi toàn cục không làm crash server |
| **Security** | Confidentiality, Integrity, Accountability | `bcrypt` cost 12, JWT `HS256` 8h + `isActive`, `LoginThrottleGuard`, RBAC theo `ProjectMember`, 12 SQL CHECK/FK và lưu vết `actorId` trên mọi phiên bản/lịch sử lỗi |
| **Usability** | Learnability, User Error Protection | Giao diện tiếng Việt thống nhất, chip lọc nhanh `QuickFilterBar`, hộp thoại 2 cột, giữ dữ liệu form khi lỗi API, cảnh báo rời trang chưa lưu |
| **Maintainability** | Modularity, Testability | Kiến trúc Modular Monolith NestJS rõ tầng; bộ kiểm thử tự động Jest + Supertest + RTL với ngưỡng bắt buộc `>= 70%` |
| **Portability** | Installability, Adaptability | Đóng gói đa nền tảng với Docker Compose (`postgres:15-alpine`, `node:22-bookworm-slim`, `nginx:1.28-alpine`) và blueprint cloud Vercel/Render |
| **Compatibility & Performance Efficiency** | Interoperability, Time Behavior | REST API chuẩn OpenAPI/Swagger (`/api/docs`), index CSDL trên các khóa tra cứu truy vết/lỗi, kiểm thử responsive đa trình duyệt và viewport (`1440/1024/390px`) |

#### 5.2.2. Quy trình Kiểm thử và Vòng đời quản lý lỗi (8 trạng thái)
Theo [TEST_PROCESS_AND_DEFECT_LIFECYCLE.md](../sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md), một lượt `TestExecution` chỉ được ghi nhận khi `TestCase` ở trạng thái `READY`, có ít nhất một liên kết tới yêu cầu chưa `DEPRECATED`, toàn bộ liên kết đều ở trạng thái `VALID` khớp `approvedVersionId` hiện hành và `expectedRevision` chưa trôi. Kết quả `BLOCKED`/`SKIPPED` được thống kê riêng, không ghi đè hay xóa lịch sử trước đó.

Vòng đời xử lý lỗi gồm **8 trạng thái** (`NEW`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `RETEST`, `CLOSED`, `REOPENED`, `REJECTED`) phân tách rõ vai trò PM, Developer và Tester:

```mermaid
stateDiagram-v2
    [*] --> NEW: Tester tạo từ FAILED hoặc thủ công
    NEW --> ASSIGNED: PM phân công
    NEW --> REJECTED: PM từ chối có lý do
    ASSIGNED --> IN_PROGRESS: Developer được giao bắt đầu
    IN_PROGRESS --> RESOLVED: Developer ghi nhận đã sửa
    ASSIGNED --> ASSIGNED: PM phân công lại
    IN_PROGRESS --> ASSIGNED: PM phân công lại
    REOPENED --> ASSIGNED: PM phân công lại
    REOPENED --> IN_PROGRESS: Developer xử lý lại
    RESOLVED --> CLOSED: Tester xác nhận target & retest PASSED
    RESOLVED --> REOPENED: Tester retest FAILED (hủy target cũ)
    RESOLVED --> RETEST: Tester retest BLOCKED hoặc SKIPPED
    RETEST --> CLOSED: Tester retest PASSED
    RETEST --> REOPENED: Tester retest FAILED (hủy target cũ)
    RETEST --> RETEST: BLOCKED hoặc SKIPPED
    CLOSED --> [*]
    REJECTED --> [*]
```

- **Quy tắc bảo toàn nguồn và retest (Issue `#9`):** Lỗi nguồn `EXECUTION` giữ nguyên `testExecutionId` gốc và tập `DefectRequirementVersion` lúc phát hiện; lỗi nguồn `MANUAL` gắn tối thiểu 1 baseline đã duyệt và không làm tăng độ bao phủ kiểm thử. Sau mỗi lần `RESOLVED` (hoặc sau `FAILED → REOPENED → RESOLVED`), Tester bắt buộc chọn/xác nhận lại mục tiêu kiểm tra (`POST /defects/:id/verification`); mọi lượt `retest` dùng target cũ trước lần `RESOLVED` gần nhất đều bị chặn bằng `HTTP 409` và rollback an toàn.

### 5.3. Kết quả Triển khai Kiểm thử và Cổng CI *(Issue #43)*

Toàn bộ kết quả dưới đây là số liệu đo kiểm thực tế đã ghi nhận trong các biên bản SQA và CI từ `12/11/2026` đến `05/12/2026` (phân biệt rõ giữa môi trường local Windows và GitHub Actions Linux runner):

| Đợt kiểm chứng (PR / Ngày) | Phạm vi & Môi trường thực thi | Kết quả định lượng đạt được | Giới hạn / Trạng thái |
| --- | --- | --- | --- |
| **Nền tảng DB, JWT/RBAC & SQL Integrity** (Issue `#5`, PR `#20`, `12/11/2026`) | Windows local (`Node 24.22.1`, PostgreSQL `15.19`), DB riêng `_test` | Backend **116/116** (6 suite, **38 API PostgreSQL thật**, 0 skip); Lines **98,22%**, Branches **90,59%**; seed lặp 16 bảng khớp digest; **12/12 SQL constraints** chặn đúng 8 thao tác sai & rollback | Kiểm chứng kỹ thuật local PASS ([ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md)) |
| **Docker Runtime & Nginx E2E** (Issue `#6`, PR `#21`, `12/11/2026`) | GitHub Actions Ubuntu `24.04` (`run 43147316198`), Docker `28.0.4`, PostgreSQL `15.19`, Nginx `1.28.3` | Build 3 container; `migrate deploy` (2 migrations); seed lặp giữ nguyên 16 bảng; **3/3 Playwright E2E PASS** qua nginx (`26,9s`, 0 skip); restart 3 dịch vụ giữ nguyên dữ liệu; cleanup sạch volume | PASS trên Linux runner; Docker Desktop Windows chưa chạy local ([ISSUE_6_DOCKER_RUNTIME.md](../sqa/ISSUE_6_DOCKER_RUNTIME.md)) |
| **Bảo mật Dependency Production** (Issue `#7`, PR `#22` & `#36`, `16–17/11/2026`) | Windows local + lockfile Backend/Frontend | Xử lý **6 cảnh báo** backend production (`4 moderate, 2 high`: `multer`, `@nestjs/platform-express`, `body-parser`, `js-yaml`, `qs`) về **0 vulnerabilities** (`npm audit --omit=dev`) ở cả BE & FE; Backend **100/100** (Lines `98,10%`, Branches `90,34%`); khóa exact versions | PASS; 13 cảnh báo còn lại chỉ nằm ở `devDependencies` không đóng gói vào image runtime ([ISSUE_7_DEPENDENCY_AUDIT.md](../sqa/ISSUE_7_DEPENDENCY_AUDIT.md)) |
| **Kiểm chứng Retest sau `RESOLVED`** (Issue `#9`, PR `#38`, `22/11/2026`) | Windows local (`PostgreSQL 15.19`), tái hiện RED trước sửa → GREEN sau sửa | Backend **129/129** (8 suite, **51 PostgreSQL integration**, 0 skip; Lines **98,80%**, Statements **98,09%**, Functions **99,57%**, Branches **91,74%**); Frontend **141/141** (8 suite, 0 skip; Lines **94,86%**, Branches **88,71%**) | Đã merge PR `#38` vào `develop` và PASS CI live ([ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md)) |
| **Cổng CI PostgreSQL & Zero-Skip Coverage** (Issue `#16`, PR `#50`, `24/11/2026`) | `.github/workflows/ci.yml` (`postgres:15-alpine`, `REQUIRE_INTEGRATION_DB=true`) | **5/5 kịch bản âm tính** (`missing URL`, `non-_test DB`, `unreachable DB`, `strict Jest no-DB`, `unit-only gate`) fail đúng (`exit 1`); Backend **125/125** (Lines `98,45%`, Branches `90,84%`), Frontend **140/140** (Lines `94,86%`, Branches `88,71%`) | Đã merge PR `#50` và khóa cổng CI bắt buộc trên repo ([ISSUE_16_CI_POSTGRES_COVERAGE.md](../sqa/ISSUE_16_CI_POSTGRES_COVERAGE.md)) |
| **UI/UX Refinement & Hợp nhất Sprint 6** (PR `#51` & `#52`, `25–28/11/2026`) | Local `feat/ui-ux-refinement` + GitHub Actions Ubuntu (`46174683269`, `46174683326`, `46175413791`) | Frontend local **144/144** (8 suite, 0 skip; Lines **93,86%**, Statements **93,28%**, Functions **89,39%**, Branches **87,26%**); trực quan Desktop `1440px`, Dark Mode & Mobile `390px` (0 lỗi console); CI BE+FE (`46175413791`) & Docker E2E (`46174683326`) đều **success** | Đã hợp nhất trên `develop` (`118d18d`) ([2026-11-25-ui-ux-refinement.md](../prompts/2026-11-25-ui-ux-refinement.md)) |
| **Kiểm chứng Requirement–Test Case** (Issue `#17`, PR `#54`, `04–05/12/2026`) | Windows `PostgreSQL 15.19` + GitHub Actions CI (`47249005421`) & Docker E2E (`47249005545`) | Bổ sung 6 ca `Q17-01..Q17-06`; Backend **135/135** (9 suite, **57 PostgreSQL integration**, 0 skip; Lines **98,91%**, Branches **92,21%**); Frontend **145/145** (8 suite, 0 skip); `SHA256SUMS.json` cho 11 tệp bằng chứng | Đã review chéo, merge PR `#54` (`8d9c4fd`) và đóng `#17` ([ISSUE_17_REQ_TC_VERIFICATION.md](../sqa/ISSUE_17_REQ_TC_VERIFICATION.md)) |
| **Dashboard, Thông báo & Export** (Issue `#40`, PR `#55`, `05/12/2026`) | GitHub Actions CI (`47484881324`) & Docker E2E (`47484881457`) | Hiển thị `baselineCoverageRate`, xuất HTML/CSV 3 tài nguyên, lọc `unreadOnly` + badge topbar; Backend **138/138** (9 suite, 0 skip; Lines **98,92%**, Branches **92,25%**); Frontend **147/147** (8 suite, 0 skip; Lines **93,77%**, Branches **87,14%**) | Đã merge PR `#55` (`26556e9`) và đóng `#40` |

### 5.4. Tổng hợp Chỉ số Chất lượng và Đánh giá Ngưỡng Nghiệm thu *(Issue #43, cập nhật #40)*

Phạm vi đo coverage được giữ cố định trong `jest.config.cjs` (Backend: `src/**/*.ts` loại `main.ts`, `*.dto.ts`, `prisma/**`, `*.spec.ts`; Frontend: `src/**/*.{ts,tsx}` loại `*.d.ts`, `test/**`, `main.tsx`) và ngưỡng kiểm soát `>= 70%` ở cả 4 chỉ số:

| Tiêu chí / Chỉ số chất lượng | Mục tiêu đề ra (`SQA_ISO25010` / Đề cương) | Giá trị thực đo mới nhất đã ghi nhận | Đánh giá hiện trạng (`05/12/2026`) |
| --- | --- | --- | --- |
| **Backend Coverage (Lines / Branches / Functions / Statements)** | $\ge 70\%$ cả 4 chỉ số | **98,92% / 92,25% / 99,57% / 98,20%** (`138/138` test, `9/9` suite, PR `#55` trên `develop`) | **Vượt ngưỡng** (được cổng CI `verify-ci-results.cjs` kiểm tra mỗi PR/push) |
| **Frontend Coverage (Lines / Branches / Functions / Statements)** | $\ge 70\%$ cả 4 chỉ số | **93,77% / 87,14% / 89,35% / 93,21%** (`147/147` test, `8/8` suite, PR `#55` trên `develop`) | **Vượt ngưỡng** |
| **Chặn bỏ qua kiểm thử (Zero-Skip Gate)** | `0` suite/test bị skip ngầm trên CI | **0 skipped** trên cả Backend CI, Frontend CI và Playwright Docker E2E | **Đạt** |
| **Lỗ hổng bảo mật Production (`npm audit --omit=dev`)** | `0` cảnh báo `high/critical/moderate` ở runtime | **0 vulnerabilities** trên cả Backend và Frontend | **Đạt** |
| **Tính toàn vẹn CSDL & Seed lặp** | 12 SQL constraints hoạt động; seed không nhân bản dữ liệu | **12/12 constraints** verified; **16/16 bảng** khớp SHA-256 qua seed lặp & restart container | **Đạt** |
| **Kiểm thử luồng Docker E2E qua Nginx** | Chạy thông suốt 3 vai trò qua reverse proxy | **3/3 kịch bản E2E PASS** (workflow `47484881457` ngày `05/12/2026`) | **Đạt trên CI runner** |
| **Biên bản AC `#17`, `#40` & Tích hợp toàn luồng `#41`** | Chốt `#17`, `#40` và tổng hợp SQA toàn luồng `#41` | Đã hoàn thành và đóng `#17` (PR `#54`) & `#40` (PR `#55`); **chờ Đức Huy chốt `#41` cuối Sprint 6** | **`#17`, `#40` Đạt; `#41` đang thực hiện (hạn `06/12`)** |
| **Triển khai Cloud (`Vercel/Render/Supabase`) & UAT cuối kỳ** | Hệ thống chạy online + tối đa `2` lỗi Minor, `0` Blocker/Critical | Chưa triển khai môi trường cloud & UAT chính thức | **Kế hoạch Sprint 7 (`07/12–20/12`) & Sprint 8 (`21/12–26/12`)** |

*(Ghi chú: Số liệu thực đo của Dashboard trên dữ liệu mẫu/UAT sẽ được bổ sung sau khi hoàn tất Issue `#41` và đợt UAT Sprint 7; không nội suy hoặc gán chỉ số chưa đo).*

---

## Chương 6: Kết luận và Hướng phát triển

### 6.1. Đánh giá kết quả đạt được
Tính đến ngày `05/12/2026` (cuối Sprint 6), hệ thống **ReqQuality** đã hoàn thành toàn bộ luồng nghiệp vụ cốt lõi theo đề cương Đồ án 1: quản lý dự án/RBAC, phiên bản yêu cầu & phê duyệt baseline, liên kết nhiều–nhiều kèm phát hiện suspect link, lưu snapshot execution bất biến, vòng đời lỗi có kiểm soát thứ tự retest, ma trận truy vết hai chiều, dashboard chỉ số trung thực (gồm `baselineCoverageRate`), trung tâm thông báo (`unreadOnly`/`unreadCount`) và xuất đa tài nguyên CSV/HTML. Thiết kế CSDL (15 bảng, 12 ràng buộc SQL bổ sung), kiến trúc bảo mật JWT/RBAC, kiểm chứng `#17`, `#40` và quy trình SQA đã được hoàn thiện đồng bộ cùng bản thảo báo cáo (`#42` & `#43`); bộ kiểm thử tích hợp PostgreSQL thật (`138/138`), Frontend (`147/147`), Docker runtime và cổng CI zero-skip đều đạt coverage `87%–99%` (vượt mục tiêu `>= 70%`).

### 6.2. Hạn chế hiện tại và kế hoạch hoàn tất Sprint 6–8
1. Cần hoàn tất kiểm thử tích hợp toàn luồng & bảng tổng hợp SQA (`#41` — Đức Huy) và nộp báo cáo tiến độ Đợt 6 (`#44`) trước `23:59` ngày `06/12/2026`.
2. Môi trường triển khai trực tuyến trên Vercel, Render và Supabase sẽ được thiết lập và kiểm chứng trong Sprint 7 (trước `08/12/2026` theo Issue `#45`), kèm UAT và kịch bản Docker/local dự phòng (`#46`).
3. Một số giới hạn cố ý giữ theo phạm vi Đồ án 1 (như PM có thể tự duyệt baseline trong nhóm nhỏ, chưa hỗ trợ gửi email mời thành viên) được tài liệu hóa rõ ràng tại [BUSINESS_DECISIONS_ISSUE_3.md](../srs/BUSINESS_DECISIONS_ISSUE_3.md).

### 6.3. Hướng phát triển lên Đồ án 2 (`DevQualityOps`)
Dựa trên nền tảng Domain Model và Ma trận truy vết của Đồ án 1, sản phẩm có thể mở rộng thành nền tảng **DevQualityOps** trong Đồ án 2:
- Tích hợp GitHub/GitLab để mở rộng chuỗi truy vết thành `Requirement → Commit / Pull Request → Test → Bug`.
- Tích hợp CI/CD, phân tích mã tĩnh (Static Analysis), thu thập code coverage tự động, cơ chế Quality Gate và quản lý phát hành (Release Management).
- Bổ sung Audit Log toàn hệ thống, Notification Service thời gian thực và khả năng tách dịch vụ theo hướng microservices khi mở rộng quy mô.
