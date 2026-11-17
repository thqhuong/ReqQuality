# ReqQuality — ERD và từ điển dữ liệu hiện hành

> Mã tài liệu: `DOC-ARCH-02` · Phiên bản: `2.0` · Rà soát ngày **10/10/2026** (Asia/Saigon).
> Sprint 2: **28/09–11/10/2026**. Đức Huy chủ trì ERD; Quốc Hướng (Trưởng nhóm) đối chiếu domain/yêu cầu và review chéo.
> **Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận**. Phạm vi kiểm chứng là đọc schema/dịch vụ; chưa xác nhận migration đã được áp dụng hay dữ liệu runtime.

> **Bổ sung đối chiếu ngày 14/10/2026:** Mục ràng buộc SQL dưới đây bổ sung phần ngoài schema Prisma đã có trong migration 002. Lần đồng bộ này chỉ đọc source; bằng chứng chạy migration trên DB riêng ngày 11/10 nằm ở [biên bản công bố](../publication/VERIFICATION.md). Giữ ghi nhận rà soát tĩnh ngày 10/10 riêng với bằng chứng runtime có ngày.

## 1. Nguồn và quy ước

Nguồn cấu trúc là [schema.prisma](../../project/backend/prisma/schema.prisma) cùng [migration integrity 002](../../project/backend/prisma/migrations/202609220002_integrity/migration.sql); quy tắc nghiệp vụ đối chiếu [IMPLEMENTATION_MODEL.md](IMPLEMENTATION_MODEL.md), [IMPLEMENTED_API.md](IMPLEMENTED_API.md), [DOMAIN_MODEL.md](DOMAIN_MODEL.md) và [phụ lục SRS](../srs/IMPLEMENTATION_AMENDMENT.md). Bản v1 được lưu ở [kho trước rà soát](../archive/sprint2-pre-review-20261010/architecture/DATABASE_ERD.md). Sơ đồ dùng các quan hệ Prisma; phần SQL bổ sung được ghi riêng, không tự xác nhận trạng thái migration của mọi môi trường.

- Tên thực thể/thuộc tính trong sơ đồ và bảng dùng đúng tên Prisma. Bảng vật lý dùng `@@map`; cột đổi tên dùng `@map` trong schema, thường theo snake_case (ví dụ currentVersionId → current_version_id).
- `?` chỉ giá trị nullable; PK là khóa chính, FK là quan hệ khóa ngoại khai báo trong Prisma, UK là ràng buộc duy nhất. Mọi FK đều tham chiếu `id` của thực thể đích.
- `String @default(uuid())` là ID chuỗi có giá trị UUID do Prisma sinh; schema không dùng `@db.Uuid`, nên không khẳng định cột PostgreSQL là kiểu UUID. Tương tự, không tự thêm VARCHAR(255) hoặc TIMESTAMPTZ: schema chỉ dùng String/DateTime, ngoại trừ trường có `@db.Text` hay `@db.Date`.
- `0..*` ở phía con phản ánh CSDL không buộc phải có bản ghi con. Dịch vụ tạo requirement/execution/defect đặt thêm quy tắc tối thiểu nêu ở mục 4.

## 2. ERD đầy đủ theo 15 model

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
        string reviewedById "scalar without User FK"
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
        string testExecutionId FK "nullable origin"
        string reporterId FK
        string assigneeId FK "nullable"
        string verificationTestCaseId FK "nullable"
        int verificationTestCaseRevision "nullable"
        json verificationVersionIds "without FK"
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
        string testExecutionId FK "nullable retest evidence"
        string fromStatus "nullable"
        string toStatus
    }
    Notification {
        string id PK
        string projectId FK
        string userId FK
        string entityType
        string entityId "polymorphic scalar without FK"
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

Cặp current_head/approved_baseline có phía Requirement là nhiều theo schema vì hai FK chưa khai báo unique. Dịch vụ chỉ gắn version thuộc chính requirement đó. ERD không thêm quan hệ User–RequirementTestCase.reviewedById hoặc RequirementVersion–Defect.verificationVersionIds: các trường này đang là scalar/JSON, không có FK khai báo.

## 3. Từ điển dữ liệu và khóa

Tên thuộc tính liệt kê dưới đây bao phủ toàn bộ trường scalar của 15 model; quan hệ đã nằm trong ERD. `id` trên 12 bảng không phải bảng nối có `@id @default(uuid())`. Ba bảng nối `TestPlanCase`, `ExecutionRequirementVersion`, `DefectRequirementVersion` dùng PK ghép và không có id riêng.

| Model → bảng vật lý | Thuộc tính scalar, kiểu và ý nghĩa |
| --- | --- |
| User → users | `id:String`, `email:String`, `passwordHash:String`, `fullName:String`, `avatarUrl:String?`, `isActive:Boolean=true`, `createdAt:DateTime=now()`, `updatedAt:DateTime=@updatedAt`. Chỉ lưu hash mật khẩu. |
| Project → projects | `id:String`, `key:String`, `name:String`, `description:String? @db.Text`, `status:ProjectStatus=ACTIVE`, `startDate:DateTime? @db.Date`, `targetDate:DateTime? @db.Date`, `ownerId:String`, `revision:Int=1`, `createdAt:DateTime=now()`, `updatedAt:DateTime=@updatedAt`. |
| ProjectMember → project_members | `id:String`, `projectId:String`, `userId:String`, `role:ProjectRole`, `joinedAt:DateTime=now()`. Role có phạm vi project. |
| Requirement → requirements | `id:String`, `reqCode:String`, `projectId:String`, `title:String`, `description:String @db.Text`, `acceptanceCriteria:String="" @db.Text`, `type:RequirementType=FUNCTIONAL`, `priority:RequirementPriority=MEDIUM`, `status:RequirementStatus=DRAFT`, `currentVersion:String="v1"`, `currentVersionId:String?`, `approvedVersionId:String?`, `revision:Int=1`, `storyPoints:Int?=0`, `createdById:String`, `assignedToId:String?`, `createdAt:DateTime=now()`, `updatedAt:DateTime=@updatedAt`. Head và baseline là hai tham chiếu riêng. |
| RequirementVersion → requirement_versions | `id:String`, `requirementId:String`, `versionNumber:String`, `sequence:Int`, `title:String`, `description:String @db.Text`, `acceptanceCriteria:String="" @db.Text`, `type:RequirementType`, `priority:RequirementPriority`, `storyPoints:Int?`, `reviewStatus:ReviewStatus=DRAFT`, `changeReason:String? @db.Text`, `modifiedById:String`, `approvedById:String?`, `approvedAt:DateTime?`, `createdAt:DateTime=now()`. Nội dung snapshot; chỉ metadata review/phê duyệt thay đổi qua lệnh riêng. |
| TestPlan → test_plans | `id:String`, `planCode:String`, `projectId:String`, `title:String`, `description:String? @db.Text`, `objectives:String? @db.Text`, `scope:String? @db.Text`, `entryCriteria:String? @db.Text`, `exitCriteria:String? @db.Text`, `environment:String?`, `status:TestPlanStatus=ACTIVE`, `revision:Int=1`, `startDate:DateTime? @db.Date`, `endDate:DateTime? @db.Date`, `leadTesterId:String`, `createdAt:DateTime=now()`, `updatedAt:DateTime=@updatedAt`. |
| TestCase → test_cases | `id:String`, `testCode:String`, `projectId:String`, `title:String`, `preconditions:String? @db.Text`, `testSteps:Json=[]`, `testData:String? @db.Text`, `expectedResult:String @db.Text`, `priority:TestPriority=MEDIUM`, `status:TestCaseStatus=READY`, `revision:Int=1`, `authorId:String`, `createdAt:DateTime=now()`, `updatedAt:DateTime=@updatedAt`. Không có testPlanId hoặc needsReview độc lập. |
| TestPlanCase → test_plan_cases | `testPlanId:String`, `testCaseId:String`. Liên kết nhiều–nhiều kế hoạch–test. |
| RequirementTestCase → requirement_test_cases | `id:String`, `projectId:String`, `requirementId:String`, `testCaseId:String`, `reviewedVersionId:String`, `status:LinkStatus=VALID`, `reviewReason:String?`, `reviewedById:String`, `reviewedAt:DateTime=now()`, `createdAt:DateTime=now()`. Dấu rà soát thiết kế test đối với baseline, không chứa kết quả test/defect. |
| TestExecution → test_executions | `id:String`, `projectId:String`, `testCaseId:String`, `testPlanId:String?`, `testCaseRevision:Int`, `testCaseSnapshot:Json`, `executedById:String`, `status:ExecutionStatus`, `actualResult:String @db.Text`, `executionNotes:String? @db.Text`, `environment:String?`, `buildVersion:String?`, `executedAt:DateTime=now()`. Bản ghi lượt test bất biến; không có durationMs trong schema. |
| ExecutionRequirementVersion → execution_requirement_versions | `testExecutionId:String`, `requirementVersionId:String`. Tập version đã kiểm tra ở một execution. |
| Defect → defects | `id:String`, `defectCode:String`, `projectId:String`, `source:DefectSource`, `testExecutionId:String?`, `title:String`, `description:String @db.Text`, `stepsToReproduce:String @db.Text`, `severity:DefectSeverity=MAJOR`, `priority:DefectPriority=MEDIUM`, `status:DefectStatus=NEW`, `revision:Int=1`, `reporterId:String`, `assigneeId:String?`, `resolutionNotes:String? @db.Text`, `verificationTestCaseId:String?`, `verificationTestCaseRevision:Int?`, `verificationVersionIds:Json=[]`, `verificationNote:String? @db.Text`, `resolvedAt:DateTime?`, `closedAt:DateTime?`, `createdAt:DateTime=now()`, `updatedAt:DateTime=@updatedAt`. Nguồn phát hiện tách cấu hình retest. |
| DefectRequirementVersion → defect_requirement_versions | `defectId:String`, `requirementVersionId:String`. Tập version nguồn chịu ảnh hưởng lúc tạo lỗi. |
| DefectStatusHistory → defect_status_history | `id:String`, `defectId:String`, `fromStatus:DefectStatus?`, `toStatus:DefectStatus`, `actorId:String`, `note:String? @db.Text`, `testExecutionId:String?`, `createdAt:DateTime=now()`. Lịch sử có thể giữ execution retest; fromStatus null ở lần tạo. |
| Notification → notifications | `id:String`, `projectId:String`, `userId:String`, `type:String`, `title:String`, `message:String @db.Text`, `entityType:String`, `entityId:String`, `createdAt:DateTime=now()`, `readAt:DateTime?`. Tham chiếu hiện vật theo cặp entityType/entityId ở tầng ứng dụng. |

| Model | UK/PK ghép và index đúng schema |
| --- | --- |
| User | UK `(email)` |
| Project | UK `(key)` |
| ProjectMember | UK `(projectId,userId)` |
| Requirement | UK `(projectId,reqCode)`; UK `(id,projectId)` tên `requirement_project_identity`; index `(projectId,status)` |
| RequirementVersion | UK `(requirementId,versionNumber)`; UK `(requirementId,sequence)`; UK `(id,requirementId)` tên `version_requirement_identity` |
| TestPlan | UK `(projectId,planCode)` |
| TestCase | UK `(projectId,testCode)`; UK `(id,projectId)` tên `test_case_project_identity` |
| TestPlanCase | PK `(testPlanId,testCaseId)` |
| RequirementTestCase | UK `(requirementId,testCaseId)`; index `(projectId,status)` |
| TestExecution | UK `(id,projectId)` tên `execution_project_identity`; index `(projectId,executedAt)` và `(testCaseId,executedAt)` |
| ExecutionRequirementVersion | PK `(testExecutionId,requirementVersionId)` |
| Defect | UK `(projectId,defectCode)`; index `(projectId,status)` |
| DefectRequirementVersion | PK `(defectId,requirementVersionId)` |
| DefectStatusHistory | index `(defectId,createdAt)` |
| Notification | index `(projectId,userId,readAt)` |

UK có cả id và project/requirement giúp định danh ghép nhưng không tự tạo FK ghép trong schema Prisma. Các relation Prisma vẫn khai báo fields một ID; CSDL sau áp dụng migration 002 có thêm các FK ghép và CHECK dưới đây. Không suy rằng chúng bao phủ mọi tham chiếu liên project hoặc trường JSON.

### Ràng buộc SQL bổ sung ngoài quan hệ Prisma

[Migration 002](../../project/backend/prisma/migrations/202609220002_integrity/migration.sql) đã khai báo 12 constraints: bốn UNIQUE ghép, bảy FK ghép và một CHECK.

| Nhóm | Ràng buộc đã khai báo |
| --- | --- |
| Định danh ghép | Requirement/TestCase/TestExecution theo `(id, projectId)`; RequirementVersion theo `(id, requirementId)` |
| Coverage | RequirementTestCase phải cùng project với Requirement và TestCase; reviewedVersion phải thuộc Requirement gốc |
| Execution/nguồn lỗi | TestExecution phải cùng project với TestCase; Defect có execution nguồn phải cùng project với execution |
| Head/baseline | currentVersionId và approvedVersionId phải thuộc Requirement sở hữu |
| Nguồn defect | `defect_origin_consistent`: MANUAL không có testExecutionId; EXECUTION bắt buộc có testExecutionId |

CHECK trên không tự chứng minh execution có kết quả FAILED; service kiểm tra kết quả nguồn. reviewedById và JSON verificationVersionIds vẫn không có FK tương ứng. Các ràng buộc về plan/case, tập phiên bản nguồn và verification target còn cần kiểm tra ở dịch vụ. [Quy tắc migration](../../project/backend/prisma/migrations/README.md) yêu cầu giữ các FK/CHECK bổ sung khi sinh migration mới; biên bản 11/10 ghi đủ 12 constraints trên DB kiểm thử riêng, không xác nhận DB khác đã được migrate.

## 4. Cardinality và ràng buộc dịch vụ

| Quan hệ/quy tắc | Schema Prisma khai báo | Kiểm tra nghiệp vụ hiện tại |
| --- | --- | --- |
| User–Project qua ProjectMember | N–N; mỗi membership có đúng một user/project; cặp duy nhất | Khi tạo project có membership PM cho owner; kiểm tra membership từng request. |
| Requirement–RequirementVersion | 1–N; head/baseline mỗi requirement là 0..1 | Tạo v1 cùng requirement; mọi lần sửa thêm snapshot; head và baseline phải thuộc requirement gốc. Một requirement đã tạo hợp lệ có ≥1 snapshot. |
| Requirement–TestCase | N–N qua RequirementTestCase, cặp duy nhất | Requirement phải có baseline; test/requirement cùng project và chưa DEPRECATED. reviewedVersionId phải là baseline của requirement đó. |
| TestPlan–TestCase | N–N qua TestPlanCase | IDs cùng project, chưa lưu trữ khi thêm; nếu execution có plan thì test phải thuộc plan chưa ARCHIVED đó. |
| TestExecution–RequirementVersion | N–N qua ExecutionRequirementVersion | Execution mới lưu ≥1 version từ toàn bộ link hoạt động đã review; snapshot, revision và tập version không sửa về sau. |
| TestExecution–Defect | Một execution có 0..N defect; mỗi defect có 0..1 execution nguồn | EXECUTION bắt buộc nguồn FAILED ở service; CHECK SQL 002 bảo đảm EXECUTION có execution ID và MANUAL không có ID đó, FK ghép bảo vệ project của execution nguồn. |
| Defect–RequirementVersion | N–N qua DefectRequirementVersion | EXECUTION sao tập version của nguồn; MANUAL chọn ≥1 approved baseline hiện hành. Tập này giữ nguyên sau khi requirement đổi. |
| Defect–TestCase xác minh | Mỗi defect có 0..1 target test; mỗi test có thể xác minh nhiều defect | Pin revision và version IDs trong Defect. Target READY phủ đủ requirement nguồn, có link hợp lệ theo baseline hiện hành; retest kiểm tra cấu hình còn khớp. JSON version IDs không có FK. |
| Defect–History–Execution | Defect 1–N history; mỗi history có 0..1 execution | Lần tạo có history NEW; mọi chuyển trạng thái lưu actor/note. Retest tạo execution mới và ghi lịch sử trong transaction, không thay testExecutionId nguồn trên Defect. |

Các FK tới project và hiện vật/version/lịch sử ghi rõ `onDelete: Restrict` trong schema. Đa số FK tới User, gồm Project.owner, dùng chính sách mặc định Prisma; riêng ProjectMember.user khai báo `onDelete: Restrict`. Không tự thêm Cascade. API lưu trữ hiện vật bằng status; không có xóa requirement/version/execution/defect. `DELETE /links/:id` xóa hàng RequirementTestCase hiện tại mà không xóa ExecutionRequirementVersion hoặc DefectRequirementVersion.

Guard ở các dịch vụ hiện vật/thành viên chặn sửa khi project ARCHIVED. `ProjectsService.update` hiện là ngoại lệ quản trị: chỉ kiểm tra PM, chưa gọi `ensureEditable`, nên metadata/status của project lưu trữ vẫn có thể được sửa hoặc mở lại. `NotificationsService.read` cho thành viên cập nhật readAt của thông báo riêng cả khi project ARCHIVED. Project có cột revision không tự chứng minh API quản trị đã kiểm tra expectedRevision; chính sách cần nhóm xác nhận ở thiết kế chi tiết.

Chỉ số/ma trận là dữ liệu suy ra từ truy vấn, không có bảng TraceabilityMatrix/Dashboard; không có TraceabilityLink chứa cả requirement/test/defect, BROKEN, isDeleted, DefectComment hay SystemNotification trong schema hiện hành.

## 5. Ví dụ khóa và lịch sử

**Các ID r1/r2/v12/v21/t1/e101 bên dưới là ký hiệu minh họa, không phải ID hoặc test result đã chạy.** Cùng bối cảnh project RQ trong hai tài liệu domain/truy vết.

| Bảng | Dữ liệu minh họa và điều được bảo đảm |
| --- | --- |
| Requirement | r1 (RQ-REQ-001): currentVersionId=v13 (DRAFT), approvedVersionId=v12; r2 (RQ-REQ-002): currentVersionId=approvedVersionId=v21. |
| RequirementVersion | (v12,r1,v2,sequence=2), (v13,r1,v3,sequence=3), (v21,r2,v1,sequence=1). UK `(requirementId,sequence)` chặn hai snapshot cùng thứ tự. |
| RequirementTestCase | (r1,t1,reviewedVersionId=v12,VALID), (r2,t1,reviewedVersionId=v21,VALID). Hai yêu cầu cùng một test; không chèn lại cặp r1–t1. |
| TestPlanCase | (p1,t1), (p2,t1). Một test nằm trong hai plan. |
| TestExecution | e101: testCaseId=t1, testCaseRevision=1, snapshot test revision 1, PASSED. |
| ExecutionRequirementVersion | PK (e101,v12) và (e101,v21). Chỉ lưu version IDs đúng lúc chạy, không chuyển v12 thành v13 khi baseline đổi. |
| Defect / DefectRequirementVersion | RQ-BUG-001 nguồn e102 FAILED của TC-002; phiên bản nguồn là REQ-002 v1. Có thể chọn TC-002 hoặc test khác đủ điều kiện làm target retest, nhưng nguồn e102 giữ nguyên. |

## 6. Đối chiếu và điểm còn mở

Đã đối chiếu tĩnh 15 model, tên bảng, scalar, các khóa ghép và quan hệ nullable với schema ngày 10/10/2026; xem xét RequirementsService, TestsService, execution.util, DefectsService và traceability.logic để giải thích các ràng buộc vượt FK. Không chạy migration hoặc test runtime trong lần rà soát tài liệu này.

Quốc Hướng và Đức Huy cần xác nhận: bổ sung FK cho reviewedById/các JSON target có cần thiết ở thiết kế chi tiết; các tham chiếu còn ngoài phạm vi FK ghép SQL 002 sẽ được kiểm soát ở CSDL hay tiếp tục trong transaction. Các constraint về project/ownership đã liệt kê ở mục 3 không còn là đề xuất chưa tồn tại. Chênh lệch retest chọn target trước lần RESOLVED gần nhất được nêu ở [domain](DOMAIN_MODEL.md#7-điểm-cần-hai-thành-viên-xác-nhận), cần chốt quy tắc và xác minh ở Sprint 3/5; ERD không giả định đã có verificationSelectedAt.
