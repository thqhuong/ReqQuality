# BÁO CÁO ĐỒ ÁN 1 (BẢN THẢO — ISSUE #42)

**Đề tài (STT 119):** Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (**ReqQuality**)

| Thông tin kiểm soát tài liệu | Chi tiết |
| --- | --- |
| **Document ID** | `DOC-REPORT-DA1-DRAFT` |
| **Phiên bản** | `1.0` (Bản thảo trước mốc `01/12/2026` — phần phụ trách Quốc Hướng `#42`) |
| **Môn học** | Đồ án 1 (`SE121`) — Khoa Kỹ thuật Phần mềm, ĐH Công nghệ Thông tin (UIT – VNUHCM) |
| **Nhóm thực hiện** | **Nhóm 05**: Trần Hữu Quốc Hướng (`24520644` — Trưởng nhóm) & Nguyễn Lê Đức Huy (`24520680` — Đồng phát triển) |
| **Giảng viên hướng dẫn** | ThS. Võ Tuấn Kiệt (`kietvt@uit.edu.vn`) |
| **Thời gian thực hiện** | `07/09/2026 – 26/12/2026` (8 Sprint) |
| **Tình trạng ghép phần** | Đã hoàn thiện Chương 1–4, 5.1, 6; chờ ghép chi tiết CSDL vật lý & kết quả SQA tổng hợp từ Issue `#43` (Nguyễn Lê Đức Huy) và số liệu demo cloud Sprint 7 |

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
Dựa trên khảo sát đối chiếu chuẩn IEEE 830-1998 và **ISO/IEC/IEEE 29148:2018** (`docs/srs/RE_RESEARCH_AND_SPECIFICATION.md`), hệ thống áp dụng nguyên tắc đặc tả yêu cầu **nguyên tử** (mỗi yêu cầu có mã định danh ổn định trong dự án, tách biệt mô tả và tiêu chí chấp nhận `acceptanceCriteria`). Để kiểm soát thay đổi mà không gián đoạn hoạt động kiểm thử hiện tại, mô hình tách bạch **Working Head** (`currentVersionId`) và **Approved Baseline** (`approvedVersionId`): mọi chỉnh sửa nháp tạo snapshot `v1, v2, v3...` mới mà không làm mất hiệu lực của baseline đang được kiểm thử cho đến khi PM phê duyệt chính thức.

### 2.2. Truy vết hai chiều (Bidirectional Traceability) và Đánh giá Tác động
- **Truy vết xuôi (`Requirement → Test Case → Execution → Defect`):** Cho phép kiểm tra mức độ bao phủ yêu cầu và trạng thái kiểm chứng hiện hành.
- **Truy vết ngược (`Defect → Execution/RequirementVersion → Requirement`):** Giúp lập trình viên xác định đúng phiên bản yêu cầu và bước kiểm thử đã phát hiện lỗi.
- **Cơ chế Impact Analysis:** Khi PM duyệt một baseline mới (`approvedVersionId` thay đổi), hệ thống đánh dấu các liên kết `RequirementTestCase` đang trỏ phiên bản cũ sang trạng thái `NEEDS_REVIEW`, đồng thời gửi thông báo cho Tester mà không xóa bằng chứng lịch sử.

### 2.3. Khung tiêu chí chất lượng ISO/IEC 25010:2011 trong phạm vi SQA
Nhóm nghiên cứu 8 đặc tính của **ISO/IEC 25010:2011** (Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, Maintainability, Portability) để làm khung định hướng thiết kế bảo mật, khả năng sử dụng và kiểm thử tự động (`docs/sqa/SQA_ISO25010_QUALITY_MODEL.md`). Dashboard của hệ thống tuân thủ nguyên tắc **chỉ hiển thị các chỉ số kiểm thử và tiến độ thực đo** (Coverage liên kết, Coverage baseline, Pass rate, Số lỗi mở, Defect density), không tự suy diễn thành "điểm ISO" hay chứng nhận ISO.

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
3. **Vòng đời tiến độ yêu cầu (`US-05..US-09`):** Duy trì 3 lớp trạng thái tách bạch (`ACTIVE/DEPRECATED`, `DRAFT/UNDER_REVIEW/APPROVED` và trạng thái suy dẫn ma trận `ORPHAN/NEEDS_REVIEW/IN_PROGRESS/AT_RISK/VERIFIED`), không cho phép gán tay `VERIFIED`.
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

### 4.4. Thiết kế Cơ sở dữ liệu vật lý, ERD và Ràng buộc toàn vẹn *(Phần ghép Issue #43 — Đức Huy)*
> *Ghi chú ghép tài liệu (trước `01/12/2026`):* Khi ghép bản hoàn chỉnh với Issue `#43` của Nguyễn Lê Đức Huy, mục này sẽ đưa trực tiếp sơ đồ ERD 15 bảng, từ điển dữ liệu và phân tích 12 ràng buộc SQL CHECK/FK từ [DATABASE_ERD.md](../architecture/DATABASE_ERD.md) và `202609220002_integrity/migration.sql`.

---

## Chương 5: Kết quả Hiện thực và Đảm bảo Chất lượng

### 5.1. Tổng quan các phân hệ đã hiện thực
Toàn bộ các phân hệ chức năng cốt lõi của Đồ án 1 đã được xây dựng đầy đủ trên nhánh `develop` với giao diện tiếng Việt thống nhất (hỗ trợ Light/Dark mode và responsive `1440px / 1024px / 390px`):
1. **Quản lý Dự án, Thành viên & Phiên đăng nhập:** Đăng ký/đăng nhập JWT, tạo dự án, thêm/đổi/xóa thành viên theo 3 vai trò, chống ghi đè phiên đăng nhập cũ bằng cơ chế *session generation guard* (`session.tsx`).
2. **Quản lý Yêu cầu & Phiên bản:** Tạo/sửa FR/NFR/User Story, gỡ người phụ trách (`assignedToId: null`), lưu nháp không làm thay đổi baseline, gửi duyệt/phê duyệt baseline, lịch sử và so sánh 6 trường giữa các snapshot (`requirements.tsx`).
3. **Quản lý Kiểm thử & Truy vết:** Quản lý `TestPlan`/`TestCase` với bảo toàn membership lịch sử (`ARCHIVED`/`DEPRECATED`), liên kết nhiều–nhiều, rà soát từng liên kết sau khi baseline đổi, ghi nhận `TestExecution` kèm hộp thoại chia 2 cột trực quan (`testing.tsx`).
4. **Quản lý Lỗi (Defect Tracking) & Retest:** Tạo lỗi từ `FAILED` hoặc thủ công, phân công/xử lý/từ chối lỗi, cưỡng chế chọn mục tiêu xác minh sau lần `RESOLVED` gần nhất (`defects.service.ts`), retest đóng/mở lại lỗi trong transaction `Serializable`.
5. **Dashboard, Thông báo, Export & Tinh chỉnh UI/UX:** Thẻ chỉ số tiến độ, dải tóm tắt xác minh ma trận truy vết (`insights.tsx`), chip lọc nhanh 1 chạm (`QuickFilterBar`), thông báo `ToastProvider`, trung tâm thông báo và xuất CSV (chống CSV formula injection)/HTML in báo cáo (`export.tsx`).

### 5.2. Đảm bảo Chất lượng, Kiểm thử và Cổng CI *(Khung ghép Issue #43 — Đức Huy)*
> *Ghi chú ghép tài liệu (trước `01/12/2026`):* Mục 5.2–5.4 sẽ được Nguyễn Lê Đức Huy bổ sung chi tiết phần quy trình SQA, kiểm thử bảo mật dependency, Docker runtime và bảng tổng hợp chỉ số chất lượng từ Issue `#41` & `#43`. Dưới đây là các số liệu kiểm chứng thực tế đã ghi nhận đến ngày `29/11/2026`:

| Hạng mục kiểm chứng | Kết quả ghi nhận | Nguồn bằng chứng |
| --- | --- | --- |
| **Cổng CI PostgreSQL & Coverage (PR #50)** | 5/5 kịch bản âm tính fail đúng (`exit 1`); Backend `125/125` (lines `98,45%`, branches `90,84%`), Frontend `140/140` (lines `94,86%`, branches `88,71%`), 0 skip | [ISSUE_16_CI_POSTGRES_COVERAGE.md](../sqa/ISSUE_16_CI_POSTGRES_COVERAGE.md) |
| **Nền tảng DB, JWT/RBAC & Integrity (PR #20)** | `116/116` backend test (38 API PostgreSQL thật), idempotence seed 16 bảng, 12 SQL CHECK/FK | [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md) |
| **Bảo mật Dependency Production (PR #22, #36)** | Backend & Frontend `npm audit --omit=dev`: **0 vulnerabilities**; khóa exact versions | [ISSUE_7_DEPENDENCY_AUDIT.md](../sqa/ISSUE_7_DEPENDENCY_AUDIT.md) |
| **Docker Runtime & Nginx E2E (PR #21, #38, #51)** | Build/migrate/seed lặp/restart giữ nguyên dữ liệu, deep link nginx & 3/3 Playwright E2E PASS trên Ubuntu runner | [ISSUE_6_DOCKER_RUNTIME.md](../sqa/ISSUE_6_DOCKER_RUNTIME.md) |
| **Kiểm chứng Retest sau `RESOLVED` (PR #38)** | Tái hiện RED trước sửa (R01–R03) và đạt GREEN: Backend `129/129` (lines `98,80%`, branches `91,74%`), Frontend `141/141`; 3/3 live checks PASS trên `develop` | [ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md) |
| **Cải tiến UI/UX Frontend (PR #51)** | Frontend `144/144` test (`8/8` suites, lines `93,86%`, branches `87,26%`); 3/3 live checks (BE PostgreSQL CI, FE Coverage, Docker E2E) PASS | [2026-11-25-ui-ux-refinement.md](../prompts/2026-11-25-ui-ux-refinement.md) |

*(Ghi chú: Toàn bộ số liệu từ triển khai demo cloud Vercel/Render/Supabase và UAT sẽ được bổ sung sau khi hoàn thành Sprint 7).*

---

## Chương 6: Kết luận và Hướng phát triển

### 6.1. Đánh giá kết quả đạt được
Tính đến giữa Sprint 6 (`29/11/2026`), hệ thống **ReqQuality** đã hoàn thành toàn bộ luồng nghiệp vụ cốt lõi theo đề cương Đồ án 1: quản lý dự án/RBAC, phiên bản yêu cầu & phê duyệt baseline, liên kết nhiều–nhiều kèm phát hiện suspect link, lưu snapshot execution bất biến, vòng đời lỗi có kiểm soát thứ tự retest, ma trận truy vết hai chiều, dashboard chỉ số trung thực và xuất CSV/HTML. Quy trình phát triển được kiểm chứng chặt chẽ bằng bộ test tích hợp PostgreSQL thật, kiểm chứng Docker runtime và cổng CI zero-skip với coverage trên `90%` (vượt mục tiêu `>= 70%`).

### 6.2. Hạn chế hiện tại và kế hoạch hoàn tất Sprint 6–8
1. Cần hoàn tất ghép nội dung chi tiết CSDL/SQA (`#43`) và kiểm thử tích hợp tổng thể cho Dashboard/Notification/Export (`#40`, `#41`) trước khi kết thúc Sprint 6 (`06/12/2026`).
2. Môi trường triển khai trực tuyến trên Vercel, Render và Supabase sẽ được thiết lập và kiểm chứng UAT trong Sprint 7 (trước `08/12/2026`), kèm bộ script Docker/local dự phòng.
3. Một số giới hạn cố ý giữ theo phạm vi Đồ án 1 (như PM có thể tự duyệt baseline trong nhóm nhỏ, chưa hỗ trợ gửi email mời thành viên) được tài liệu hóa rõ ràng.

### 6.3. Hướng phát triển lên Đồ án 2 (`DevQualityOps`)
Dựa trên nền tảng Domain Model và Ma trận truy vết của Đồ án 1, sản phẩm có thể mở rộng thành nền tảng **DevQualityOps** trong Đồ án 2:
- Tích hợp GitHub/GitLab để mở rộng chuỗi truy vết thành `Requirement → Commit / Pull Request → Test → Bug`.
- Tích hợp CI/CD, phân tích mã tĩnh (Static Analysis), thu thập code coverage tự động, cơ chế Quality Gate và quản lý phát hành (Release Management).
- Bổ sung Audit Log toàn hệ thống, Notification Service thời gian thực và khả năng tách dịch vụ theo hướng microservices khi mở rộng quy mô.
