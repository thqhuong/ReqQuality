# Quy trình kiểm thử và vòng đời quản lý lỗi — Sprint 2

> **Mã tài liệu:** `DOC-SQA-02` · **Phiên bản:** `v2.0` · **Ngày cập nhật:** 10/10/2026<br>
> **Dự án:** ReqQuality — SE121, đề tài 119, Nhóm 05<br>
> **Kỳ phân tích:** Sprint 2, 28/09–11/10/2026<br>
> **Trạng thái:** **Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận**<br>
> **Phụ trách SQA:** Nguyễn Lê Đức Huy (24520680) · **Điều phối và review chéo:** Trần Hữu Quốc Hướng (24520644)

| Phiên bản | Ngày | Nội dung | Xác nhận |
| --- | --- | --- | --- |
| v1.0 | Bản cũ có ghi chú 22/09/2026 | Quy trình dự kiến ban đầu; chứa vòng đời và giả định đã thay đổi | Giữ nguyên tại [bản lưu trước rà soát](../archive/sprint2-pre-review-20261010/sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md) |
| v2.0 | 10/10/2026 | Đối chiếu quy trình, vai trò, snapshot, baseline và retest với tài liệu triển khai và mã nguồn hiện có | Đức Huy và Quốc Hướng chưa xác nhận |

## 1. Phạm vi và mức bằng chứng

Tài liệu mô tả nghiệp vụ kiểm thử, truy vết và xử lý lỗi để phục vụ đầu ra phân tích Sprint 2. Phạm vi dự án theo [Noi Dung.md](../../Noi%20Dung.md); tài liệu không bổ sung AI/RAG hay tích hợp Git/CI/CD thành chức năng sản phẩm.

Nguồn đối chiếu là [mô hình triển khai](../architecture/IMPLEMENTATION_MODEL.md), [hợp đồng API](../architecture/IMPLEMENTED_API.md), [phụ lục SRS](../srs/IMPLEMENTATION_AMENDMENT.md), [schema Prisma](../../project/backend/prisma/schema.prisma) và các service hiện có. Các trường hợp cần kiểm tra được ánh xạ với [IMPLEMENTATION_ACCEPTANCE.md](IMPLEMENTATION_ACCEPTANCE.md).

Rà soát lần này đọc tài liệu và mã nguồn; không thực thi API, trình duyệt, unit/integration test, deployment hoặc UAT. Các ví dụ và kết quả mong đợi dưới đây là phân tích tình huống, không phải log chạy thật. Nhật ký nghiệm thu ngày 22–24/09 trong tài liệu liên kết là bằng chứng lịch sử riêng, không được chuyển thành kết quả kiểm thử Sprint 2 ngày 10/10. Tài liệu này không xác nhận tuân thủ hoặc chứng nhận ISO.

## 2. Hiện vật và điều kiện chuẩn bị

| Hiện vật | Nội dung cần xác định trong phân tích |
| --- | --- |
| Requirement và RequirementVersion | Mã yêu cầu ổn định; mô tả, loại FR/NFR/User Story, acceptance criteria; phiên bản đang làm và baseline đã duyệt |
| TestPlan | Mục tiêu, phạm vi, môi trường, entry/exit criteria, ngày dự kiến và các test case; một case có thể thuộc nhiều plan |
| TestCase | Mã, tiêu đề, preconditions, test steps, test data, expected result, priority, trạng thái DRAFT/READY/DEPRECATED và revision |
| RequirementTestCase | Liên kết nhiều–nhiều; phiên bản yêu cầu đã được Tester rà soát; trạng thái VALID/NEEDS_REVIEW |
| TestExecution | Kết quả và actual result; người/thời điểm, môi trường/build; revision, snapshot test và tập phiên bản yêu cầu tại lần ghi nhận |
| Defect và DefectStatusHistory | Nguồn phát hiện, yêu cầu bị ảnh hưởng, severity/priority, người được giao, tiến trình và execution làm bằng chứng retest |

**Điều kiện nghiệp vụ trước khi ghi execution:**

1. Người thực hiện là Tester có membership trong đúng project; project chưa ARCHIVED.
2. Test case ở READY, có ít nhất một liên kết đến yêu cầu chưa DEPRECATED.
3. Tất cả liên kết đang hoạt động ở VALID và đã review đúng approved baseline hiện hành. Tạo liên kết mới cũng cần baseline đã duyệt.
4. Revision test và toàn bộ tập phiên bản baseline vẫn khớp với lúc mở form. Nếu dữ liệu đổi, phải tải lại; request cũ không được lưu bằng chứng sai ngữ cảnh.
5. Nếu chọn TestPlan, plan thuộc cùng project, chưa ARCHIVED và thực sự chứa case đó. Execution cũng có thể được ghi độc lập, không bắt buộc chọn plan.
6. Tester chuẩn bị dữ liệu, môi trường và expected result để phân biệt kết quả quan sát với suy đoán.

TestPlan trong tài liệu là kế hoạch kiểm tra sẽ thực hiện. Hai thành viên cần thống nhất ngưỡng kết thúc phù hợp từng đợt; chưa coi 100% execution hoặc 90% pass là điều kiện đã được nhóm/GVHD phê duyệt. Tiêu chí dự kiến gồm kiểm tra các luồng chính, quyền, truy vết và tính toàn vẹn lịch sử; ghi rõ các trường hợp chưa chạy hoặc bị chặn.

## 3. Luồng nghiệp vụ chính

```mermaid
flowchart TD
    A["PM duyệt baseline của yêu cầu"] --> B["Tester lập TestPlan, thiết kế TestCase và liên kết yêu cầu"]
    B --> C{"Case READY và mọi link đúng baseline?"}
    C -->|"Chưa"| D["Tester cập nhật case hoặc rà soát từng link"]
    D --> C
    C -->|"Có"| E["Tester ghi TestExecution mới: snapshot test + tập version + actual result"]
    E --> F{"Kết quả?"}
    F -->|"PASSED"| G["Lưu bằng chứng đạt cho cấu hình hiện hành"]
    F -->|"FAILED"| H["Tester phân tích sai lệch; có thể tạo một hoặc nhiều Defect"]
    F -->|"BLOCKED"| I["Ghi nguyên nhân bị chặn; chưa xác nhận đạt"]
    F -->|"SKIPPED"| J["Ghi lý do bỏ qua; chưa xác nhận đạt"]
    M["Tester phát hiện thủ công; chọn baseline liên quan"] --> N["Defect NEW"]
    H -->|"Ghi nhận lỗi"| N
    N --> O{"PM đánh giá lỗi"}
    O -->|"Từ chối có lý do"| P["REJECTED"]
    O -->|"Phân công Developer"| Q["ASSIGNED"]
    Q --> R["Developer được giao: IN_PROGRESS rồi RESOLVED"]
    R --> S["Tester chọn case xác minh và pin revision + tập baseline"]
    S --> T["Tester retest: tạo execution mới"]
    T --> U{"Kết quả retest?"}
    U -->|"PASSED"| V["CLOSED"]
    U -->|"FAILED"| W["REOPENED"]
    W --> R
    U -->|"BLOCKED hoặc SKIPPED"| X["RETEST: còn chờ xác minh"]
    X --> S
```

FAILED không tự động tạo Defect: Tester đánh giá rồi chủ động ghi lỗi. Một execution FAILED có thể sinh nhiều lỗi. Với lỗi thủ công, nguồn MANUAL và tập baseline thay cho execution nguồn; việc tạo lỗi không tạo coverage kiểm thử.

Sửa xong là nhận định của Developer tại RESOLVED. Đóng lỗi cần một retest mới do Tester ghi nhận; kết quả PASSED thông thường có sẵn không được dùng thay cho hành động retest.

## 4. Ý nghĩa kết quả thực thi

| Kết quả | Ý nghĩa và dữ liệu cần ghi | Ảnh hưởng khi retest một lỗi |
| --- | --- | --- |
| PASSED | Kết quả quan sát khớp expected result của cấu hình test/baseline đang kiểm tra | Chuyển RESOLVED/RETEST → CLOSED |
| FAILED | Kết quả quan sát sai expected result; ghi sai lệch và bước tái hiện | Chuyển RESOLVED/RETEST → REOPENED |
| BLOCKED | Không hoàn tất kiểm tra do điều kiện, môi trường hoặc phụ thuộc cản trở; ghi nguyên nhân | Chuyển hoặc giữ RETEST |
| SKIPPED | Chủ động bỏ qua lần kiểm tra; ghi lý do, không suy ra đạt | Chuyển hoặc giữ RETEST |

Mỗi lần ghi một trong bốn kết quả đều tạo bản ghi execution; BLOCKED/SKIPPED không xóa lượt chạy trước. `NOT_RUN` là trạng thái suy ra khi chưa có bằng chứng phù hợp cấu hình hiện hành, không phải một enum được Tester lưu vào TestExecution.

Theo định nghĩa đang dùng trong [tiêu chí nghiệm thu](IMPLEMENTATION_ACCEPTANCE.md):

- Pass rate = PASSED / (PASSED + FAILED + BLOCKED), chỉ dùng kết quả hiện hành của từng case; SKIPPED thống kê riêng.
- Execution rate hiện hành = (PASSED + FAILED + BLOCKED) / tổng case chưa DEPRECATED. Chỉ số này tính BLOCKED là đã ghi nhận nỗ lực kiểm tra, không có nghĩa kiểm tra đã hoàn tất.
- Mẫu số bằng 0 trả null/hiển thị “Chưa có dữ liệu”.
- Coverage liên kết đo sự có mặt của test; coverage baseline đo liên kết đã review; cả hai không đồng nghĩa có kết quả PASSED.
- Nhiều lỗi từ cùng execution không làm tăng số requirement được covered.

## 5. Vòng đời Defect và phân quyền

```mermaid
stateDiagram-v2
    [*] --> NEW: Tester tạo từ FAILED hoặc thủ công
    NEW --> ASSIGNED: PM phân công
    NEW --> REJECTED: PM từ chối có lý do
    ASSIGNED --> IN_PROGRESS: Developer được giao bắt đầu
    IN_PROGRESS --> RESOLVED: Developer được giao ghi cách xử lý
    RESOLVED --> CLOSED: Tester retest mới PASSED
    RESOLVED --> REOPENED: Tester retest mới FAILED
    RESOLVED --> RETEST: Tester retest BLOCKED hoặc SKIPPED
    RETEST --> CLOSED: Tester retest mới PASSED
    RETEST --> REOPENED: Tester retest mới FAILED
    RETEST --> RETEST: BLOCKED hoặc SKIPPED
    REOPENED --> IN_PROGRESS: Developer được giao xử lý lại
    ASSIGNED --> ASSIGNED: PM phân công lại
    IN_PROGRESS --> ASSIGNED: PM phân công lại
    REOPENED --> ASSIGNED: PM phân công lại
    CLOSED --> [*]
    REJECTED --> [*]
```

Các nhánh phân công lại phản ánh service hiện có, bổ sung cho luồng chính trong IMPLEMENTATION_MODEL. NEW, ASSIGNED, IN_PROGRESS, RESOLVED, RETEST và REOPENED đều còn mở. CLOSED và REJECTED là trạng thái kết thúc; source hiện không có hành động mở lại từ CLOSED hoặc trạng thái DEFERRED.

RETEST biểu thị lượt xác minh bị BLOCKED/SKIPPED còn chờ kiểm tra; không phải bước trung gian bắt buộc trước mọi lần đóng lỗi. Retest PASSED có thể chuyển trực tiếp RESOLVED → CLOSED.

| Hành động trong project | PM | Developer | Tester |
| --- | --- | --- | --- |
| Xem hiện vật, lịch sử, ma trận, dashboard và export | Có membership | Có membership | Có membership |
| Quản lý project/thành viên | Có | Không | Không |
| Tạo yêu cầu, sửa nội dung, gửi duyệt | Có; tạo snapshot mới | Có; chỉ sửa khi working head DRAFT | Không |
| Duyệt baseline, archive yêu cầu | Có | Không | Không |
| Tạo/sửa/archive TestPlan và TestCase | Không | Không | Có |
| Tạo/gỡ/review liên kết Requirement–TestCase | Không | Không | Có |
| Ghi execution, tạo Defect | Không | Không | Có |
| Phân công/phân công lại lỗi | Có, tại NEW/ASSIGNED/IN_PROGRESS/REOPENED | Không | Không |
| Từ chối lỗi | Có, chỉ NEW và có lý do | Không | Không |
| Bắt đầu hoặc resolve lỗi | Không | Chỉ lỗi được giao; start từ ASSIGNED/REOPENED, resolve từ IN_PROGRESS | Không |
| Chọn case xác minh | Không | Không | Có; lỗi chưa CLOSED/REJECTED |
| Retest và đóng/mở lại bằng kết quả | Không | Không | Có; lỗi RESOLVED/RETEST và cấu hình hợp lệ |

JWT nhận diện tài khoản; membership trong project quyết định vai trò. Quyền ở UI không thay thế kiểm tra backend. Mọi ID liên quan phải thuộc project hợp lệ. Ghi yêu cầu, kiểm thử, lỗi và membership bị chặn nếu project ARCHIVED. Source hiện có hai ngoại lệ: PM vẫn có thể cập nhật metadata/status để mở lại project; thành viên vẫn có thể đánh dấu thông báo của mình đã đọc. [ProjectsService.update](../../project/backend/src/modules/projects/projects.service.ts) và [NotificationsService.read](../../project/backend/src/modules/notifications/notifications.module.ts) không gọi ensureEditable; phạm vi chỉ đọc này cần nhóm xác nhận. PM không mặc nhiên có quyền ghi execution hoặc retest.

Severity và priority được ghi độc lập: severity gồm BLOCKER/CRITICAL/MAJOR/MINOR/TRIVIAL; priority gồm HIGH/MEDIUM/LOW. Đây là mức tác động và mức ưu tiên do người ghi lỗi đánh giá, không có quy tắc tự động “FAILED → CRITICAL” hoặc SLA 24 giờ đã được chốt.

## 6. Baseline, review liên kết và bảo toàn bằng chứng

| Thao tác | Tác động cần thể hiện |
| --- | --- |
| Lưu nội dung yêu cầu | Tạo RequirementVersion DRAFT mới; approved baseline cũ vẫn hiệu lực |
| Gửi duyệt | Đánh dấu snapshot đang xét UNDER_REVIEW; chưa đổi baseline |
| PM duyệt đúng revision | Đổi approved baseline, đánh liên kết khác phiên bản thành NEEDS_REVIEW, gửi thông báo trong transaction |
| Tester review một liên kết | Ghi reviewedVersionId đúng baseline hiện hành và VALID cho chính liên kết đó; không thay link khác, không tạo execution/PASSED |
| Sửa nội dung case | Revision test thay đổi; kết quả cũ còn lịch sử nhưng không dùng làm kết quả hiện hành |
| Ghi execution thông thường | Tạo bằng chứng mới cho revision test và toàn bộ tập baseline; không tự review link hoặc tự đóng Defect |
| Chọn verification target | Pin case/revision/tập baseline dùng xác minh; không sửa nguồn phát hiện và không tạo execution |
| Retest Defect | Tạo execution mới và ghi chuyển trạng thái trong cùng transaction; target stale phải chọn lại |
| Baseline đổi sau khi lỗi CLOSED | Bằng chứng kiểm thử hiện hành có thể mất hiệu lực; không tự chuyển lỗi CLOSED sang REOPENED |

Các quy tắc bảo toàn dữ liệu:

1. TestExecution giữ `testCaseRevision`, `testCaseSnapshot`, actual result, người/thời điểm và tập version qua ExecutionRequirementVersion. Không có API sửa/xóa execution lịch sử.
2. Tập phiên bản của một execution có thể chứa nhiều yêu cầu; phải so sánh toàn bộ tập, không chỉ version của một requirement. Mã “v1” ở hai requirement không thay thế được hai version ID riêng biệt.
3. Defect nguồn EXECUTION lấy tập phiên bản từ lượt FAILED và giữ execution nguồn. Defect nguồn MANUAL giữ các approved baseline được chọn; không giả tạo execution.
4. Retest giữ nguồn phát hiện ban đầu; execution mới được tham chiếu trong DefectStatusHistory. Case xác minh có thể khác case nguồn nhưng cần phủ toàn bộ requirement gốc.
5. Nội dung snapshot yêu cầu cũ không bị ghi đè; metadata gửi duyệt/phê duyệt được cập nhật riêng. Dữ liệu retest không thay đổi meaning của lần FAILED cũ.
6. Archive requirement/plan/case dùng trạng thái và giữ lịch sử; gỡ link hiện tại không xóa tập version đã được ghi trong execution.
7. Revision và transaction nhằm tránh ghi đè hoặc ghi nửa luồng. Xung đột trả 409; người dùng đối chiếu lại dữ liệu trước khi gửi tiếp.

Nguồn mã đối chiếu: [requirements.service.ts](../../project/backend/src/modules/requirements/requirements.service.ts), [tests.service.ts](../../project/backend/src/modules/tests/tests.service.ts), [execution.util.ts](../../project/backend/src/modules/tests/execution.util.ts), [defects.service.ts](../../project/backend/src/modules/defects/defects.service.ts) và [traceability.logic.ts](../../project/backend/src/modules/traceability/traceability.logic.ts).

## 7. Ví dụ phân tích xuyên suốt

**Dữ liệu giả định để walkthrough, chưa chạy trên hệ thống:** trong project ECOMM, REQ-012 v1 quy định giảm giá 10% nhưng tối đa 50.000đ; REQ-013 v1 quy định làm tròn và tổng thanh toán không âm. TC-035 revision 1 ở READY liên kết cả hai baseline, với đơn hàng 800.000đ.

| Bước | Actor và hành động giả định | Hiện vật/kết quả mong đợi |
| --- | --- | --- |
| 1 | PM duyệt v1 của hai yêu cầu; Tester tạo TC-035 và các link | Hai link VALID, tập baseline = {REQ-012:v1, REQ-013:v1} |
| 2 | Tester kiểm tra; quan sát giảm 80.000đ thay vì 50.000đ | EXEC-001 FAILED; snapshot TC-035 r1 và cả hai version ID được giữ |
| 3 | Tester tạo BUG-009 từ EXEC-001 | BUG-009 NEW, nguồn EXECUTION; kế thừa tập version nguồn, severity/priority được chọn có căn cứ |
| 4 | PM giao Developer; Developer bắt đầu và ghi cách sửa | ASSIGNED → IN_PROGRESS → RESOLVED; chưa có bằng chứng đóng lỗi |
| 5 | Tester chọn TC-035 r1 làm verification target | Pin r1 + hai baseline v1; chưa tạo execution mới |
| 6 | PM lưu nháp REQ-012 v2 đổi mức trần xuống 30.000đ | Baseline v1 còn hiệu lực; chưa NEEDS_REVIEW chỉ vì lưu nháp |
| 7 | PM gửi duyệt và duyệt v2 | Link REQ-012 cần review; link REQ-013 giữ v1; EXEC-001 còn nguyên lịch sử |
| 8 | Tester cập nhật TC-035 thành r2 và review link REQ-012:v2 | Tập mới = {REQ-012:v2, REQ-013:v1}; review không tạo PASSED |
| 9 | Thử ghi retest theo target r1/tập cũ | Phải từ chối target stale; không tạo execution hoặc đóng lỗi |
| 10 | Tester chọn lại target r2/tập mới; retest quan sát đúng 30.000đ | EXEC-002 PASSED; BUG-009 CLOSED; history trỏ EXEC-002, nguồn vẫn EXEC-001 |

Nếu bước 10 FAILED thì BUG-009 REOPENED; nếu BLOCKED/SKIPPED thì RETEST. Không suy ra toàn bộ project đạt chất lượng chỉ từ một lượt PASSED.

## 8. Kịch bản rà soát phân tích và kế hoạch kiểm chứng

Đức Huy walkthrough luồng kiểm thử/lỗi; Quốc Hướng đối chiếu quyền, version và truy vết, rồi hai thành viên review chéo. Bảng dưới là danh sách kết quả mong đợi để thảo luận và chuyển thành test sau này. **Mọi dòng chưa được chạy trong lần soạn tài liệu này; chưa có kết quả “đạt/không đạt” hoặc xác nhận của hai thành viên.**

| ID từ IMPLEMENTATION_ACCEPTANCE | Tình huống cần walkthrough | Điều cần chứng minh khi kiểm tra runtime sau này |
| --- | --- | --- |
| V01 | Lưu nháp khi đã có baseline | Baseline cũ, các link và bằng chứng hiện hành chưa bị đổi chỉ vì lưu nháp |
| V02 | Duyệt snapshot mới | Baseline, NEEDS_REVIEW và thông báo thay đổi đồng bộ |
| V03 | Hai người gửi cùng expectedRevision | Chỉ một cập nhật thành công; thao tác còn lại xung đột, không có snapshot ghi dở |
| T01 | Một case liên kết hai yêu cầu | Review link A không xóa cảnh báo B |
| T02 | Review link và ghi PASSED là hai hành động | Review không tạo execution; execution không ngầm review link |
| T03 | Revision test hoặc tập baseline đổi | PASS cũ còn lịch sử, không dùng như kết quả hiện hành |
| D01 | Một FAILED sinh nhiều lỗi | Nguồn execution đúng, coverage không bị nhân |
| D02 | Lỗi thủ công | Có baseline liên quan, không tăng coverage hoặc tạo execution giả |
| D03 | Bốn kết quả retest | Có execution mới; CLOSED/REOPENED/RETEST đúng nhánh, nguồn phát hiện được giữ |
| D04 | Target đổi sau khi đã chọn | Từ chối cấu hình stale trước ghi retest; yêu cầu Tester chọn lại |
| A01 | Developer approve hoặc tự đóng lỗi | Bị từ chối, dữ liệu không đổi |
| A02 | ID tham chiếu từ project khác | Bị từ chối dù JWT hợp lệ; transaction không ghi một phần |
| A03 | Archive hiện vật đã có execution | Lịch sử còn truy cập theo quyền; không mất snapshot và version set |
| U01–U03 | Đổi test/form, lỗi gửi, refresh/đổi project | Outcome không mang từ test trước; giữ input khi lỗi, đúng ngữ cảnh và quyền |
| M01 | Mẫu số 0, chưa chạy, BLOCKED/SKIPPED | Đúng null, mẫu số và thống kê riêng; không biến chưa chạy thành FAILED |
| X01 | Export có tiếng Việt, ký tự công thức và HTML | CSV/HTML an toàn và khớp bộ lọc, không thay đổi ý nghĩa bằng chứng |

Khi chạy thật ở giai đoạn kiểm thử, ghi ngày, phiên bản mã nguồn, môi trường/database, dữ liệu đầu vào, lệnh hoặc thao tác, expected/actual result, log/ảnh và giới hạn. Có thể dùng unit, API integration và browser test đang có, nhưng test file hoặc build thành công không tự chứng minh mọi kịch bản đã đạt. Kết quả lịch sử và kết quả mới phải được ghi thành các mục riêng.

## 9. Điểm cần hai thành viên xác nhận

| Vấn đề | Trạng thái đối chiếu và quyết định còn thiếu |
| --- | --- |
| PM phân công lại từ IN_PROGRESS/REOPENED về ASSIGNED | Source cho phép và sơ đồ v2 thể hiện; hai thành viên cần xác nhận đây là chính sách mong muốn |
| Thời điểm chọn verification target | Đã cập nhật triển khai ngày 22/11/2026 theo issue #9 ([ISSUE_9_RETEST_TARGET.md](ISSUE_9_RETEST_TARGET.md)): chỉ cho chọn/xác nhận target khi lỗi ở `RESOLVED`/`RETEST`, vô hiệu hóa target cũ khi `REOPENED`/`RESOLVED` và trả HTTP 409 nếu retest dùng target trước lần `RESOLVED` gần nhất. Đang chờ hai thành viên review chéo và xác nhận chính sách tại #3 |
| Lỗi đang mở khi requirement gốc bị DEPRECATED | Điều kiện case xác minh yêu cầu phủ toàn bộ requirement gốc trong khi execution chỉ dùng link đang hoạt động. Cần thống nhất cách xử lý trước archive và kịch bản retest tương ứng |
| Entry/exit criteria và ưu tiên sửa lỗi | Ngưỡng pass/execution, điều kiện nghiệm thu từng đợt và SLA chưa được hai thành viên xác nhận; không tự áp ngưỡng từ bản v1 |
| Xác nhận tài liệu Sprint 2 | Đức Huy review nghiệp vụ SQA; Quốc Hướng review version/quyền/truy vết. Chỉ ghi đã duyệt sau khi có xác nhận thực tế |

Các điểm trên phục vụ review nghiệp vụ, chưa kết luận defect runtime hoặc đề nghị tự thay đổi code. Bản lưu v1 và nhật ký nghiệm thu lịch sử được giữ để đối chiếu.
