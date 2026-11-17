# ReqQuality — Mô hình miền nghiệp vụ

> Mã tài liệu: `DOC-ARCH-01` · Phiên bản: `2.0` · Rà soát ngày **10/10/2026** (Asia/Saigon).
> Sprint 2: **28/09–11/10/2026**. Quốc Hướng (Trưởng nhóm) chủ trì domain/yêu cầu; Đức Huy rà soát dữ liệu, kiểm thử và lỗi.
> **Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận**. Đây là đầu ra phân tích; việc đối chiếu mã nguồn không xác nhận hệ thống đã chạy đạt hoặc nhóm đã nghiệm thu.

## 1. Phạm vi và nguồn đối chiếu

Mô hình phục vụ ứng dụng web nội bộ quản lý yêu cầu và chất lượng dự án phần mềm cho Project Manager, Developer và Tester. Phạm vi theo [Noi Dung.md](../../Noi%20Dung.md): project/thành viên, backlog/User Story/FR/NFR, phiên bản yêu cầu, Test Plan, Test Case, Test Execution, Defect, truy vết, dashboard, thông báo và export. AI/RAG, commit/PR, GitHub/GitLab, CI/CD và code coverage không thuộc sản phẩm Đồ án 1.

Tài liệu này thay nội dung v1 đang hoạt động bằng phân tích phù hợp [IMPLEMENTATION_MODEL.md](IMPLEMENTATION_MODEL.md), [IMPLEMENTATION_AMENDMENT.md](../srs/IMPLEMENTATION_AMENDMENT.md), [IMPLEMENTED_API.md](IMPLEMENTED_API.md) và [schema.prisma](../../project/backend/prisma/schema.prisma). Bản gốc được giữ tại [kho lưu trước rà soát](../archive/sprint2-pre-review-20261010/architecture/DOMAIN_MODEL.md). Nội dung mới không chuyển các đầu ra này thành kết quả Sprint 1.

## 2. Các nhóm nghiệp vụ

```mermaid
flowchart LR
    P["Dự án và quyền<br/>Project / ProjectMember / User"]
    R["Yêu cầu<br/>Requirement / RequirementVersion"]
    T["Kiểm thử<br/>TestPlan / TestCase / TestExecution"]
    D["Lỗi<br/>Defect / DefectStatusHistory"]
    X["Truy vết và thống kê<br/>Link, phiên bản và bằng chứng"]
    N["Thông báo / xuất báo cáo"]
    P --> R
    P --> T
    P --> D
    R -->|"Baseline làm căn cứ"| T
    T -->|"FAILED có thể phát sinh lỗi"| D
    R --> X
    T --> X
    D --> X
    X --> N
```

Các nhóm này phân chia trách nhiệm phân tích trong một backend NestJS, không đặt ra microservices. `Requirement` là định danh ổn định của hiện vật; `RequirementVersion` là snapshot nội dung. `RequirementTestCase` diễn đạt việc một test được thiết kế để kiểm tra một requirement. Kết quả thực tế thuộc `TestExecution`, còn nguồn và quá trình sửa lỗi thuộc `Defect`.

## 3. Mô hình miền lõi

```mermaid
classDiagram
    direction TB
    class User {
        +String id
        +String email
        +String fullName
        +Boolean isActive
    }
    class Project {
        +String id
        +String key
        +ProjectStatus status
        +Int revision
    }
    class ProjectMember {
        +String projectId
        +String userId
        +ProjectRole role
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
        +String description
        +String acceptanceCriteria
        +ReviewStatus reviewStatus
        +String changeReason
    }
    class RequirementTestCase {
        +String id
        +String reviewedVersionId
        +LinkStatus status
        +String reviewedById
        +DateTime reviewedAt
        +String reviewReason
    }
    class TestPlan {
        +String id
        +String planCode
        +TestPlanStatus status
        +Int revision
    }
    class TestPlanCase {
        +String testPlanId
        +String testCaseId
    }
    class TestCase {
        +String id
        +String testCode
        +TestCaseStatus status
        +Int revision
        +Json testSteps
        +String expectedResult
    }
    class TestExecution {
        +String id
        +Int testCaseRevision
        +Json testCaseSnapshot
        +ExecutionStatus status
        +String actualResult
        +DateTime executedAt
    }
    class ExecutionRequirementVersion {
        +String testExecutionId
        +String requirementVersionId
    }
    class Defect {
        +String id
        +String defectCode
        +DefectSource source
        +DefectStatus status
        +Int revision
        +String verificationTestCaseId
        +Int verificationTestCaseRevision
        +Json verificationVersionIds
    }
    class DefectRequirementVersion {
        +String defectId
        +String requirementVersionId
    }
    class DefectStatusHistory {
        +DefectStatus fromStatus
        +DefectStatus toStatus
        +String actorId
        +String testExecutionId
        +DateTime createdAt
    }
    class Notification {
        +String userId
        +String entityType
        +String entityId
        +DateTime readAt
    }
    User "1" -- "0..*" ProjectMember : participates
    Project "1" -- "1..*" ProjectMember : authorizes
    Project "1" -- "0..*" Requirement : contains
    Project "1" -- "0..*" TestCase : contains
    Project "1" -- "0..*" TestPlan : contains
    Project "1" -- "0..*" Defect : contains
    Requirement "1" -- "1..*" RequirementVersion : owns_snapshots
    Requirement "0..*" --> "0..1" RequirementVersion : working_head
    Requirement "0..*" --> "0..1" RequirementVersion : approved_baseline
    Requirement "1" -- "0..*" RequirementTestCase : covered_by
    TestCase "1" -- "0..*" RequirementTestCase : verifies
    RequirementVersion "1" -- "0..*" RequirementTestCase : reviewed_against
    TestPlan "1" -- "0..*" TestPlanCase : includes
    TestCase "1" -- "0..*" TestPlanCase : scheduled_in
    TestCase "1" -- "0..*" TestExecution : records
    TestPlan "0..1" -- "0..*" TestExecution : groups
    TestExecution "1" -- "1..*" ExecutionRequirementVersion : preserves
    RequirementVersion "1" -- "0..*" ExecutionRequirementVersion : tested_version
    TestExecution "0..1" -- "0..*" Defect : discovery_origin
    Defect "1" -- "1..*" DefectRequirementVersion : affected_versions
    RequirementVersion "1" -- "0..*" DefectRequirementVersion : source_version
    TestCase "0..1" -- "0..*" Defect : verification_target
    Defect "1" -- "1..*" DefectStatusHistory : history
    TestExecution "0..1" -- "0..*" DefectStatusHistory : retest_evidence
    User "1" -- "0..*" Notification : receives
    Project "1" -- "0..*" Notification : scopes
```

Sơ đồ biểu diễn các số lượng tối thiểu do nghiệp vụ tạo lập bảo đảm: project có PM, requirement có snapshot đầu tiên, execution có ít nhất một version, defect có tập version nguồn và lịch sử NEW. Schema cho phép tập con rỗng ở mức khóa ngoại; [DATABASE_ERD.md](DATABASE_ERD.md) phân biệt rõ giới hạn CSDL với kiểm tra ở dịch vụ. Các thuộc tính nullable được trình bày rút gọn trong sơ đồ, không thay từ điển dữ liệu.

## 4. Định nghĩa và quy tắc nghiệp vụ

| Khái niệm | Ý nghĩa và quy tắc hiện hành |
| --- | --- |
| Project / ProjectMember | Một user có tối đa một membership trong một project; role thuộc membership. JWT xác định user, backend đọc membership để quyết định quyền. Owner và role PM là hai quan hệ cần cùng được quản lý ở dịch vụ. |
| Requirement | ID và mã giữ nguyên qua các lần sửa. Nội dung trên bản ghi phục vụ working head; `approvedVersionId` là baseline có hiệu lực cho kiểm thử. Backlog là danh sách requirement; User Story là `type=USER_STORY`, không cần bảng Backlog/UserStory riêng. Use Case là hiện vật phân tích, chưa có bảng riêng trong schema. |
| RequirementVersion | Tạo requirement sinh `v1`; mỗi lần lưu thay đổi sinh snapshot DRAFT mới `v2`, `v3`… trong transaction, kể cả khi đang sửa nháp. Snapshot giữ title, description, AC, type, priority, story points, lý do và người sửa. Nội dung không ghi đè; submit/approve cập nhật metadata review của snapshot. |
| Baseline | Lưu nháp không đổi baseline và không đánh suspect. Submit chỉ đưa working head sang UNDER_REVIEW. PM approve đúng revision của head đã submit mới thay `approvedVersionId`, ghi approver/thời điểm và đánh NEEDS_REVIEW các link đang trỏ version khác. Requirement có thể đồng thời có baseline cũ và head DRAFT/UNDER_REVIEW mới. |
| RequirementTestCase | Quan hệ requirement–test nhiều–nhiều, duy nhất cặp `(requirementId,testCaseId)`. Tạo link cần approved baseline; link lưu version đã rà soát và người/thời điểm. Không chứa defect ID. Tester review đúng baseline để đổi VALID; không tạo execution hoặc PASS. |
| TestPlan / TestPlanCase | Kế hoạch chứa nhiều test; một test nằm trong nhiều kế hoạch. Test có thể chạy không kèm kế hoạch. Nếu chọn plan thì plan cùng project, chưa ARCHIVED và có test đó. |
| TestCase | Lưu kịch bản, dữ liệu, expected result, author và revision. Chỉ READY được chạy. `needsReview` là tín hiệu suy ra từ link, không phải cột độc lập của TestCase. Sửa test tăng revision làm bằng chứng cũ mất hiệu lực hiện hành. |
| TestExecution | Mỗi lượt tạo mới, không có API sửa/xóa. Lưu result/actual result, người/thời điểm, môi trường/build, revision cùng snapshot test và **toàn bộ tập version requirement** được test. READY, có link đang hoạt động, tất cả link VALID và khớp baseline là điều kiện chạy. |
| Defect nguồn EXECUTION | Nguồn là một execution FAILED trong project; lấy tập version từ execution đó. Một FAILED có thể sinh nhiều defect. Tạo defect không tự tạo hay nhân bản coverage link. |
| Defect nguồn MANUAL | Không có execution nguồn; Tester chọn ít nhất một baseline hiện hành của requirement chưa lưu trữ trong project. Lỗi thủ công vẫn truy vết được nhưng không chứng minh đã thiết kế/chạy test. |
| Defect retest | Tester chọn READY test phủ tất cả requirement nguồn bằng link hợp lệ trên baseline hiện hành; pin test revision và tập baseline làm verification target. Target có thể là test khác test phát hiện. Nguồn lỗi và các version lúc phát hiện giữ nguyên. |
| DefectStatusHistory | Ghi từ/đến trạng thái, actor, note, thời điểm; khi retest lưu ID execution mới. History cũng có sự kiện cùng trạng thái khi xác nhận verification target, không chỉ các lần chuyển trạng thái. |
| Notification | Thông báo trong ứng dụng gửi đến membership thích hợp, lưu readAt và đường dẫn theo entityType/entityId. Không phải gửi email hoặc audit log đầy đủ. |

Tất cả ID tham chiếu phải thuộc cùng project; current/approved/reviewed version phải thuộc đúng requirement. Các khóa ngoại đơn lẻ không tự bảo đảm những điều này. Các lệnh sửa requirement/test plan/test case/defect có `expectedRevision` để chặn ghi đè thay đổi đồng thời (HTTP 409); lệnh execution còn so sánh tập version mở form với tập hiện hành. Nghiệp vụ lưu trữ dùng DEPRECATED/ARCHIVED, không thêm `isDeleted` hoặc `BROKEN` chưa có trong schema. Gỡ link chỉ bỏ liên kết hiện tại, không sửa snapshot lịch sử.

**Đối chiếu bổ sung ngày 14/10:** [Migration integrity 002](../../project/backend/prisma/migrations/202609220002_integrity/migration.sql) đã có FK ghép bảo vệ project cho coverage/execution/nguồn defect và ownership của head/baseline/reviewed version, cùng CHECK nguồn defect. Phạm vi cụ thể ở [ERD, mục ràng buộc SQL](DATABASE_ERD.md#ràng-buộc-sql-bổ-sung-ngoài-quan-hệ-prisma); các tham chiếu còn lại vẫn cần kiểm tra ở dịch vụ.

## 5. Trạng thái và quyền

| Enum | Giá trị trong schema |
| --- | --- |
| ProjectRole | PROJECT_MANAGER, DEVELOPER, TESTER |
| ProjectStatus / TestPlanStatus | PLANNING, ACTIVE, COMPLETED, ARCHIVED |
| RequirementType | FUNCTIONAL, NON_FUNCTIONAL, USER_STORY |
| RequirementPriority / TestPriority / DefectPriority | HIGH, MEDIUM, LOW |
| RequirementStatus | DRAFT, UNDER_REVIEW, APPROVED, IN_DEVELOPMENT, VERIFIED, DEPRECATED |
| ReviewStatus | DRAFT, UNDER_REVIEW, APPROVED |
| TestCaseStatus | DRAFT, READY, DEPRECATED |
| ExecutionStatus | PASSED, FAILED, BLOCKED, SKIPPED |
| LinkStatus | VALID, NEEDS_REVIEW |
| DefectSource | MANUAL, EXECUTION |
| DefectSeverity | BLOCKER, CRITICAL, MAJOR, MINOR, TRIVIAL |
| DefectStatus | NEW, ASSIGNED, IN_PROGRESS, RESOLVED, RETEST, CLOSED, REOPENED, REJECTED |

`IN_DEVELOPMENT` và `VERIFIED` tồn tại trong RequirementStatus nhưng dịch vụ yêu cầu hiện tại chỉ chuyển DRAFT → UNDER_REVIEW → APPROVED hoặc DEPRECATED, cùng tạo nháp mới. `VERIFIED` trên ma trận là trạng thái **tính từ bằng chứng**, không đồng nghĩa backend đã cập nhật Requirement.status. `NOT_RUN` là kết quả suy ra trên ma trận, không phải ExecutionStatus được lưu.

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> ASSIGNED: PM phân công
    NEW --> REJECTED: PM từ chối có lý do
    ASSIGNED --> IN_PROGRESS: Developer được giao bắt đầu
    IN_PROGRESS --> RESOLVED: Developer được giao ghi cách sửa
    REOPENED --> IN_PROGRESS: Developer được giao xử lý lại
    RESOLVED --> CLOSED: Tester retest mới PASSED
    RESOLVED --> REOPENED: Tester retest mới FAILED
    RESOLVED --> RETEST: Retest BLOCKED hoặc SKIPPED
    RETEST --> CLOSED: Retest mới PASSED
    RETEST --> REOPENED: Retest mới FAILED
    RETEST --> RETEST: BLOCKED hoặc SKIPPED
    ASSIGNED --> ASSIGNED: PM giao lại
    IN_PROGRESS --> ASSIGNED: PM giao lại
    REOPENED --> ASSIGNED: PM giao lại
```

| Hành động | PM | Developer | Tester |
| --- | --- | --- | --- |
| Đọc project có membership | Có | Có | Có |
| Quản lý project/thành viên, approve/archive requirement, assign/reject defect | Có | Không | Không |
| Tạo requirement, submit | Có | Có | Không |
| Sửa requirement | Có thể tạo nháp mới từ baseline | Chỉ khi head là DRAFT | Không |
| Test Plan/Case, link/review, execution, tạo defect | Không | Không | Có |
| Start/resolve defect | Không | Chỉ defect được giao | Không |
| Verification target/retest để đóng hoặc mở lại | Không | Không | Có |

Các lệnh sửa requirement, kiểm thử, lỗi và thành viên bị chặn nếu project ARCHIVED. Riêng `ProjectsService.update` hiện kiểm tra PM nhưng không gọi `ensureEditable`, nên PM có thể sửa metadata hoặc đổi status để mở lại project đã ARCHIVED. `NotificationsService.read` cũng chỉ kiểm tra membership, nên thành viên vẫn đánh dấu thông báo của mình đã đọc khi project ARCHIVED. Cần hai thành viên xác nhận chính sách quản trị/đọc thông báo; không khẳng định mọi write đều bị chặn. Developer resolve không tự đóng defect. Retest tạo execution mới cùng history và chuyển trạng thái trong transaction; không nhận execution PASSED có sẵn làm bằng chứng đóng lỗi.

## 6. Ví dụ xuyên suốt và hiệu lực lịch sử

**Dữ liệu dưới đây chỉ minh họa mô hình, không phải kết quả test thực tế.** Dùng project `RQ` cho chính các chức năng ReqQuality, thống nhất với [ma trận và luồng kiểm thử](TRACEABILITY_MATRIX_AND_TEST_FLOW.md).

| Hiện vật | Trạng thái minh họa tại thời điểm T0 |
| --- | --- |
| RQ-REQ-001: Ghi kết quả đúng baseline | Baseline v2, head v3 DRAFT; link TC-001 đã review v2. Nháp v3 chưa làm mất hiệu lực bằng chứng v2. |
| RQ-REQ-002: Truy vết nhiều yêu cầu trên một test | Baseline/head v1; TC-001 và TC-002 cùng phủ requirement này. |
| RQ-TC-001 revision 1 | Execution E101 PASSED giữ tập `{REQ-001 v2, REQ-002 v1}` và snapshot test. |
| RQ-TC-002 revision 1 | Execution E102 FAILED giữ `{REQ-002 v1}`; sinh RQ-BUG-001 ASSIGNED, severity MAJOR. |
| RQ-REQ-003: Xuất ma trận CSV | Baseline v2; TC-003 còn link review v1 NEEDS_REVIEW; E103 PASSED của v1 chỉ còn giá trị lịch sử. |
| RQ-REQ-004: Thông báo baseline đổi | Head v1 DRAFT, chưa baseline, chưa test; ORPHAN. |

Nếu PM duyệt REQ-001 v3, chỉ các link của REQ-001 trỏ version khác bị đánh NEEDS_REVIEW. TC-001 lúc này không có kết quả hiện hành vì tập baseline đã đổi; PASS E101 vẫn giữ nguyên trong lịch sử. Review link sang v3 khẳng định kịch bản phù hợp, nhưng chưa sinh PASS cho `{REQ-001 v3, REQ-002 v1}`. Tester cần execution mới.

## 7. Điểm cần hai thành viên xác nhận

1. Quốc Hướng xác nhận ranh giới head/baseline, cách biểu diễn User Story/Use Case và quyền sửa/duyệt; Đức Huy xác nhận tập version của execution, nguồn defect và ma trận chỉ số.
2. Quy tắc an toàn mong muốn là Tester xác nhận verification target sau lần RESOLVED gần nhất. Hợp đồng API mô tả quy tắc này, nhưng mã hiện tại chưa kiểm tra thời điểm chọn target so với lần resolve: target chọn trước có thể được dùng nếu revision/tập baseline vẫn khớp. Đây là chênh lệch cần chốt khi thiết kế chi tiết Sprint 3 và hoàn thiện luồng lỗi Sprint 5; chưa sửa code hoặc coi đã nghiệm thu.
3. Cần chốt có dùng các trạng thái RequirementStatus IN_DEVELOPMENT/VERIFIED ở các sprint triển khai hay chỉ tiếp tục suy ra tiến độ từ ma trận. Không mô tả chúng là workflow đã chạy trong Sprint 2.
4. Cần chốt chính sách PM sửa metadata/mở lại project ARCHIVED và phạm vi áp dụng kiểm tra revision cho quản trị project; không suy ra từ guard của các hiện vật rằng cập nhật project đã dùng cùng kiểm tra.
