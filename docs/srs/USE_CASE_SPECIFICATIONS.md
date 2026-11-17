# Đặc tả Use Case ReqQuality

> Mã tài liệu: DOC-SRS-03 · Phiên bản: 2.0 · Ngày rà soát: 10/10/2026.
> Sprint 2: 28/09–11/10/2026 · Quốc Hướng chủ trì, Đức Huy phối hợp/review chéo.
> **Trạng thái: Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận.**

Bản này mô tả kết quả mong đợi của nghiệp vụ và đối chiếu tĩnh với [mô hình](../architecture/IMPLEMENTATION_MODEL.md), [phụ lục SRS](IMPLEMENTATION_AMENDMENT.md), [API](../architecture/IMPLEMENTED_API.md), [schema](../../project/backend/prisma/schema.prisma) và controller/service. Nguồn phạm vi là [Noi Dung.md](../../Noi%20Dung.md). Bản trước rà soát giữ tại [archive](../archive/sprint2-pre-review-20261010/srs/USE_CASE_SPECIFICATIONS.md). Quốc Hướng và Đức Huy chưa được ghi nhận xác nhận bản này; không có kiểm chứng runtime/UAT hoặc phê duyệt GVHD trong đợt rà soát.

## 1. Tác nhân và ranh giới hệ thống

| Tác nhân | Nhu cầu/chức năng |
| --- | --- |
| Người dùng chưa xác thực | Đăng ký, đăng nhập |
| Người dùng đã xác thực | Xem danh tính, tạo dự án và xem các dự án có membership |
| Project Manager (PM) | Quản trị dự án/thành viên, yêu cầu/duyệt baseline, phân công/reject lỗi, theo dõi và xuất dữ liệu |
| Developer | Xem nghiệp vụ; tạo/sửa nháp và gửi duyệt; xử lý lỗi được giao đến RESOLVED |
| Tester | Lập plan/case/link; review, execution; ghi lỗi, retest để CLOSED/REOPENED |

PM/Developer/Tester là vai trò trong từng ProjectMember, không phải quyền toàn cục. Cơ chế tính metrics, đánh suspect và gửi notification là xử lý bên trong ReqQuality, không đưa chính hệ thống làm tác nhân ngoài biên.

```mermaid
flowchart LR
    VISITOR["Người dùng"] --> AUTH["UC-09: Đăng ký / đăng nhập"]
    MEMBER["Thành viên dự án"] --> NAV["UC-10: Chuyển dự án"]
    MEMBER --> TRACE["UC-07: Truy vết"]
    MEMBER --> DASH["UC-08 / UC-15: Chỉ số / export"]
    MEMBER --> NOTICE["UC-12: Thông báo"]
    PM["Project Manager"] --> PROJECT["UC-01 / UC-13: Dự án / thành viên"]
    PM --> REQ["UC-02: Yêu cầu / baseline"]
    DEV["Developer"] --> REQ
    PM --> BUG["UC-06: Ghi nhận / xử lý lỗi"]
    DEV --> BUG
    TESTER["Tester"] --> PLAN["UC-14: Test Plan"]
    TESTER --> CASE["UC-04: Test Case / liên kết"]
    TESTER --> REVIEW["UC-03: Rà soát tác động"]
    TESTER --> EXEC["UC-05: Execution"]
    TESTER --> BUG
    TESTER --> RETEST["UC-11: Retest"]
```

Sơ đồ Mermaid trên là bản tổng quan chức năng; ma trận quyền chính xác tại [User Stories, mục 2](USER_STORIES_DETAILED.md). Không hiểu việc cùng nối tới một Use Case là mọi actor có mọi quyền bên trong.

## 2. Tiền điều kiện và xử lý chung

- Với dữ liệu theo project: JWT hợp lệ, có membership và vai trò phù hợp; kiểm tra project của từng ID tham chiếu.
- Với ghi requirement, plan/case/link/execution/defect và membership: dự án chưa ARCHIVED. PM quản trị metadata/trạng thái project và thành viên đánh dấu thông báo của mình đã đọc là ngoại lệ hiện có. Các hiện vật deprecated/archive giữ lịch sử, không dùng xóa dây chuyền bằng chứng.
- Lệnh có expectedRevision phải đúng dữ liệu người dùng đã đọc. Xung đột trả 409; lỗi không để ghi dở dang.
- Dữ liệu không hợp lệ trả 400; chưa xác thực 401; không có quyền 403; không tìm thấy hiện vật trong ngữ cảnh 404; xung đột trạng thái/dữ liệu 409.
- UI có loading/empty/error/read-only, giữ nội dung form khi lỗi và chặn gửi trùng. AC mô tả hành vi cần kiểm tra, không phải kết quả test đã chạy.
- RequirementVersion dùng v1/v2…; working head DRAFT/UNDER_REVIEW/APPROVED tách approved baseline. Ma trận VERIFIED không tự đổi Requirement.status.

## 3. Đặc tả chi tiết

### UC-01: Tạo và quản lý dự án
- **Actor:** Người dùng xác thực tạo; PM của dự án quản lý.
- **Tiền điều kiện:** Đã đăng nhập; khi cập nhật đã có membership PM.
- **Kích hoạt:** Chọn tạo dự án hoặc mở cài đặt dự án.
- **Luồng chính:**
  1. Nhập key 2–10 ký tự bắt đầu bằng chữ, tên, mô tả và ngày.
  2. Hệ thống chuẩn hóa key in hoa, kiểm tra dữ liệu và tính duy nhất.
  3. Tạo Project và membership PM cho người tạo.
  4. Người dùng mở project; PM có thể cập nhật metadata/trạng thái dự án.
- **Luồng khác/lỗi:** Key trùng bị từ chối; ngày kết thúc trước ngày bắt đầu báo lỗi; thành viên không phải PM không sửa metadata.
- **Hậu điều kiện:** Dữ liệu và quyền của project được xác định; dự án mới không tự có test/PASS/lỗi.
- **Endpoint:** POST /api/v1/projects; GET/PATCH /api/v1/projects/:projectId.
- **Ghi chú cần xác nhận:** API quản trị project hiện cho PM cập nhật metadata/trạng thái kể cả project ARCHIVED; giới hạn chỉ đọc trong bản này áp dụng ghi hiện vật và membership. Nhóm cần xác nhận chính sách mở lại project.

### UC-02: Quản lý backlog, snapshot và baseline
- **Actor:** Mọi thành viên xem; PM/Developer tạo và sửa DRAFT/gửi; PM tạo nháp từ head đã review, duyệt/archive.
- **Tiền điều kiện:** Điều kiện chung; với duyệt, working head UNDER_REVIEW; mutation có revision hiện hành.
- **Kích hoạt:** Tìm/lọc yêu cầu, tạo/sửa, xem lịch sử, gửi/duyệt.
- **Luồng chính:**
  1. Xem/tìm/lọc Requirement; chọn USER_STORY để xem backlog.
  2. Tạo FR/NFR/User Story với description và AC riêng; server sinh mã, snapshot v1 DRAFT.
  3. Lưu nội dung mới tạo v(n+1) DRAFT; giữ approvedVersionId cũ.
  4. PM/Developer gửi đúng revision, snapshot chuyển UNDER_REVIEW.
  5. PM duyệt đúng revision; snapshot APPROVED và trở thành baseline, các links tới version khác cần review, gửi thông báo.
  6. Thành viên xem lịch sử, phân biệt head và baseline; PM có thể archive yêu cầu, giữ bằng chứng.
- **Luồng khác/lỗi:** Tester ghi yêu cầu hoặc Developer duyệt bị từ chối; Developer không sửa head đã gửi/duyệt; revision stale trả 409; assignee phải cùng project.
- **Hậu điều kiện:** Snapshot bất biến về nội dung. Trong luồng lưu/gửi/duyệt, lưu nháp hoặc submit giữ baseline; approval mới đổi baseline và đánh link suspect. Archive yêu cầu/test, sửa test hoặc thay tập liên kết cũng có thể làm bằng chứng cũ mất hiệu lực hiện hành mà không cần approval mới.
- **Endpoint:** GET/POST /projects/:projectId/requirements; GET/PATCH /requirements/:id; GET /versions; POST /submit, /approve, /archive trong cùng project.
- **AC liên kết:** US-05–US-09; không có lệnh major/minor hoặc tự đổi IN_DEVELOPMENT/VERIFIED trong API hiện hành.

### UC-03: Rà soát liên kết khi baseline đổi
- **Actor:** Tester; approval của PM trong UC-02 là trigger.
- **Tiền điều kiện:** Link của cùng project đang NEEDS_REVIEW; Requirement có baseline hiện hành.
- **Kích hoạt:** Thông báo hoặc bộ lọc “Cần rà soát”.
- **Luồng chính:**
  1. Tester xem version cũ/mới và các links bị ảnh hưởng.
  2. Nếu cần, sửa TestCase steps/expectedResult, tăng revision của test.
  3. Chọn từng link và xác nhận đã rà soát với requirementVersionId của baseline hiện hành.
  4. Hệ thống cập nhật reviewedVersionId, trạng thái VALID, người/thời điểm; needsReview của test được suy ra từ links còn lại.
- **Luồng khác/lỗi:** Baseline đổi trước khi review thì từ chối version không hiện hành; link B chưa review vẫn giữ cảnh báo khi review A; user ngoài dự án không review.
- **Hậu điều kiện:** Link được đồng bộ đúng baseline; không tự tạo execution/PASS; phải UC-05 để có bằng chứng mới.
- **Endpoint:** POST /api/v1/projects/:projectId/links/:id/review.

### UC-04: Quản lý Test Case và liên kết yêu cầu
- **Actor:** Tester ghi; mọi thành viên xem.
- **Tiền điều kiện:** Điều kiện chung; link chỉ tới requirement có baseline đã duyệt.
- **Kích hoạt:** Tạo/sửa case, tra cứu thư viện, link/unlink.
- **Luồng chính:**
  1. Tester nhập title, preconditions, steps, testData, expectedResult, priority và DRAFT/READY.
  2. Chọn plan cùng project nếu cần; lưu case với mã/ID và revision.
  3. Chọn một hoặc nhiều requirement có baseline và tạo từng link duy nhất theo cặp.
  4. Tra cứu theo plan/status/priority/needsReview/search; có thể sửa case hoặc gỡ link hiện tại.
- **Luồng khác/lỗi:** Case được tạo chưa có link nhưng chưa chạy được; requirement chưa duyệt bị từ chối link; ID ngoài project hoặc cặp trùng không tạo quan hệ sai/bản sao.
- **Hậu điều kiện:** TestCase và RequirementTestCase nhất quán; sửa case không ghi đè execution cũ; unlink không xóa bằng chứng lịch sử.
- **Endpoint:** GET/POST/PATCH test-cases; POST links; DELETE links/:id, tất cả dưới /api/v1/projects/:projectId.

### UC-05: Ghi nhận Test Execution
- **Actor:** Tester.
- **Tiền điều kiện:** READY case có ≥1 link; các link hoạt động đã review đúng baseline; revision test và toàn bộ version IDs còn hiện hành; nếu chọn plan thì case thuộc plan đó.
- **Kích hoạt:** Chọn chạy test.
- **Luồng chính:**
  1. Mở form theo cấu hình case/revision/tập baseline.
  2. Thực hiện steps trên môi trường/build đã chọn.
  3. Chọn PASSED/FAILED/BLOCKED/SKIPPED, nhập actualResult và ghi chú.
  4. Gửi expectedRevision và toàn bộ expectedRequirementVersionIds; hệ thống kiểm tra rồi lưu execution snapshot bất biến.
  5. Nếu FAILED, hiển thị hành động tạo lỗi UC-06, người dùng kiểm tra severity/priority trước lưu.
- **Luồng khác/lỗi:** Test chưa link hoặc suspect không chạy; revision/baseline thay đổi trả 409; lỗi lưu giữ form; FAILED không bắt buộc tự sinh một lỗi nếu Tester chưa xác nhận.
- **Hậu điều kiện:** Có bằng chứng đúng cấu hình; history giữ nguyên; metrics cập nhật; không tự review link.
- **Endpoint:** POST /api/v1/projects/:projectId/executions; GET /executions/:id.

### UC-06: Tạo, phân công và xử lý lỗi
- **Actor:** Tester tạo; PM phân công/reject; Developer được giao start/resolve; mọi thành viên xem.
- **Tiền điều kiện:** Điều kiện chung. EXECUTION chọn FAILED; MANUAL chọn ≥1 approved baseline. Chuyển trạng thái đúng revision.
- **Kích hoạt:** Tạo lỗi từ FAILED hoặc thủ công; chọn hành động trong chi tiết lỗi.
- **Luồng chính:**
  1. Tester nhập title/description/steps/severity/priority và xác nhận nguồn.
  2. Tạo lỗi NEW, giữ execution và tập version lúc phát hiện; nhiều lỗi có thể cùng một FAILED.
  3. PM giao Developer cùng project, lỗi chuyển ASSIGNED.
  4. Developer được giao start từ ASSIGNED/REOPENED sang IN_PROGRESS.
  5. Developer resolve, nhập resolutionNotes; lỗi RESOLVED, ghi resolvedAt và thông báo Tester.
  6. Tester tiếp tục UC-11, không dùng resolve để đóng lỗi.
- **Luồng khác/lỗi:** PM chỉ reject NEW, bắt buộc lý do; có thể phân công/phân công lại NEW/ASSIGNED/IN_PROGRESS/REOPENED → ASSIGNED. Người không được giao không start/resolve; nguồn không FAILED bị từ chối; MANUAL không tăng coverage.
- **Hậu điều kiện:** DefectStatusHistory giữ người/thời điểm/note/trạng thái; nguồn phát hiện không đổi khi test/baseline đổi.
- **Endpoint:** GET/POST /defects; GET /defects/:id; POST /assign, /start, /resolve, /reject trong project.

### UC-07: Xem truy vết thuận/ngược và orphan
- **Actor:** Mọi thành viên.
- **Tiền điều kiện:** Có membership; dữ liệu có thể rỗng.
- **Kích hoạt:** Mở ma trận hoặc truy nguồn từ lỗi.
- **Luồng chính:**
  1. Hệ thống lấy requirement hoạt động, baseline/head, tests, execution hợp cấu hình và defects liên quan.
  2. Hiển thị ORPHAN/NEEDS_REVIEW/IN_PROGRESS/AT_RISK/VERIFIED, số test và kết quả riêng với coverage.
  3. Người dùng nhận diện orphan/suspect/lỗi mở và mở chi tiết hiện vật.
  4. Từ defect EXECUTION đi qua execution snapshot đến version nguồn; MANUAL đi qua DefectRequirementVersion.
  5. Phân biệt kết quả hiện hành với lịch sử, giữ ngữ cảnh/bộ lọc UI khi xem chi tiết.
- **Luồng khác/lỗi:** Chưa có dữ liệu hiển thị empty; lỗi API có retry. Baseline/test hoặc tập yêu cầu hoạt động đổi không dùng latest PASS bất kỳ làm PASS hiện hành; ví dụ archive A của test liên kết A/B làm tập version hiện hành khác execution cũ, B cần test mới. Một test nhiều yêu cầu hoặc nhiều lỗi không nhân coverage.
- **Hậu điều kiện:** Đọc/truy vết không thay dữ liệu, không tự review hoặc xác minh yêu cầu.
- **Endpoint:** GET /api/v1/projects/:projectId/traceability; các GET chi tiết hiện vật.

### UC-08: Theo dõi chỉ số và phân bố lỗi
- **Actor:** Mọi thành viên.
- **Tiền điều kiện:** Có membership; không yêu cầu đã có execution.
- **Kích hoạt:** Mở dashboard.
- **Luồng chính:**
  1. Tải metrics cùng nguồn dữ liệu truy vết.
  2. Hiển thị coverage liên kết, baseline coverage, orphan, execution/pass rate, lỗi mở và phân bố đủ năm severity.
  3. Thể hiện rõ đơn vị/mẫu số, blocked/skipped/chưa chạy và trạng thái “Chưa có dữ liệu”.
  4. Đọc danh sách công việc cần xử lý và tới hiện vật liên quan.
- **Luồng khác/lỗi:** Mẫu số 0 là null; PASS stale không cộng vào số đạt hiện hành; lỗi REJECTED không tính mật độ lỗi theo định nghĩa hiện hành.
- **Hậu điều kiện:** Chỉ số kiểm thử/tiến độ đọc được; không tạo điểm ISO hoặc xác nhận đạt ngưỡng nghiệm thu.
- **Endpoint:** GET /api/v1/projects/:projectId/metrics.

### UC-09: Đăng ký và đăng nhập
- **Actor:** Người dùng chưa xác thực.
- **Tiền điều kiện:** Chưa cần membership; đăng nhập dùng tài khoản hoạt động.
- **Kích hoạt:** Gửi form register/login.
- **Luồng chính:**
  1. Đăng ký email, tên và mật khẩu hợp lệ hoặc nhập thông tin tài khoản có sẵn.
  2. Kiểm tra/băm mật khẩu khi đăng ký, xác thực khi đăng nhập.
  3. Cấp access token; người dùng mở danh sách dự án có membership.
- **Luồng khác/lỗi:** Dữ liệu sai 400; email trùng xung đột; đăng nhập sai 401; quá giới hạn xác thực 429. JWT hiện hành 8 giờ, chưa refresh-token/khóa tài khoản 15 phút.
- **Hậu điều kiện:** Danh tính được xác định; không cấp role PM toàn cục.
- **Endpoint:** POST /api/v1/auth/register, /login; GET /api/v1/auth/me.

### UC-10: Chọn dự án và giữ ngữ cảnh
- **Actor:** Người dùng đã xác thực.
- **Tiền điều kiện:** Có ít nhất một project để chọn hoặc dùng empty state tạo mới.
- **Kích hoạt:** Chọn project, refresh, deep link hoặc nút back.
- **Luồng chính:**
  1. Tải danh sách project có membership và role tương ứng.
  2. Chọn project; URL/query cache dùng projectId.
  3. Tải đúng dữ liệu/quyền, hiển thị loading trong khi đổi ngữ cảnh.
- **Luồng khác/lỗi:** Không có project hiển thị empty; project không tham gia bị từ chối; cache cũ không hiện như dữ liệu project mới.
- **Hậu điều kiện:** Mọi thao tác tiếp theo có đúng projectId; không sửa hồ sơ người dùng.
- **Endpoint:** GET /api/v1/projects; GET /projects/:projectId và /auth/me.

### UC-11: Chọn cấu hình xác minh và retest
- **Actor:** Tester.
- **Tiền điều kiện mục tiêu:** Defect RESOLVED/RETEST; xác nhận target sau RESOLVED gần nhất. READY case phủ tất cả requirements nguồn, các link review đúng baseline; pin revision và toàn bộ version IDs.
- **Kích hoạt:** Nhận thông báo chờ retest hoặc mở lỗi đã resolve.
- **Luồng chính:**
  1. Tester đọc resolutionNotes và chọn test xác minh với ghi chú.
  2. Hệ thống lưu target gồm test ID/revision/tập baseline, giữ nguyên nguồn phát hiện.
  3. Tester chạy lại, nhập outcome/actualResult/notes và gửi expectedRevision.
  4. Trong transaction, hệ thống tạo execution mới và history; PASSED → CLOSED, FAILED → REOPENED, BLOCKED/SKIPPED → RETEST.
- **Luồng khác/lỗi:** Target thiếu/sai phạm vi hoặc stale bị từ chối; baseline/test đổi yêu cầu chọn lại. Không nhận executionId/PASS có sẵn để đóng lỗi. Developer không retest/close.
- **Hậu điều kiện:** Nguồn phát hiện giữ nguyên; lịch sử có execution retest mới; nếu chưa đạt giữ luồng xử lý.
- **Endpoint:** POST /api/v1/projects/:projectId/defects/:id/verification và /retest.
- **Hạn chế triển khai:** Rà soát tĩnh defects.service.ts cho thấy chọn target trước RESOLVED còn được phép và retest chưa cưỡng chế thứ tự thời gian. Tiền điều kiện mục tiêu/AC US-17 cần sửa và kiểm thử riêng; chưa ghi đã đạt.

### UC-12: Đọc thông báo trong ứng dụng
- **Actor:** Mọi thành viên nhận thông báo của mình.
- **Tiền điều kiện:** Có membership; thông báo thuộc user/project hiện hành.
- **Kích hoạt:** Mở danh sách thông báo baseline thay đổi, lỗi được giao hoặc chờ retest.
- **Luồng chính:**
  1. Tải thông báo đọc/chưa đọc của người dùng.
  2. Chọn thông báo để mở hiện vật liên quan.
  3. Đánh dấu một thông báo hoặc tất cả thông báo của mình đã đọc.
- **Luồng khác/lỗi:** ID thông báo của người khác không được cập nhật; hiện vật chỉ đọc/không còn quyền phải phản hồi phù hợp.
- **Hậu điều kiện:** readAt thay đổi cho đúng người, kể cả project ARCHIVED; không gửi email/thông báo bên ngoài. Đây là ngoại lệ cho phép cập nhật trạng thái đọc, không mở lại quyền ghi hiện vật nghiệp vụ.
- **Endpoint:** GET /notifications; POST /notifications/:id/read, /notifications/read-all trong project.

### UC-13: Quản lý membership
- **Actor:** PM; mọi thành viên xem danh sách.
- **Tiền điều kiện:** Dự án chưa ARCHIVED khi ghi; tài khoản đích đã đăng ký/hoạt động.
- **Kích hoạt:** Thêm, đổi role hoặc gỡ thành viên.
- **Luồng chính:**
  1. PM nhập email đã đăng ký và chọn PM/Developer/Tester.
  2. Hệ thống tạo membership duy nhất; danh sách hiển thị tài khoản/role.
  3. PM có thể đổi role hoặc gỡ thành viên, bảo đảm còn ít nhất một PM.
- **Luồng khác/lỗi:** Email không tồn tại/ngừng hoạt động 404; cặp trùng bị từ chối; PM cuối cùng không được gỡ/hạ role; memberId phải thuộc project.
- **Hậu điều kiện:** Quyền request sau lấy từ membership mới; không gửi thư mời.
- **Endpoint:** GET/POST /projects/:projectId/members; PATCH/DELETE /members/:memberId.

### UC-14: Lập và điều chỉnh Test Plan
- **Actor:** Tester ghi; mọi thành viên xem.
- **Tiền điều kiện:** Điều kiện chung; các test được chọn cùng project.
- **Kích hoạt:** Tạo/sửa/archive kế hoạch.
- **Luồng chính:**
  1. Nhập title/objectives/scope/entryCriteria/exitCriteria/environment/ngày.
  2. Chọn test từ thư viện; một case có thể nằm trong nhiều plans.
  3. Lưu plan và TestPlanCase; người dùng xem danh sách test và execution theo plan.
  4. Sửa/archiving có revision, giữ lịch sử execution đã thuộc plan.
- **Luồng khác/lỗi:** Test ngoài project bị từ chối; revision stale 409; thay membership plan không ghi đè snapshot lần chạy cũ.
- **Hậu điều kiện:** Plan phản ánh phạm vi đợt kiểm thử; entry/exit là nội dung quản lý, chưa suy ra tự động đạt các ngưỡng.
- **Endpoint:** GET/POST /test-plans; GET/PATCH /test-plans/:id; POST /archive trong project.

### UC-15: Xuất dữ liệu và tổng hợp báo cáo
- **Actor:** Mọi thành viên; PM tổng hợp báo cáo học phần.
- **Tiền điều kiện:** Có membership, có quyền đọc dữ liệu theo project.
- **Kích hoạt:** Chọn export CSV/HTML hoặc in PDF.
- **Luồng chính:**
  1. Chọn resource yêu cầu/lỗi/traceability và bộ lọc.
  2. Hệ thống xuất toàn bộ kết quả phù hợp, không chỉ trang hiện tại.
  3. CSV giữ tiếng Việt và vô hiệu nội dung có thể thành công thức; HTML tổng hợp có chế độ in PDF.
  4. PM dùng dữ liệu làm minh chứng, bổ sung nội dung thực tế và xác nhận riêng báo cáo theo mẫu GVHD.
- **Luồng khác/lỗi:** Chưa có dữ liệu có thông báo phù hợp; lỗi API không tạo thông báo xuất thành công giả; thống kê toàn dự án có nhãn riêng, không nhầm là số dòng đã lọc.
- **Hậu điều kiện:** Có artifact hỗ trợ review/báo cáo; không tự nộp Drive, không xác nhận nội dung học phần thay nhóm.
- **Endpoint:** GET /api/v1/projects/:projectId/export?format=csv|html&resource=requirements|defects|traceability.

## 4. Mapping đầy đủ Story → Use Case → thực thể

| Story | Use Case | Thực thể chính |
| --- | --- | --- |
| US-01 | UC-09 | User |
| US-02 | UC-01 | Project, ProjectMember |
| US-03 | UC-13 | User, ProjectMember |
| US-04 | UC-10 | User, Project, ProjectMember |
| US-05 | UC-02 | Requirement, RequirementVersion |
| US-06 | UC-02 | Requirement |
| US-07 | UC-02 | RequirementVersion, RequirementTestCase, Notification |
| US-08 | UC-02 | Requirement, RequirementVersion |
| US-09 | UC-02 | RequirementVersion |
| US-10 | UC-14 | TestPlan, TestPlanCase |
| US-11 | UC-04 | TestCase |
| US-12 | UC-04 | RequirementTestCase, RequirementVersion |
| US-13 | UC-04 | TestCase, TestPlanCase, RequirementTestCase |
| US-14 | UC-05 | TestExecution, ExecutionRequirementVersion |
| US-15 | UC-06 | Defect, DefectRequirementVersion, TestExecution |
| US-16 | UC-06 | Defect, DefectStatusHistory, Notification |
| US-17 | UC-11 | Defect, TestExecution, ExecutionRequirementVersion, DefectStatusHistory |
| US-18 | UC-06 | Defect |
| US-19 | UC-07 | Requirement, RequirementTestCase, TestExecution, Defect |
| US-20 | UC-07 | Requirement, RequirementTestCase |
| US-21 | UC-03, UC-12 | RequirementTestCase, RequirementVersion, Notification |
| US-22 | UC-07 | DefectRequirementVersion, TestExecution, ExecutionRequirementVersion |
| US-23 | UC-08 | Requirement, RequirementTestCase, TestExecution, Defect |
| US-24 | UC-08 | Defect |
| US-25 | UC-15 | Requirement, Defect, dữ liệu ma trận/chỉ số tổng hợp |

Đây là truy vết tài liệu phân tích, không phải danh sách test case đã thực thi. Các AC nghiệp vụ và kịch bản kiểm chứng tại User Stories/SQA phải được nhóm review trước nghiệm thu.

## 5. Tham chiếu thiết kế và điểm chờ xác nhận

| Thiết kế đã lưu | Use Case liên quan |
| --- | --- |
| [Figma danh sách 5:9](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=5-9) | UC-02, UC-07 |
| [Figma chi tiết 5:262](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=5-262) | UC-02, UC-03, UC-07 |
| [Figma ma trận 5:450](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=5-450) | UC-03, UC-07 |

Nguồn frame là [FIGMA_3_SCREENS_SPECIFICATION.md](../architecture/FIGMA_3_SCREENS_SPECIFICATION.md); chỉ tham chiếu thiết kế, chưa mở lại Figma/kiểm chứng prototype trực tiếp ngày 10/10. Không đưa commit hash/Git traceability, AI/RAG vào Use Case Đồ án 1. Câu hỏi về người duyệt độc lập, vòng đời tiến độ yêu cầu, mục tiêu hiệu năng và giới hạn retest tập trung tại [User Stories, mục 5](USER_STORIES_DETAILED.md); chính sách quản trị/mở lại project ARCHIVED ở UC-01 cũng cần nhóm xác nhận.
