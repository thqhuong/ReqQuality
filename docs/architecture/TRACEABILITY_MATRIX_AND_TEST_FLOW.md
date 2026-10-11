# ReqQuality — Ma trận truy vết và luồng kiểm thử

> Mã tài liệu: `DOC-ARCH-03` · Phiên bản: `2.0` · Rà soát ngày **10/10/2026** (Asia/Saigon).
> Sprint 2: **28/09–11/10/2026**. Đức Huy chủ trì luồng kiểm thử/lỗi và chỉ số; Quốc Hướng (Trưởng nhóm) đối chiếu baseline, yêu cầu và review chéo.
> **Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận**. Các bảng và lượt chạy mẫu là minh họa; không ghi nhận PASS thực tế hoặc nghiệm thu.

## 1. Nguồn và cấu trúc truy vết

Phạm vi chính thức theo [Noi Dung.md](../../Noi%20Dung.md); mô hình đối chiếu [DOMAIN_MODEL.md](DOMAIN_MODEL.md), [DATABASE_ERD.md](DATABASE_ERD.md), [IMPLEMENTATION_MODEL.md](IMPLEMENTATION_MODEL.md), [phụ lục SRS](../srs/IMPLEMENTATION_AMENDMENT.md) và [IMPLEMENTED_API.md](IMPLEMENTED_API.md). Thuật toán kết quả/chỉ số đối chiếu trực tiếp [traceability.logic.ts](../../project/backend/src/modules/traceability/traceability.logic.ts) và [execution.util.ts](../../project/backend/src/modules/tests/execution.util.ts). Bản v1 nằm tại [kho trước rà soát](../archive/sprint2-pre-review-20261010/architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md).

```mermaid
flowchart LR
    R["Requirement<br/>ID ổn định"] --> V["RequirementVersion<br/>Head và baseline riêng"]
    R --> L["RequirementTestCase<br/>VALID / NEEDS_REVIEW"]
    L --> T["TestCase<br/>Revision và kịch bản"]
    V -->|"Version được rà soát"| L
    T --> E["TestExecution<br/>Snapshot test + result"]
    E --> EV["ExecutionRequirementVersion<br/>Tập version lúc chạy"]
    V --> EV
    E -->|"FAILED, nguồn EXECUTION"| D["Defect<br/>Nguồn và target retest riêng"]
    V -->|"Baseline chọn thủ công"| DV["DefectRequirementVersion<br/>Tập version nguồn"]
    D --> DV
    D --> H["DefectStatusHistory"]
    H -->|"Bằng chứng retest"| E
```

Truy vết thiết kế dùng link requirement–test nhiều–nhiều. Truy vết bằng chứng đi qua execution và tập version đã kiểm tra. Truy ngược một lỗi EXECUTION: Defect → execution nguồn → snapshot test/tập version → requirement gốc. Lỗi MANUAL truy qua DefectRequirementVersion, có thể chưa có test phát hiện. Một FAILED có thể sinh nhiều lỗi; không nhân bản coverage vì số lỗi tăng.

Ma trận hiện hành và lịch sử trả lời hai câu khác nhau: hiện tại baseline đã được kiểm tra chưa, và trước đây ai đã chạy test nào đối với version nào. Đổi baseline, sửa test hoặc gỡ link có thể làm bằng chứng cũ không còn hiệu lực hiện hành; các bản ghi lịch sử vẫn giữ nguyên.

## 2. Luồng chuẩn: baseline → review → execution → defect → retest

Mọi endpoint nghiệp vụ dưới đây nằm trong `/api/v1/projects/:projectId`; dùng ID thật, mã RQ-REQ/TC/BUG chỉ là nhãn hiển thị. Guard của các lệnh sửa hiện vật/thành viên chặn project ARCHIVED. Riêng cập nhật metadata/status của project hiện cho PM thao tác cả khi ARCHIVED và mở lại vì `ProjectsService.update` không gọi `ensureEditable`; `NotificationsService.read` cũng cho thành viên ghi trạng thái đã đọc của thông báo riêng trong project lưu trữ. Cần nhóm chốt chính sách quản trị/đọc thông báo, không khẳng định toàn bộ write đều bị chặn.

```mermaid
sequenceDiagram
    autonumber
    actor PM as Project Manager
    actor Dev as Developer được giao
    actor QA as Tester
    participant UI as React
    participant API as NestJS
    participant DB as PostgreSQL
    PM->>API: PATCH /requirements/:id + expectedRevision
    API->>DB: Tạo snapshot DRAFT mới + đổi working head
    Note over API,DB: Baseline cũ và link giữ nguyên
    PM->>API: POST /requirements/:id/submit
    PM->>API: POST /requirements/:id/approve
    API->>DB: Duyệt head, đổi baseline, đánh link cần review
    QA->>API: POST /links/:id/review + requirementVersionId
    API->>DB: Ghi dấu review đúng baseline; không tạo execution
    QA->>UI: Mở phiếu chạy test READY
    UI->>API: POST /executions + revision + tập version + FAILED
    API->>DB: Kiểm tra toàn bộ link; tạo execution + snapshot + tập version
    API-->>UI: Execution mới
    QA->>API: POST /defects (source EXECUTION, testExecutionId)
    API->>DB: Tạo defect NEW + version nguồn + history NEW
    PM->>API: POST /defects/:id/assign + Developer ID
    Dev->>API: POST /defects/:id/start
    Dev->>API: POST /defects/:id/resolve + resolutionNotes
    API->>DB: RESOLVED + thời điểm + history
    QA->>API: POST /defects/:id/verification + testCaseId + note
    API->>DB: Pin revision test và tập baseline hiện hành
    QA->>UI: Thực hiện test xác minh trên build cần kiểm tra
    UI->>API: POST /defects/:id/retest + PASSED + actualResult
    API->>DB: Kiểm tra target; tạo execution mới + CLOSED + history trong transaction
    API-->>UI: Defect và bằng chứng retest mới
```

Tester phải thực hiện test rồi ghi actual result; ReqQuality quản lý kịch bản và kết quả, không tự chạy test bằng automation trong luồng này. FAILED không tự ép sinh defect, severity hoặc priority; Tester mô tả lỗi phù hợp. Việc đóng lỗi không tự sửa link NEEDS_REVIEW hoặc ghi Requirement.status=VERIFIED.

| Bước | Điều kiện và dữ liệu cần giữ |
| --- | --- |
| Lập Test Plan/Case | Tester quản lý kịch bản; plan–case nhiều–nhiều qua TestPlanCase. Khi chọn plan để chạy, plan phải cùng project, chưa ARCHIVED và chứa test đó. |
| Tạo/rà soát link | Tạo link cần approved baseline; review cần đúng ID baseline hiện hành. `reviewedVersionId`, `reviewedById`, `reviewedAt` và trạng thái là bằng chứng đã rà soát thiết kế. |
| Ghi execution | Test READY, có ít nhất một link hoạt động (requirement chưa DEPRECATED), tất cả link VALID và khớp baseline. Kiểm tra `expectedRevision` và `expectedRequirementVersionIds`; dữ liệu đổi từ khi mở form trả 409. |
| Lưu lịch sử | TestExecution giữ testCaseRevision, snapshot (id/code/title/revision/preconditions/steps/data/expected result), result, actual result, notes, môi trường/build và actor/time; ExecutionRequirementVersion giữ toàn bộ tập version. |
| Tạo defect EXECUTION | Chọn đúng execution FAILED cùng project; tập version được sao từ execution. Không nhận thêm requirementVersionIds để thay bằng baseline khác. |
| Tạo defect MANUAL | Không gửi execution; chọn ≥1 approved baseline hiện hành của requirement chưa lưu trữ. Lỗi liên quan requirement nhưng không tạo coverage hoặc test result. |
| Xử lý lỗi | PM assign/reject; Developer được giao start/resolve. Ngoài luồng chính, PM được giao lại từ ASSIGNED/IN_PROGRESS/REOPENED về ASSIGNED; reject chỉ khi NEW. |
| Chọn target retest | Tester chọn một READY test phủ **tất cả requirement nguồn** của lỗi bằng link đã review baseline hiện hành. Test có thể khác test phát hiện và có thêm requirement; pin toàn bộ revision/tập baseline của test đó. |
| Retest | Defect phải RESOLVED/RETEST, có resolvedAt và target; target còn khớp revision/tập baseline. Server tạo execution mới, không nhận execution cũ. PASSED→CLOSED, FAILED→REOPENED, BLOCKED/SKIPPED→RETEST. |

**Chênh lệch cần chốt:** hợp đồng API mô tả xác nhận target sau lần RESOLVED gần nhất. Mã DefectsService hiện tại chưa kiểm tra thời điểm chọn target so với lần resolve; target đã chọn trước vẫn có thể được retest nếu revision/tập baseline khớp. Sơ đồ trên là thứ tự nghiệp vụ an toàn đề xuất. Cần Quốc Hướng/Đức Huy chốt và bổ sung kiểm tra/bằng chứng ở Sprint 3/5; chưa coi quy tắc thời điểm này đã được triển khai.

## 3. Tác động khi baseline hoặc test thay đổi

```mermaid
flowchart TD
    S["Lưu nháp requirement mới"] --> K["Tạo snapshot / đổi head<br/>Baseline và link chưa đổi"]
    K --> A["PM duyệt head đã submit"]
    A --> B["Đổi approvedVersionId"]
    B --> L["Các link trỏ version khác:<br/>NEEDS_REVIEW + lý do + thông báo"]
    L --> R["Tester rà soát từng link<br/>đúng baseline hiện hành"]
    R --> V["Link VALID với version mới"]
    V --> E["Chạy test và tạo execution mới"]
    C["Sửa TestCase tăng revision"] --> E
    U["Thêm hoặc gỡ link đổi tập version"] --> E
    B --> H["Execution cũ giữ nguyên lịch sử<br/>Không chứng minh PASS baseline mới"]
    C --> H
    U --> H
```

Review một link chỉ xác nhận requirement tương ứng. Nếu test phủ A và B, review A không thay review B. Muốn chạy test, toàn bộ link hoạt động phải hợp lệ. Không cần thay baseline chỉ vì đang có nháp mới; kiểm thử vẫn dựa trên approvedVersionId.

Một link còn VALID nhưng reviewedVersionId khác approvedVersionId cũng được coi là cần rà soát ở ma trận. Không chỉ dựa vào cờ status. `needsReview` không phải ExecutionStatus và không được coi là FAILED. Gỡ link không làm mất version lịch sử của execution/defect.

## 4. Chọn kết quả hiện hành và trạng thái hàng ma trận

Với một TestCase chưa DEPRECATED, thuật toán lấy **duy nhất execution mới nhất** theo executedAt giảm dần, rồi id giảm dần. Không tìm ngược một PASS cũ nếu lượt mới nhất stale hoặc không đạt.

Kết quả `latestStatus` là NOT_RUN nếu bất kỳ điều kiện nào không đạt:

1. Test ở trạng thái READY và có execution mới nhất.
2. Revision lưu trong execution bằng revision hiện tại của test.
3. Có ≥1 link tới requirement chưa DEPRECATED; tất cả link VALID và reviewedVersionId bằng approvedVersionId của requirement tương ứng.
4. Tập version ID lưu trong execution **bằng toàn bộ tập version ID của các link hoạt động hiện tại**, không thiếu, không thừa.

Nếu đủ điều kiện, latestStatus là PASSED/FAILED/BLOCKED/SKIPPED của execution đó. NOT_RUN có nghĩa chưa có bằng chứng hiệu lực cho cấu hình hiện tại; có thể vẫn có nhiều lượt chạy trong lịch sử. Một lượt PASSED retest mới có thể là kết quả mới nhất của test, nhưng không thay đổi nguồn FAILED của defect.

Ma trận lấy requirement chưa DEPRECATED và test chưa DEPRECATED. Requirement có baseline thì hiển thị title/type/priority/version từ approvedVersion; chưa baseline thì hiển thị working head. `pendingDraft` được tính bằng currentVersionId khác approvedVersionId, kể cả requirement chưa có baseline. Trạng thái requirement lưu trong CSDL được hiển thị riêng.

| Thứ tự xét | coverageStatus của hàng requirement |
| --- | --- |
| 1 | ORPHAN nếu không có test liên kết chưa DEPRECATED, kể cả requirement DRAFT hoặc có defect thủ công. |
| 2 | AT_RISK nếu có test với kết quả hiện hành FAILED hoặc có defect liên quan đang mở. Lỗi mở là mọi trạng thái khác CLOSED/REJECTED. |
| 3 | NEEDS_REVIEW nếu chưa thuộc hai trường hợp trên và còn link cần rà soát. |
| 4 | VERIFIED nếu có baseline và **tất cả** test liên kết có PASSED hiện hành. Các bước trước đã loại open defect và link stale. |
| 5 | IN_PROGRESS cho các trường hợp còn lại (chưa chạy hiện hành, BLOCKED, SKIPPED, test DRAFT…). |

Defect liên quan hàng requirement được tìm theo requirement ID từ **các version nguồn** của defect, không chỉ approvedVersionId hiện tại. Một lỗi mở phát hiện ở baseline cũ vẫn xuất hiện và gây AT_RISK khi requirement có test; không tự biến mất khi duyệt baseline mới. Nên mở chi tiết để phân biệt version nguồn, baseline hiện tại và bằng chứng retest.

## 5. Chỉ số: mẫu số, ý nghĩa và dữ liệu rỗng

Ký hiệu: `R` = số requirement chưa DEPRECATED (gồm DRAFT); `B` = số requirement trong R có approvedVersionId; `T` = số test chưa DEPRECATED (gồm DRAFT). `P/F/K/S` = số test có latestStatus hiện hành PASSED/FAILED/BLOCKED/SKIPPED. Các số này đếm **test khác nhau**, không đếm tổng lượt execution.

| Trường API | Cách tính đúng triển khai hiện tại | Cách đọc |
| --- | --- | --- |
| totalRequirements / baselinedRequirements | R / B | Phạm vi backlog hiện hành / đã có baseline, không loại requirement chỉ vì có nháp mới. |
| coveredRequirements | Số requirement có ≥1 test liên kết chưa DEPRECATED | Có thiết kế liên kết, dù link còn stale hoặc test DRAFT; chưa chứng minh phù hợp baseline hay test đạt. |
| coverageRate | coveredRequirements / R × 100 | Độ bao phủ **liên kết** của toàn backlog, không phải code coverage. |
| baselineCoveredRequirements | Số requirement có baseline và ≥1 link không needsReview tới test chưa DEPRECATED | Chỉ cần một link VALID đúng baseline; có thể vẫn có link khác stale hoặc test chưa chạy/DRAFT. |
| baselineCoverageRate | baselineCoveredRequirements / B × 100 | Mức có test đã review theo baseline; chưa tương đương VERIFIED. |
| verifiedRequirements / verifiedRate | Số hàng VERIFIED / (B) × 100 | Tất cả test liên kết PASS hiện hành, không open defect, không link stale. |
| orphanRequirements / orphanRate | R − coveredRequirements; orphanRequirements / R × 100 | Requirement không còn test liên kết trong phạm vi hiện hành. |
| suspectLinks | Số link từ test chưa DEPRECATED tới requirement chưa DEPRECATED có status khác VALID **hoặc** reviewedVersionId khác approvedVersionId | Đếm link, không đếm test hoặc requirement; một test có nhiều link suspect. |
| totalTestCases / executedTestCases | T / (P + F + K) | BLOCKED được tính đã thực thi; SKIPPED không nằm trong executedTestCases. |
| passedTestCases / failedTestCases / blockedTestCases / skippedTestCases | P / F / K / S | Giữ riêng các trạng thái; test NOT_RUN không đóng góp P/F/K/S. |
| executionRate | (P + F + K) / T × 100 | Phần test có bằng chứng hiện hành thuộc ba trạng thái đã thực thi. |
| passRate | P / (P + F + K) × 100 | BLOCKED nằm trong mẫu số; SKIPPED được báo riêng, không làm tăng/giảm tỷ lệ này. |
| openDefects / totalDefects | Lỗi khác CLOSED/REJECTED / tất cả lỗi trong project | RESOLVED vẫn là lỗi mở cho đến retest/đóng. |
| defectDensity | Số defect khác REJECTED / R, làm tròn 2 chữ số | Số lỗi trên một requirement hiện hành; không phải tỷ lệ phần trăm, không loại lỗi chỉ vì version nguồn cũ. |
| meanTimeToResolveHours / resolutionSampleCount | Trung bình max(0, thời gian history RESOLVED **đầu tiên** − createdAt của defect) theo giờ / số lỗi có history đó | Không phải thời gian đóng lỗi hoặc thời gian resolve mới nhất sau reopen; chưa có mẫu trả null. |
| reopenedDefects / severityDistribution | Số lỗi đang REOPENED / số lỗi từng severity trong toàn bộ defect | reopenedDefects không đếm số lần reopen; phân bố severity gồm CLOSED/REJECTED. |

Tỷ lệ phần trăm làm tròn một chữ số thập phân. Nếu mẫu số >0 nhưng tử số bằng 0, trả **0%**. Nếu mẫu số bằng 0, trả **null**, UI/report hiển thị **“Chưa có dữ liệu”**, không đổi thành 0% hoặc 100%. Count bằng 0 vẫn là số 0 hợp lệ. Defect density cũng trả null khi R=0; meanTimeToResolveHours trả null khi chưa có mẫu resolve. Không dùng công thức này để suy ra điểm ISO/IEC 25010 hoặc mức đạt nghiệm thu tùy ý.

Dashboard, ma trận summary và export dùng cùng nguồn tổng hợp backend. Chỉ số tổng hợp là **toàn dự án**, độc lập bộ lọc bảng/export; report phải giữ nhãn này. Việc review link không tự tăng passRate; tạo lỗi thủ công không tăng coveredRequirements.

## 6. Ví dụ tính ma trận và chỉ số

**Dữ liệu minh họa tại T0, không phải kết quả chạy thực tế.** Project RQ có 4 requirement chưa lưu trữ, 3 test READY revision 1, 4 link, 3 execution và 1 lỗi. Mã yêu cầu/test được rút gọn ở cột liên kết; tất cả thuộc cùng project RQ.

| Requirement | Baseline / working head | Link đã review | Execution mới nhất của test | Defect nguồn | coverageStatus |
| --- | --- | --- | --- | --- | --- |
| RQ-REQ-001: Ghi kết quả đúng baseline | v2 / v3 DRAFT | TC-001 → v2 VALID | E101 PASSED, tập `{REQ-001 v2, REQ-002 v1}` | Không có | VERIFIED |
| RQ-REQ-002: Truy vết nhiều yêu cầu trên một test | v1 / v1 APPROVED | TC-001 → v1 VALID; TC-002 → v1 VALID | TC-001 E101 PASSED; TC-002 E102 FAILED `{REQ-002 v1}` | RQ-BUG-001 ASSIGNED từ E102 | AT_RISK |
| RQ-REQ-003: Xuất ma trận CSV | v2 / v2 APPROVED | TC-003 → v1 NEEDS_REVIEW | E103 PASSED `{REQ-003 v1}` là lịch sử; hiện hành NOT_RUN | Không có | NEEDS_REVIEW |
| RQ-REQ-004: Thông báo baseline đổi | Chưa có / v1 DRAFT | Không có | Không có | Không có | ORPHAN |

| Chỉ số tại T0 | Tính minh họa |
| --- | --- |
| R=4, B=3, covered=3, baselineCovered=2, verified=1, orphan=1, suspectLinks=1 | coverageRate=3/4=75%; baselineCoverageRate=2/3=66,7%; verifiedRate=1/3=33,3%; orphanRate=1/4=25%. |
| T=3, P=1, F=1, K=0, S=0 | executedTestCases=2; executionRate=2/3=66,7%; passRate=1/2=50%. E103 không đóng góp PASS hiện hành. |
| totalDefects=1, openDefects=1, severity MAJOR=1 | defectDensity=1/4=0,25 lỗi/yêu cầu; chưa có history RESOLVED nên resolutionSampleCount=0 và meanTimeToResolveHours=null. |

Một chuỗi minh họa tiếp theo: PM assign BUG-001, Developer start/resolve, Tester xác nhận TC-002 revision 1 với baseline REQ-002 v1 rồi retest mới E104 PASSED. Transaction lưu E104, history RESOLVED→CLOSED và đóng lỗi; nguồn E102 FAILED giữ nguyên. Nếu các hiện vật còn lại không đổi, REQ-002 chuyển **coverageStatus** sang VERIFIED; P=2, F=0, K=0 nên passRate=100%, nhưng executionRate vẫn 2/3=66,7% vì TC-003 còn stale. Đây là kết quả suy luận trên dữ liệu giả định, không phải bằng chứng nghiệm thu.

Nếu chỉ review TC-003 sang v2, baselineCoverageRate tăng nhưng E103 không trở thành PASS của v2; cần execution mới. Nếu thay revision test hoặc tập baseline sau khi chọn target retest, server trả 409, Tester chọn lại target thay vì dùng PASS cũ.

## 7. Checklist xác nhận Sprint 2 và bàn giao

| Người xác nhận | Nội dung phân tích cần chốt |
| --- | --- |
| Quốc Hướng (Trưởng nhóm) | Domain/phiên bản phù hợp User Story/Use Case; nháp không thay baseline; ma trận hiển thị baseline và pending draft; phạm vi giữ đúng Đồ án 1. |
| Đức Huy | Quan hệ nhiều–nhiều, bản ghi execution/defect giữ nguồn lịch sử; workflow và quyền; các công thức coverage/baseline/pass và trạng thái dữ liệu rỗng. |
| Cả hai, review chéo | Ví dụ thống nhất giữa domain–ERD–ma trận; chốt chênh lệch thời điểm verification target; xác định bằng chứng runtime cần có ở sprint triển khai. |

Lần rà soát này chỉ hoàn thiện phân tích tĩnh. Sprint 3 thiết kế backend/database và RBAC cần cụ thể hóa transaction, ràng buộc và chênh lệch API đã nêu; Sprint 4/5 triển khai và kiểm tra baseline thay đổi, test nhiều requirement, stale execution, manual defect và retest mới. Kịch bản minh họa ở đây không được đưa vào báo cáo như kết quả test đã chạy.
