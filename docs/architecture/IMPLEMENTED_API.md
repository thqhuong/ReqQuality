# API ReqQuality — hợp đồng triển khai

> **Bổ sung 12/11/2026 — issue #5:** Auth, project/member, status code và ma trận quyền nền tảng được đối chiếu riêng tại [FOUNDATION_API.md](FOUNDATION_API.md); bằng chứng ở [biên bản kiểm chứng nền tảng](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md). Ngoại lệ ARCHIVED vẫn chờ quyết định nhóm #3.

> **Đối chiếu mô tả ngày 14/10/2026:** Quy tắc và giới hạn bên dưới dựa trên controller/service hiện có; lần đồng bộ này không chạy API hoặc thay mã. Phân tích nghiệp vụ và điểm chờ nhóm xác nhận ở [User Story v2](../srs/USER_STORIES_DETAILED.md).

Base URL `/api/v1`. Tất cả endpoint bên dưới nằm trong `/projects/:projectId`, cần JWT. Ngày giờ ISO 8601; enum UPPER_SNAKE_CASE. Danh sách nhận `page=1&pageSize=25&search=` và trả `{items,total,page,pageSize}`; pageSize tối đa 100. Lỗi dùng HTTP 400/401/403/404/409, `message`. POST tạo không yêu cầu nhập mã; server sinh mã theo project. Gửi `expectedRevision` tại các endpoint có khai báo trường này để tránh ghi đè; không suy rằng mọi mutation đều có cùng kiểm tra revision.

## Requirements

- `GET /requirements` (lọc `type,status,priority,assigneeId,search`), `POST /requirements`: body `{title,description,type: FUNCTIONAL|NON_FUNCTIONAL|USER_STORY,priority?:HIGH|MEDIUM|LOW,acceptanceCriteria?:string,storyPoints?:number,assignedToId?:string}`.
- `GET /requirements/:id`; `PATCH /requirements/:id` cùng các trường nội dung + `expectedRevision`, `changeReason`. Mỗi lần lưu tạo snapshot DRAFT mới.
- Hợp đồng assignment cập nhật ngày 08/11/2026 (#12/#13): PATCH bỏ trường `assignedToId` để giữ nguyên, gửi UUID của Developer đang hoạt động trong cùng project để gán, gửi `assignedToId: null` để gỡ. GET sau khi gỡ trả `assignedToId: null` và `assignedTo: null`. POST tạo vẫn dùng UUID hoặc bỏ trường, không nhận null. Gỡ assignment tuân thủ quyền/trạng thái/revision và không thay approved baseline hoặc snapshot cũ.
- `GET /requirements/:id/versions` trả array snapshots.
- `POST /requirements/:id/submit` và `/approve`: `{expectedRevision}`. Chỉ PM approve; snapshot phải UNDER_REVIEW. Chỉ approval mới đổi baseline và đánh suspect.
- `POST /requirements/:id/archive`: `{expectedRevision}`.
- Requirement trả `{id,reqCode,title,description,type,priority,status,currentVersion:string,currentVersionId,approvedVersionId,revision,acceptanceCriteria,storyPoints,currentVersionRecord,approvedVersion,assignedTo,...}`. Version có `{id,versionNumber,title,description,type,priority,acceptanceCriteria,reviewStatus,changeReason,createdAt,approvedAt}`. `currentVersionRecord` là working head; `approvedVersion` có thể null.

## Test plans, cases, links, execution

- `GET/POST /test-plans`; `GET/PATCH /test-plans/:id`; `POST /test-plans/:id/archive`. Tạo/sửa `{title,description?,objectives?,scope?,entryCriteria?,exitCriteria?,environment?,startDate?,endDate?,testCaseIds?:string[],expectedRevision?}`. Case có thể nằm trong nhiều plans. Plan trả `{id,planCode,...,revision,testCases:[{testCaseId,testCase:{...}}]}`.
- `GET/POST /test-cases` (GET lọc `status,priority,testPlanId,needsReview=true|false,search`); `GET/PATCH /test-cases/:id`; `POST /test-cases/:id/archive`. Body `{title,preconditions?,testSteps:[{action,expectedResult?}],expectedResult,testData?,priority?,status?:DRAFT|READY,testPlanIds?:string[],expectedRevision?}`. Response `{id,testCode,...,revision,requirementLinks:[{id,status,reviewReason,requirement,reviewedVersion}],planMemberships:[{testPlanId,testPlan}],executions:[latest execution]}`.
- `POST /links`: `{requirementId,testCaseId}`. Liên kết tới approved baseline hiện hành; cặp duy nhất. `POST /links/:id/review`: `{requirementVersionId}` phải bằng baseline hiện hành; Tester xác nhận. `DELETE /links/:id` chỉ gỡ coverage hiện tại; lịch sử execution giữ nguyên.
- `GET /executions?testCaseId=&testPlanId=`; `POST /executions`: `{testCaseId,testPlanId?,expectedRevision,expectedRequirementVersionIds:string[],status:PASSED|FAILED|BLOCKED|SKIPPED,actualResult,executionNotes?,environment?,buildVersion?}`. Chỉ READY và links đã review; chưa có link thì không chạy. `expectedRequirementVersionIds` được lấy từ reviewedVersionId của các link đang hoạt động khi mở form; server trả 409 nếu tập baseline đổi trước khi gửi kết quả. `GET /executions/:id` trả chi tiết snapshot. Execution có `{id,testCaseId,testPlanId,status,actualResult,executedAt,testCaseRevision,testCaseSnapshot,requirementVersions:[{requirementVersion:{id,requirementId,versionNumber,...}}],testCase,executedBy}`. Mỗi lần chạy tạo bản ghi bất biến.

## Defects

- `GET /defects` (lọc thêm `status`, `assigneeId`), `GET /defects/:id`, `POST /defects`.
- Tạo từ test: `{source:EXECUTION,testExecutionId,title,description,stepsToReproduce,severity,priority}`. Execution bắt buộc FAILED. Tạo thủ công: `{source:MANUAL,requirementVersionIds:string[],title,description,stepsToReproduce,severity,priority}`. Manual chọn ≥1 approved baseline; liên kết lỗi không làm tăng coverage.
- Trả `{id,defectCode,source,testExecutionId,title,description,stepsToReproduce,severity,priority,status,revision,reporter,assignee,requirementVersions:[{requirementVersion}],testExecution,history,verificationTestCaseId,verificationTestCaseRevision,verificationVersionIds,verificationNote,...}`.
- `POST /defects/:id/assign`: `{assigneeId,expectedRevision}` (PM); `/start`: `{expectedRevision}` (Developer được gán); `/resolve`: `{resolutionNotes,expectedRevision}` (Developer được gán); `/reject`: `{reason,expectedRevision}` (PM).
- `POST /defects/:id/verification`: `{testCaseId,note,expectedRevision}` (Tester). Chọn READY case phủ tất cả requirements nguồn bằng link đã review baseline hiện hành; pin case revision + baseline IDs. Không đổi origin.
- `POST /defects/:id/retest`: `{expectedRevision,status:PASSED|FAILED|BLOCKED|SKIPPED,actualResult,executionNotes?,environment?,buildVersion?}` (Tester, defect RESOLVED/RETEST). Server kiểm tra revision/tập baseline của verification target, tạo execution mới và ghi history trong transaction; không nhận executionId có sẵn. PASSED→CLOSED, FAILED→REOPENED, BLOCKED/SKIPPED→RETEST. Target stale trả 409 yêu cầu xác nhận lại.

**Giới hạn triển khai:** quy tắc mục tiêu yêu cầu chọn/xác nhận target sau lần RESOLVED gần nhất. [DefectsService](../../project/backend/src/modules/defects/defects.service.ts) chưa kiểm tra thứ tự thời gian chọn target so với resolve; target chọn trước vẫn có thể được dùng khi revision và tập baseline khớp. Điểm này cần nhóm chốt/kiểm thử riêng, chưa ghi là đã cưỡng chế.

## Traceability, metrics, notifications, export

- `GET /traceability` trả `{rows:[{requirement:{id,reqCode,title,type,priority,status,version,approvedVersionId,pendingDraft},testCases:[{id,testCode,title,latestStatus,needsReview,reviewedVersionId}],defects:[{id,defectCode,title,severity,status,source}],coverageStatus:ORPHAN|NEEDS_REVIEW|IN_PROGRESS|AT_RISK|VERIFIED}],summary}`.
- `GET /metrics` trả `{totalRequirements,baselinedRequirements,coveredRequirements,baselineCoveredRequirements,baselineCoverageRate,verifiedRequirements,orphanRequirements,suspectLinks,coverageRate,verifiedRate,orphanRate,totalTestCases,executedTestCases,passedTestCases,failedTestCases,blockedTestCases,skippedTestCases,executionRate,passRate,openDefects,totalDefects,defectDensity,meanTimeToResolveHours,resolutionSampleCount,reopenedDefects,severityDistribution}`. Tỷ lệ không có mẫu số trả null. Coverage/orphan tính mọi requirement chưa archive, bao gồm draft; baselineCoverageRate và verifiedRate dùng số requirement có approved baseline; test metrics dùng execution mới nhất phù hợp revision và baseline, không tái sử dụng PASS cũ. Pass rate PASSED/(PASSED+FAILED+BLOCKED), BLOCKED/SKIPPED hiển thị riêng.
- `GET /notifications`; `POST /notifications/:id/read`; `POST /notifications/read-all`. Chỉ notifications của người dùng trong project. Trả `{id,type,title,message,entityType,entityId,createdAt,readAt}`.
- `GET /export?format=csv|html&resource=requirements|defects|traceability` tải toàn bộ các bản ghi phù hợp bộ lọc `search,status,type,priority,assigneeId` (áp dụng theo loại hiện vật), không giới hạn theo trang. Mặc định traceability. Thống kê trong report có nhãn rõ “toàn dự án”, độc lập bộ lọc bảng; HTML có thể Print to PDF. Thành viên đọc được, CSV có BOM và bảo vệ formula injection.

## Quyền

PM: requirements, approve, phân công/reject defect. Developer: đọc, tạo/sửa requirement có working head DRAFT, submit, start/resolve defect được gán; PM tạo draft mới khi head đã duyệt. Tester: test plans/cases/links/review, executions, tạo defect, verification/retest. Ghi requirement, plan/case/link/execution/defect và membership bị chặn trên project ARCHIVED. Hai ngoại lệ hiện có là [PM cập nhật metadata/status project](../../project/backend/src/modules/projects/projects.service.ts) để có thể mở lại và [thành viên đánh dấu thông báo của mình đã đọc](../../project/backend/src/modules/notifications/notifications.module.ts); chính sách cần nhóm xác nhận. Snapshot/version/execution và nguồn defect không có API sửa/xóa.
