# ReqQuality — Mô hình triển khai hiện hành

> Mã: `DOC-ARCH-20260922` · Phiên bản 2.0 · Ngày: 22/09/2026.
> Chủ trì domain/yêu cầu: Quốc Hướng; dữ liệu/kiểm thử: Đức Huy; review chéo.
> Đối chiếu với `project/backend/prisma/schema.prisma`; mức kiểm chứng runtime nằm trong [biên bản nghiệm thu](../sqa/IMPLEMENTATION_ACCEPTANCE.md).

## 1. Domain và quan hệ dữ liệu

```mermaid
erDiagram
    User ||--o{ ProjectMember : participates
    Project ||--o{ ProjectMember : authorizes
    Project ||--o{ Requirement : contains
    Requirement ||--|{ RequirementVersion : snapshots
    Requirement ||--o{ RequirementTestCase : links
    TestCase ||--o{ RequirementTestCase : verifies
    RequirementVersion ||--o{ RequirementTestCase : reviewed_against
    TestPlan ||--o{ TestPlanCase : includes
    TestCase ||--o{ TestPlanCase : belongs_to
    TestCase ||--o{ TestExecution : executes
    TestExecution ||--o{ ExecutionRequirementVersion : records
    RequirementVersion ||--o{ ExecutionRequirementVersion : checked_version
    TestExecution o|--o{ Defect : discovers
    Defect ||--o{ DefectRequirementVersion : concerns
    RequirementVersion ||--o{ DefectRequirementVersion : affected_version
    Defect ||--|{ DefectStatusHistory : changes
    TestExecution o|--o{ DefectStatusHistory : retest_evidence
    User ||--o{ Notification : receives
    Project ||--o{ Notification : contains
```

| Cụm dữ liệu | Quyết định hiện hành |
| --- | --- |
| `ProjectMember` | Vai trò thuộc cặp project–user duy nhất, không lấy từ dropdown frontend hay vai trò toàn cục trong token |
| `Requirement` | ID ổn định; `currentVersionId` trỏ bản đang làm, `approvedVersionId` trỏ baseline; `revision` kiểm soát cập nhật đồng thời |
| `RequirementVersion` | Snapshot nội dung gồm title, description, AC, type, priority, story points, lý do và người sửa; trạng thái/phê duyệt lưu riêng trên snapshot |
| `RequirementTestCase` | Duy nhất `(requirementId, testCaseId)`; lưu phiên bản đã rà soát, trạng thái VALID/NEEDS_REVIEW, người/thời điểm/lý do; không có defect ID |
| `TestPlanCase` | Kế hoạch–test nhiều–nhiều; execution có thể thuộc một plan |
| `TestExecution` | Bản ghi bất biến: kết quả, actual result, notes, người/thời điểm, revision và JSON snapshot của test |
| `ExecutionRequirementVersion` | Tập phiên bản yêu cầu được test trong một execution, không bị thay bằng baseline mới sau đó |
| `Defect` | Nguồn MANUAL/EXECUTION; execution phát hiện riêng với test và tập phiên bản được chọn cho retest |
| `DefectRequirementVersion` | Phiên bản chịu ảnh hưởng tại lúc phát hiện; lỗi thủ công không đóng góp coverage |
| `DefectStatusHistory` | Người, thời điểm, trạng thái trước/sau, ghi chú, execution retest nếu có |

Những quan hệ lịch sử dùng `onDelete: Restrict`; nghiệp vụ lưu trữ dùng status thay xóa dây chuyền. API kiểm tra tài nguyên tham chiếu cùng project vì các ID riêng lẻ không tự bảo đảm điều đó. Hợp đồng endpoint chính xác ở [IMPLEMENTED_API.md](IMPLEMENTED_API.md).

## 2. Baseline và hiệu lực bằng chứng

```mermaid
sequenceDiagram
    participant PM as PM / Developer
    participant API as NestJS
    participant DB as PostgreSQL
    participant QA as Tester
    PM->>API: Lưu nội dung mới + expectedRevision
    API->>DB: Transaction tạo snapshot nháp
    Note over DB: Baseline cũ giữ nguyên
    PM->>API: Gửi duyệt đúng revision
    PM->>API: PM duyệt đúng revision
    API->>DB: Transaction đổi baseline + mark suspect + thông báo
    QA->>API: Rà soát từng liên kết với version hiện hành
    API->>DB: Cập nhật dấu rà soát, không tạo execution
    QA->>API: Chạy test và ghi kết quả
    API->>DB: Execution mới + snapshot + tập version
```

- Snapshot nội dung không ghi đè. Submit/approve được phép cập nhật metadata review của snapshot.
- Một test có thể liên kết nhiều yêu cầu; `needsReview` được suy ra nếu còn ít nhất một liên kết NEEDS_REVIEW.
- So sánh revision test và **toàn bộ tập** baseline để xác định execution hiện hành. Không chỉ so sánh số phiên bản của một requirement.
- Sau thay đổi baseline/nội dung test, bằng chứng cũ vẫn được xem trong lịch sử, nhưng không dùng làm PASS hiện hành.
- Ghi kết quả không tự review liên kết; review không tự tạo kết quả kiểm thử.

## 3. Vòng đời lỗi và quyền

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> ASSIGNED: PM phân công
    NEW --> REJECTED: PM từ chối có lý do
    ASSIGNED --> IN_PROGRESS: Developer được giao
    IN_PROGRESS --> RESOLVED: Developer ghi cách xử lý
    RESOLVED --> CLOSED: Retest mới PASSED
    RESOLVED --> REOPENED: Retest mới FAILED
    RESOLVED --> RETEST: Retest BLOCKED / SKIPPED
    RETEST --> CLOSED: Execution mới PASSED
    RETEST --> REOPENED: Execution mới FAILED
    RETEST --> RETEST: BLOCKED / SKIPPED
    REOPENED --> IN_PROGRESS: Developer xử lý lại
```

Retest lưu cấu hình test/revision/baseline đã chọn; nếu cấu hình thay đổi trước khi ghi kết quả, phải chọn lại để tránh đóng lỗi bằng bằng chứng cũ. Hành động retest ghi execution và chuyển trạng thái trong một transaction: RESOLVED có thể chuyển trực tiếp CLOSED/REOPENED khi có kết quả; RETEST biểu thị lượt bị BLOCKED/SKIPPED còn chờ kiểm tra. Execution nguồn được giữ nguyên, execution retest nằm trong lịch sử trạng thái. Một execution FAILED có thể phát sinh nhiều lỗi; không nhân bản liên kết coverage.

| Hành động | PM | Developer | Tester |
| --- | --- | --- | --- |
| Xem dữ liệu project có membership | Có | Có | Có |
| Project/thành viên, duyệt baseline, phân công/từ chối lỗi | Có | Không | Không |
| Tạo/sửa nháp yêu cầu, gửi duyệt | Có | Có | Không |
| Test Plan/Case, liên kết, rà soát, execution, tạo lỗi | Không | Không | Có |
| Bắt đầu/resolve lỗi được giao | Không tự đóng | Có | Không |
| Chọn test retest và ghi kết quả để đóng/mở lại | Không | Không | Có |

Backend kiểm tra membership mỗi request và project của mọi ID liên quan. Token dùng nhận diện người dùng; UI chỉ hỗ trợ hiển thị quyền.

## 4. API và frontend

Prefix REST `/api/v1`; API trả ID thực, mã chỉ là nhãn hiển thị. Các lệnh duyệt/review/resolve/retest được tách khỏi PATCH dữ liệu thông thường. Các mutation có revision trả HTTP 409 khi dữ liệu đã đổi; frontend giữ nội dung form để người dùng đối chiếu trước khi tải lại.

Frontend dùng router theo project/tài nguyên, API client có `VITE_API_BASE_URL` và TanStack Query. Query key chứa project ID để tránh dữ liệu project trước xuất hiện trong project sau. Khi mutation thành công, vô hiệu hóa các truy vấn danh sách/chi tiết/truy vết/dashboard liên quan. Dashboard dùng số liệu backend cùng nguồn với export.

Các bản v1 của Domain/ERD/traceability được giữ trong [archive trước rà soát](../archive/sprint2-pre-review-20261010/). Bản v2 ngày 10/10 hiện nằm tại [DOMAIN_MODEL.md](DOMAIN_MODEL.md), [DATABASE_ERD.md](DATABASE_ERD.md) và [TRACEABILITY_MATRIX_AND_TEST_FLOW.md](TRACEABILITY_MATRIX_AND_TEST_FLOW.md), tách mô hình mong đợi với giới hạn triển khai. Khi có khác biệt, đối chiếu source/schema/migration và các giới hạn trong [hợp đồng API](IMPLEMENTED_API.md); việc có tài liệu không thay thế review hoặc nghiệm thu.
