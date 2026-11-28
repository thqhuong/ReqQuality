# Đặc tả User Story và tiêu chí nghiệm thu ReqQuality

> Mã tài liệu: DOC-SRS-02 · Phiên bản: 2.0 · Ngày rà soát: 10/10/2026.
> Sprint 2: 28/09–11/10/2026 · Nhóm 05: Quốc Hướng (trưởng nhóm), Đức Huy.
> **Trạng thái: Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận.**

| Kiểm soát tài liệu | Nội dung |
| --- | --- |
| Phụ trách yêu cầu | Trần Hữu Quốc Hướng; phần kiểm thử/lỗi do Nguyễn Lê Đức Huy phối hợp |
| Review của nhóm | Quốc Hướng: chờ xác nhận; Đức Huy: chờ xác nhận |
| Nguồn phạm vi | [Noi Dung.md](../../Noi%20Dung.md) |
| Nguồn quy tắc | [IMPLEMENTATION_AMENDMENT.md](IMPLEMENTATION_AMENDMENT.md), [IMPLEMENTATION_MODEL.md](../architecture/IMPLEMENTATION_MODEL.md), [IMPLEMENTED_API.md](../architecture/IMPLEMENTED_API.md), [schema.prisma](../../project/backend/prisma/schema.prisma) và controller/service hiện có |
| Lịch sử | Bản trước rà soát giữ tại [bản lưu 10/10](../archive/sprint2-pre-review-20261010/srs/USER_STORIES_DETAILED.md) |
| Giới hạn | AC là kết quả mong đợi để kiểm tra; đọc mã tĩnh không xác nhận runtime, UAT, GVHD duyệt hay hai thành viên đã hoàn thành trước đây |

## 1. Quy tắc dùng chung

Mỗi Story giữ ID của [Product Backlog](PRODUCT_BACKLOG.md), có actor, giá trị nghiệp vụ, quy tắc và AC Given–When–Then. Story point và ưu tiên là ước lượng nội bộ, không phải phần trăm tiến độ.

1. JWT xác định người dùng; vai trò lấy từ ProjectMember theo từng dự án. Tất cả ID tham chiếu phải thuộc đúng dự án và người dùng phải có membership. UI ẩn nút không thay thế kiểm tra ở API.
2. Requirement có ID ổn định. Mỗi lần lưu nội dung tạo RequirementVersion mới theo thứ tự v1, v2, v3…; working head và approved baseline được phân biệt. Không dùng major/minor trong hợp đồng hiện tại.
3. Snapshot giữ title, description, acceptanceCriteria, type, priority, storyPoints, lý do và người sửa. Nội dung cũ không bị ghi đè; submit/approve cập nhật metadata review của snapshot.
4. Chỉ phê duyệt baseline mới làm liên kết cũ NEEDS_REVIEW. Lưu nháp giữ baseline và bằng chứng kiểm thử của baseline cũ.
5. RequirementTestCase là quan hệ nhiều–nhiều, duy nhất theo cặp Requirement–TestCase, lưu reviewedVersionId; không chứa defectId. TestPlanCase cho phép một test ở nhiều kế hoạch.
6. Review liên kết và chạy test là hai việc độc lập. Execution lưu revision/nội dung test và toàn bộ tập version yêu cầu đang hoạt động; PASS cũ không xác minh cấu hình mới. Sửa test, archive yêu cầu/test hoặc thay tập liên kết cũng có thể làm bằng chứng cũ không còn hiện hành dù không duyệt baseline mới.
7. Lỗi từ FAILED giữ execution nguồn; lỗi thủ công giữ phiên bản yêu cầu. Một execution có thể sinh nhiều lỗi; lỗi thủ công không làm tăng coverage.
8. Archive/deprecate giữ lịch sử. Khi dự án ARCHIVED, chặn ghi requirement, plan/case/link/execution/defect và membership; PM vẫn có thể quản trị metadata/trạng thái project, thành viên vẫn đánh dấu thông báo của mình đã đọc. Các mutation có expectedRevision trả 409 khi dữ liệu đã đổi.
9. DRAFT/UNDER_REVIEW/APPROVED là trạng thái review của snapshot. VERIFIED của ma trận là kết quả tổng hợp kiểm thử, không phải lệnh đổi Requirement.status. IN_DEVELOPMENT/VERIFIED còn có trong enum nhưng chưa có luồng API đổi tiến độ; xem mục 5.

## 2. Ma trận vai trò

| Hành động trong dự án đã tham gia | PM | Developer | Tester |
| --- | --- | --- | --- |
| Xem dự án, thành viên, yêu cầu, test, execution, lỗi, ma trận, dashboard; export | Có | Có | Có |
| Quản lý dự án/thành viên | Có | Không | Không |
| Tạo yêu cầu; sửa working head DRAFT; gửi duyệt | Có | Có | Không |
| Tạo nháp mới khi working head đã gửi/đã duyệt; duyệt baseline; archive yêu cầu | Có | Không | Không |
| Tạo/sửa/archive Test Plan và Test Case; link/unlink/review | Không | Không | Có |
| Chạy test; tạo lỗi; chọn test xác minh; retest đóng/mở lại lỗi | Không | Không | Có |
| Phân công/phân công lại hoặc từ chối lỗi | Có | Không | Không |
| Bắt đầu/resolve lỗi được giao | Không | Có | Không |
| Xem/đánh dấu đã đọc thông báo của mình | Có | Có | Có |

Tài khoản đã xác thực có thể tạo dự án mới và trở thành PM trong dự án đó; không cần có vai trò PM toàn cục.

## 3. Danh mục 25 Story

### EPIC-01 — Dự án và thành viên

#### US-01: Đăng ký và đăng nhập
- **Actor / phụ trách / ước lượng:** Người dùng / Đức Huy / 3 SP, Must.
- **Story:** Là người dùng, tôi muốn đăng ký và đăng nhập để truy cập các dự án mình tham gia.
- **Quy tắc:** Đăng ký dùng email, họ tên, mật khẩu 10–72 ký tự và tối đa 72 byte UTF-8; bcrypt cost 12 trong mã hiện có. Access token hiện có thời hạn 8 giờ; chưa có refresh-token hoặc khóa tài khoản 15 phút. API giới hạn số request xác thực theo IP.
- **AC:** Given tài khoản hợp lệ đang hoạt động, When đăng nhập đúng email/mật khẩu, Then nhận access token và xem được danh sách dự án được phép truy cập.
- **AC lỗi:** Given sai mật khẩu hoặc tài khoản ngừng hoạt động, When đăng nhập, Then nhận 401 và không được cấp token; dữ liệu đăng ký không hợp lệ bị từ chối, email trùng trả xung đột.

#### US-02: Tạo và quản lý dự án
- **Actor / phụ trách / ước lượng:** Người dùng xác thực; PM quản lý dự án / Quốc Hướng / 3 SP, Must.
- **Story:** Là người dùng, tôi muốn tạo một dự án để tổ chức riêng yêu cầu, kiểm thử và lỗi.
- **Quy tắc:** Key 2–10 ký tự, bắt đầu bằng chữ, chỉ A–Z và 0–9; server chuẩn hóa in hoa và kiểm tra duy nhất. Người tạo thành PM. Ngày kết thúc không trước ngày bắt đầu.
- **AC:** Given đã đăng nhập, When tạo dự án hợp lệ với key ECOMM, Then Project và membership PM được tạo, có thể mở không gian ECOMM.
- **AC lỗi:** Given dữ liệu ngày/key không hợp lệ hoặc key trùng, When lưu, Then không tạo dự án trùng/sai và hiển thị lỗi. Developer/Tester trong dự án không sửa metadata dự án.

#### US-03: Thêm và phân quyền thành viên
- **Actor / phụ trách / ước lượng:** PM / Quốc Hướng / 5 SP, Must.
- **Story:** Là PM, tôi muốn thêm tài khoản đã đăng ký bằng email và chọn vai trò để phối hợp đúng quyền.
- **Quy tắc:** Mỗi cặp project–user chỉ có một membership; ba vai trò PM/Developer/Tester. Chưa gửi email mời. Không xóa/hạ vai trò PM cuối cùng.
- **AC:** Given tài khoản đích đã đăng ký, When PM thêm với role TESTER, Then thành viên xuất hiện và được phép thao tác kiểm thử trong đúng dự án.
- **AC lỗi:** Given email không tồn tại hoặc thao tác làm mất PM cuối cùng, When lưu, Then từ chối, giữ membership hiện có.

#### US-04: Xem danh tính và chuyển dự án
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Quốc Hướng / 2 SP, Should.
- **Story:** Là thành viên nhiều dự án, tôi muốn xem danh tính và chuyển dự án để làm việc trong đúng ngữ cảnh.
- **Quy tắc:** Danh sách chỉ gồm dự án có membership; role có thể khác nhau giữa các dự án. Không bổ sung chức năng chỉnh sửa hồ sơ.
- **AC:** Given tham gia A và B với hai role khác nhau, When chọn B hoặc mở deep link B, Then URL, dữ liệu và quyền thuộc B; cache A không hiển thị thành dữ liệu B.
- **AC lỗi:** Given không tham gia C, When mở URL C bằng JWT hợp lệ, Then bị từ chối truy cập.

### EPIC-02 — Yêu cầu và phiên bản

#### US-05: Tạo FR/NFR/User Story
- **Actor / phụ trách / ước lượng:** PM hoặc Developer / Quốc Hướng / 5 SP, Must.
- **Story:** Là thành viên phụ trách yêu cầu, tôi muốn tạo hiện vật FR/NFR/User Story để quản lý backlog tập trung.
- **Quy tắc:** Type FUNCTIONAL/NON_FUNCTIONAL/USER_STORY; priority HIGH/MEDIUM/LOW. Mô tả và AC tách riêng. Server sinh mã theo project và tạo snapshot v1 DRAFT; chưa có baseline.
- **AC:** Given dự án cho phép ghi, When tạo yêu cầu có title, description, type và AC, Then có ID/mã duy nhất, working head v1 và approvedVersionId rỗng.
- **AC lỗi:** Given Tester hoặc ID assignee ngoài dự án, When tạo, Then từ chối, không tạo hiện vật trái quyền/liên dự án.

#### US-06: Tìm kiếm và lọc backlog
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Quốc Hướng / 3 SP, Must.
- **Story:** Là thành viên, tôi muốn tìm theo mã/tiêu đề và lọc để tập trung vào yêu cầu cần xử lý.
- **Quy tắc:** Lọc type/status/priority/assignee, phân trang; backlog là tập Requirement có type USER_STORY, không phải bảng dữ liệu độc lập.
- **AC:** Given có FR, NFR và User Story, When lọc USER_STORY và priority HIGH, Then chỉ trả yêu cầu phù hợp trong dự án; tổng số kết quả và phân trang khớp bộ lọc.
- **AC lỗi:** Given không có kết quả, When tìm kiếm, Then hiển thị trạng thái không có kết quả và cho phép xóa bộ lọc.

#### US-07: Gửi duyệt và phê duyệt baseline
- **Actor / phụ trách / ước lượng:** PM/Developer gửi duyệt; PM duyệt / Quốc Hướng / 3 SP, Must.
- **Story:** Là PM, tôi muốn duyệt đúng snapshot đã gửi để thống nhất nội dung có hiệu lực.
- **Quy tắc:** DRAFT → UNDER_REVIEW → APPROVED; gửi/duyệt có expectedRevision. Chỉ PM duyệt; baseline trỏ snapshot đã duyệt.
- **AC:** Given working head đã gửi đúng revision, When PM approve, Then approvedVersionId đổi sang snapshot đó, ghi người/thời điểm duyệt và đánh các link khác version NEEDS_REVIEW.
- **AC lỗi:** Given Developer gọi approve hoặc revision cũ, When gửi lệnh, Then trả 403/409 phù hợp, baseline không đổi.

#### US-08: Lưu thay đổi thành snapshot mới
- **Actor / phụ trách / ước lượng:** PM; Developer khi working head DRAFT / Quốc Hướng / 8 SP, Must.
- **Story:** Là người phụ trách yêu cầu, tôi muốn lưu nội dung mới có lịch sử để kiểm soát thay đổi.
- **Quy tắc:** Mỗi lần lưu tạo snapshot v(n+1) DRAFT, giữ baseline cũ; không cho Developer sửa head đã UNDER_REVIEW/APPROVED. PM có thể tạo draft mới.
- **AC:** Given baseline v1 đã có PASS, When PM lưu nháp v2, Then v1 vẫn là baseline, snapshot v1 giữ nguyên và chưa đánh link suspect.
- **AC tiếp nối:** Given nháp v2 đã gửi duyệt, When PM duyệt v2, Then baseline đổi và link tới v1 cần rà soát; PASS v1 chỉ còn là lịch sử.
- **AC lỗi:** Given hai người cùng revision, When cùng cập nhật, Then một lệnh xung đột; không để snapshot hoặc revision ghi dở dang.

#### US-09: Xem lịch sử yêu cầu
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Quốc Hướng / 5 SP, Should.
- **Story:** Là thành viên, tôi muốn xem các snapshot và nội dung thay đổi để hiểu lý do yêu cầu tiến hóa.
- **Quy tắc:** Xem sequence/version, nội dung, AC, người/lý do sửa và metadata duyệt. Hợp đồng hiện có trả snapshots; không coi đó là bằng chứng đã có công cụ diff tự động.
- **AC:** Given v1 đã duyệt và v2 đang nháp, When mở lịch sử, Then phân biệt working head/baseline và đọc được nội dung của từng version mà không sửa bản cũ.

### EPIC-03 — Kế hoạch và ca kiểm thử

#### US-10: Lập Test Plan
- **Actor / phụ trách / ước lượng:** Tester / Đức Huy / 3 SP, Must.
- **Story:** Là Tester, tôi muốn lập kế hoạch với mục tiêu/phạm vi/điều kiện để tổ chức một đợt kiểm thử.
- **Quy tắc:** Plan có objectives, scope, entryCriteria, exitCriteria, environment, ngày và danh sách test; một test có thể thuộc nhiều plan qua TestPlanCase.
- **AC:** Given test thuộc cùng dự án, When tạo/sửa plan chọn các test đó, Then plan lưu đủ nội dung và membership kế hoạch; thêm vào plan khác không lấy test ra khỏi plan cũ.
- **AC lỗi:** Given test ID thuộc dự án khác, When lưu plan, Then từ chối, không tạo quan hệ sai project.

#### US-11: Thiết kế và cập nhật Test Case
- **Actor / phụ trách / ước lượng:** Tester / Đức Huy / 5 SP, Must.
- **Story:** Là Tester, tôi muốn lưu tiền điều kiện, bước chạy, dữ liệu và kết quả mong đợi để ca kiểm thử có thể lặp lại.
- **Quy tắc:** TestCase có DRAFT/READY; tạo case và tạo link là hai thao tác. Case chưa link được lưu trong thư viện nhưng chưa được chạy; sửa case tăng revision.
- **AC:** Given dữ liệu test hợp lệ, When tạo READY case, Then có mã/ID và nội dung test được lưu; có thể chọn plan cùng dự án.
- **AC lịch sử:** Given đã có execution, When sửa steps/expectedResult, Then execution cũ giữ snapshot/revision cũ và không còn là PASS hiện hành.

#### US-12: Liên kết Test Case với baseline yêu cầu
- **Actor / phụ trách / ước lượng:** Tester / Đức Huy / 5 SP, Must.
- **Story:** Là Tester, tôi muốn liên kết test với một hoặc nhiều yêu cầu để biết test bao phủ nội dung nào.
- **Quy tắc:** Chỉ baseline đã duyệt; cặp Requirement–TestCase duy nhất. Unlink thay coverage hiện tại, không xóa snapshot execution.
- **AC:** Given A và B đều có baseline, When link cùng case tới A/B, Then có hai RequirementTestCase với reviewedVersionId tương ứng, không nhân bản case.
- **AC lỗi:** Given yêu cầu chưa có baseline hoặc khác dự án, When link, Then từ chối; tạo lại cùng cặp không tạo bản sao.

#### US-13: Tra cứu thư viện kiểm thử
- **Actor / phụ trách / ước lượng:** Mọi thành viên xem; Tester chỉnh sửa / Đức Huy / 3 SP, Should.
- **Story:** Là thành viên, tôi muốn lọc case theo plan, priority, trạng thái và nhu cầu review để chọn đúng việc cần làm.
- **Quy tắc:** needsReview được suy ra từ các link; không gộp kết quả execution và trạng thái DRAFT/READY của case.
- **AC:** Given case thuộc hai plans và có một link suspect, When lọc plan tương ứng và needsReview=true, Then case xuất hiện với cảnh báo và các baseline liên quan.

### EPIC-04 — Execution và lỗi

#### US-14: Ghi nhận execution
- **Actor / phụ trách / ước lượng:** Tester / Đức Huy / 5 SP, Must.
- **Story:** Là Tester, tôi muốn ghi kết quả lần chạy để lưu bằng chứng kiểm thử theo đúng cấu hình.
- **Quy tắc:** READY case có ít nhất một link và tất cả link đã review; truyền expectedRevision và toàn bộ expectedRequirementVersionIds. Outcome PASSED/FAILED/BLOCKED/SKIPPED.
- **AC:** Given cấu hình hiện hành đã review, When ghi outcome và actualResult, Then tạo execution mới với test snapshot, revision, tập version, người/thời điểm; có thể thuộc plan.
- **AC lỗi:** Given baseline hoặc revision đã đổi sau mở form, When lưu, Then 409, giữ nội dung form; không tự review link hoặc dùng PASS cũ.

#### US-15: Tạo lỗi từ FAILED hoặc phát hiện thủ công
- **Actor / phụ trách / ước lượng:** Tester / Đức Huy / 5 SP, Must.
- **Story:** Là Tester, tôi muốn ghi lỗi kèm nguồn và phiên bản bị ảnh hưởng để người sửa có thể tái hiện.
- **Quy tắc:** EXECUTION phải trỏ FAILED; MANUAL chọn ít nhất một baseline đã duyệt. Severity BLOCKER/CRITICAL/MAJOR/MINOR/TRIVIAL, priority HIGH/MEDIUM/LOW; lỗi mới NEW.
- **AC:** Given execution FAILED, When mở lỗi với severity/priority đã kiểm tra, Then giữ execution phát hiện và phiên bản nguồn; một FAILED có thể sinh nhiều lỗi.
- **AC thủ công:** Given lỗi không phát hiện từ lần chạy, When tạo MANUAL với baseline liên quan, Then có truy vết về version nhưng coverage không tăng.

#### US-16: Phân công và xử lý lỗi
- **Actor / phụ trách / ước lượng:** PM phân công; Developer được giao xử lý / Đức Huy / 5 SP, Must.
- **Story:** Là PM/Developer, tôi muốn giao lỗi và ghi cách xử lý để Tester biết khi nào cần retest.
- **Quy tắc:** NEW/ASSIGNED/IN_PROGRESS/REOPENED được PM phân công hoặc phân công lại về ASSIGNED. Developer được giao chuyển ASSIGNED/REOPENED → IN_PROGRESS → RESOLVED; ghi resolutionNotes.
- **AC:** Given lỗi được giao cho Dev A, When A start rồi resolve, Then có lịch sử trạng thái, người/thời điểm và thông báo chờ retest; lỗi chưa CLOSED.
- **AC lỗi:** Given Dev B không được giao hoặc Developer gọi close, When thao tác, Then từ chối; PM có thể reject có lý do theo vòng đời hiện hành.

#### US-17: Retest và đóng/mở lại lỗi
- **Actor / phụ trách / ước lượng:** Tester / Đức Huy / 5 SP, Must.
- **Story:** Là Tester, tôi muốn chọn cấu hình xác minh và chạy lại để đóng lỗi bằng bằng chứng mới.
- **Quy tắc mục tiêu:** Sau lần RESOLVED gần nhất, xác nhận READY case phủ tất cả requirements nguồn bằng links đã review; pin revision/baseline. Retest tạo execution mới và history trong một transaction, không nhận PASS/execution cũ.
- **AC:** Given lỗi RESOLVED/RETEST và target còn hiện hành, When retest PASSED/FAILED/BLOCKED/SKIPPED, Then lần lượt CLOSED/REOPENED/RETEST/RETEST; giữ execution phát hiện.
- **AC lỗi:** Given revision/baseline đổi sau chọn target, When retest, Then 409 và yêu cầu chọn lại.
- **AC kiểm chứng thứ tự xác nhận (cập nhật 22/11/2026 — #9):** Given target được chọn trước lần `RESOLVED` mới nhất hoặc ở vòng `reopen → resolve` trước, When gọi `verification` trước `RESOLVED` hoặc gọi `retest` khi chưa xác nhận lại sau lần `RESOLVED` gần nhất, Then hệ thống trả `409 Conflict` và không tạo execution/history dở dang. Đã tái hiện trước sửa và kiểm chứng cục bộ sau sửa tại [biên bản Issue #9](../sqa/ISSUE_9_RETEST_TARGET.md); đang chờ review chéo và chốt chính sách nhóm tại #3.

#### US-18: Tra cứu lỗi
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Đức Huy / 5 SP, Should.
- **Story:** Là thành viên, tôi muốn xem danh sách và lọc lỗi để ưu tiên xử lý.
- **Quy tắc:** Danh sách lọc status/assignee/search; hiển thị severity/priority/source riêng. Bản phân tích không yêu cầu Kanban ngoài màn hình danh sách hiện có.
- **AC:** Given lỗi ở nhiều trạng thái, When lọc assignee và trạng thái, Then chỉ thấy lỗi phù hợp trong dự án, mở chi tiết đọc được nguồn và lịch sử.

### EPIC-05 — Truy vết

#### US-19: Xem ma trận truy vết hai chiều
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Quốc Hướng và Đức Huy / 8 SP, Must.
- **Story:** Là thành viên, tôi muốn xem Requirement → Test Case → Bug để đánh giá bằng chứng và tìm việc cần xử lý.
- **Quy tắc:** Ma trận phân biệt approved baseline với pending draft; kết quả hiện hành phải đúng revision test và toàn bộ tập baseline. ORPHAN/NEEDS_REVIEW/IN_PROGRESS/AT_RISK/VERIFIED là trạng thái tổng hợp.
- **AC:** Given yêu cầu có test với FAILED và lỗi đang mở, When mở ma trận, Then có thể đi tới test/execution/lỗi và truy ngược nguồn; hai lỗi từ một execution không nhân coverage.
- **AC lịch sử:** Given baseline đổi, When xem hàng, Then PASS cũ không hiển thị như bằng chứng đạt hiện hành; vẫn có thể đọc lịch sử.

#### US-20: Phát hiện yêu cầu chưa có test
- **Actor / phụ trách / ước lượng:** Mọi thành viên xem; PM/Tester điều phối / Quốc Hướng / 3 SP, Must.
- **Story:** Là PM/Tester, tôi muốn nhận biết orphan để bổ sung kiểm thử và tránh sót yêu cầu.
- **Quy tắc:** Orphan tính mọi requirement chưa archive/deprecated, kể cả draft, không có test hoạt động. Baseline coverage là chỉ số khác.
- **AC:** Given yêu cầu hoạt động chưa có test, When xem dashboard/ma trận, Then hiển thị ORPHAN; thêm link tới test hoạt động làm coverage thay đổi, không tự tạo PASS.

#### US-21: Rà soát tác động baseline mới
- **Actor / phụ trách / ước lượng:** Tester; PM duyệt baseline / Quốc Hướng / 5 SP, Must.
- **Story:** Là Tester, tôi muốn biết từng link cần rà soát để không dùng test/bằng chứng sai phiên bản.
- **Quy tắc:** Duyệt mới đánh link cũ NEEDS_REVIEW và gửi thông báo; review ghi baseline hiện hành, người/thời điểm. needsReview của test còn true nếu ít nhất một link vẫn suspect.
- **AC:** Given test T link A/B và link B đang NEEDS_REVIEW, When baseline A đổi và Tester review A, Then chỉ link A được cập nhật; link B vẫn giữ cảnh báo, không tạo execution.
- **AC thông báo:** Given có thông báo baseline/lỗi liên quan, When người nhận mở và đánh dấu đã đọc, Then chỉ thông báo của chính người dùng thay readAt và có đường dẫn hiện vật.

#### US-22: Truy ngược từ lỗi tới yêu cầu
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Đức Huy / 3 SP, Should.
- **Story:** Là Developer, tôi muốn biết lỗi phát hiện trên test/version nào để sửa đúng nội dung.
- **Quy tắc:** EXECUTION truy qua execution và ExecutionRequirementVersion; MANUAL truy DefectRequirementVersion. Retest không thay nguồn phát hiện.
- **AC:** Given lỗi đã retest trên baseline mới, When xem nguồn phát hiện, Then vẫn đọc được snapshot và version lúc phát hiện, đồng thời phân biệt execution retest mới.

### EPIC-06 — Chỉ số và báo cáo

#### US-23: Dashboard tiến độ và kiểm thử
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Quốc Hướng / 5 SP, Must.
- **Story:** Là thành viên, tôi muốn xem chỉ số và công việc cần xử lý để điều phối tiến độ.
- **Quy tắc:** Coverage liên kết và baseline coverage riêng; pass rate PASSED/(PASSED+FAILED+BLOCKED) từ execution mới nhất hợp cấu hình; SKIPPED thống kê riêng. Mẫu số 0 trả null/“Chưa có dữ liệu”; không điểm ISO tùy ý.
- **AC:** Given project không có dữ liệu, When xem dashboard, Then không hiển thị 0% như đã đo; Given baseline đổi, When tải lại, Then PASS cũ không được cộng vào kết quả hiện hành.

#### US-24: Phân bố mức độ nghiêm trọng của lỗi
- **Actor / phụ trách / ước lượng:** Mọi thành viên / Quốc Hướng / 3 SP, Should.
- **Story:** Là PM/Tester, tôi muốn xem phân bố severity để tập trung vào lỗi ảnh hưởng luồng chính.
- **Quy tắc:** Đủ năm severity; phân biệt severity, priority, lỗi mở và toàn bộ lỗi; dữ liệu lấy cùng nguồn metrics.
- **AC:** Given lỗi với nhiều severity, When xem phân bố, Then số lượng theo nhãn khớp dữ liệu đang thống kê; không suy ra ứng dụng đạt ISO/IEC 25010.

#### US-25: Xuất dữ liệu và báo cáo tổng hợp
- **Actor / phụ trách / ước lượng:** Mọi thành viên; PM tổng hợp báo cáo học phần / Quốc Hướng / 5 SP, Must.
- **Story:** Là thành viên, tôi muốn xuất yêu cầu/lỗi/ma trận để rà soát và chuẩn bị báo cáo tiến độ.
- **Quy tắc:** CSV theo bộ lọc, toàn bộ kết quả phù hợp không giới hạn trang; HTML tổng hợp có thể in PDF. Chỉ số toàn dự án có nhãn riêng, CSV bảo vệ formula injection và giữ tiếng Việt.
- **AC:** Given bảng đã lọc, When export CSV, Then dữ liệu khớp bộ lọc và không biến nội dung bắt đầu bằng = thành công thức.
- **AC báo cáo:** Given export HTML, When in PDF, Then có báo cáo tổng hợp đọc được. Báo cáo học phần theo mẫu GVHD vẫn do nhóm xác nhận nội dung và xuất riêng, không coi export là tự nộp.

## 4. Đối chiếu thiết kế và Use Case

Nguồn thiết kế là [FIGMA_3_SCREENS_SPECIFICATION.md](../architecture/FIGMA_3_SCREENS_SPECIFICATION.md). Link/frame dưới đây chỉ làm tham chiếu thiết kế đã lưu; **chưa mở lại Figma hoặc xác minh prototype trực tiếp trong đợt rà soát 10/10**. Không dùng checklist thiết kế lịch sử làm bằng chứng nhóm đã nghiệm thu.

| Frame tham chiếu | Story | Use Case | Dữ liệu và hành động | Quyền / endpoint chính |
| --- | --- | --- | --- | --- |
| [Danh sách yêu cầu 5:9](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=5-9) | US-05, US-06, US-20 | UC-02, UC-07 | Requirement/head/baseline; xem, tìm, lọc, tạo; coverage riêng pass rate | Mọi thành viên xem; PM/Dev tạo; GET/POST /api/v1/projects/:projectId/requirements |
| [Chi tiết yêu cầu 5:262](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=5-262) | US-07, US-08, US-09, US-21, US-22 | UC-02, UC-03, UC-07 | Snapshot, AC, lịch sử, links, test, lỗi; lưu nháp/gửi/duyệt | PM/Dev theo trạng thái head; PM approve; GET/PATCH /requirements/:id, GET /versions, POST /submit, POST /approve trong project |
| [Ma trận 5:450](https://www.figma.com/design/4JT0ugQTzr8pIGg304ik0a/Untitled?node-id=5-450) | US-19, US-20, US-21, US-22 | UC-03, UC-07 | Baseline → test/execution → lỗi; orphan/suspect/lỗi mở | Mọi thành viên xem; Tester review; GET /api/v1/projects/:projectId/traceability, POST /links/:id/review |

Mapping đủ 25 ID tới Use Case và thực thể nằm trong [USE_CASE_SPECIFICATIONS.md](USE_CASE_SPECIFICATIONS.md), mục 4.

## 5. Quyết định đã chốt và giới hạn cần lưu ý

> **Cập nhật 29/11/2026 — Issue #3:** Các điểm mở 1–3 bên dưới đã được nhóm rà soát và chốt chính thức tại [BUSINESS_DECISIONS_ISSUE_3.md](./BUSINESS_DECISIONS_ISSUE_3.md) (`DOC-SRS-DECISIONS-03`).

1. **Chính sách review (Đã chốt — QĐ 01):** Cho phép PM duyệt baseline trong phạm vi nhóm nhỏ Đồ án 1; bảo toàn audit qua `expectedRevision`, `approvedById` và `approvedAt`. Tách người tạo/duyệt giữ làm hướng mở rộng Đồ án 2.
2. **Tiến độ yêu cầu & ngoại lệ `ARCHIVED` (Đã chốt — QĐ 02 & QĐ 03):** Giữ mô hình 3 lớp trạng thái tách bạch (`Requirement.status`, `RequirementVersion.reviewStatus`, trạng thái suy dẫn ma trận); không thêm endpoint chuyển `IN_DEVELOPMENT`/`VERIFIED` thủ công. Ngoại lệ trên dự án `ARCHIVED` giới hạn ở quản trị/khôi phục dự án của PM và đánh dấu đã đọc thông báo cá nhân.
3. **Retest sau xử lý (Đã chốt & triển khai — QĐ 04, PR #38):** [defects.service.ts](../../project/backend/src/modules/defects/defects.service.ts) đã chặn chọn verification trước `RESOLVED`, vô hiệu hóa target cũ khi `REOPENED`/`RESOLVED` và trả `409 Conflict` nếu `retest` dùng target chưa được xác nhận sau lần `RESOLVED` gần nhất ([ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md)).
4. **Chỉ tiêu hiệu năng & trải nghiệm:** Dùng các phép đo thực tế (thời gian phản hồi API smoke, độ ổn định Docker E2E, responsive 1440/1024/390px và kiểm tra trình duyệt) trong giai đoạn UAT Sprint 7 để nghiệm thu, không suy diễn từ mục tiêu tham khảo ban đầu.
5. **Trạng thái đối chiếu:** Role matrix, 25 User Stories và 4 quyết định nghiệp vụ đã đồng bộ với mã nguồn trên nhánh `develop`; tiếp tục hoàn thiện kiểm thử tích hợp tổng thể và báo cáo cuối kỳ trong Sprint 6–8.
