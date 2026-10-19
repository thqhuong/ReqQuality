# Chuẩn bị báo cáo tiến độ lần 2 của Nhóm 05

> **Trạng thái hiện hành ngày 14/10/2026:** Người dùng xác nhận đã nộp báo cáo 11/10 đúng bộ bản đang lưu; giữ nguyên `Nhom05_20261011.md/.docx/.pdf`. Ngày 14/10 là ngày xác nhận, không phải ngày thực nộp. Việc đã nộp không tự xác nhận checklist review hoặc nghiệm thu. Xem [trạng thái báo cáo](./README.md).

> **Ghi nhận lịch sử khi chuẩn bị xuất bản ngày 11/10/2026:** Báo cáo lần 2 vẫn là dự thảo chờ hai thành viên đọc lại, chưa xác nhận nộp. Hình thức theo [chuẩn hiện hành từ submitted](./REPORT_FORMAT_STANDARD.md); các ghi nhận kiểm tra có ngày bên dưới được giữ làm lịch sử, không phải kết quả kiểm thử phần mềm mới.

> Cập nhật ngày 10/10/2026, múi giờ Asia/Saigon. Kỳ báo cáo: **28/09–11/10/2026**, Sprint 2. Hạn nộp theo lịch đang lưu: **cuối ngày Chủ nhật 11/10/2026**. File nộp: **Nhom05_20261011.pdf**.

Mục tiêu lúc chuẩn bị đợt này là chuyển phần tìm hiểu ở báo cáo trước thành bộ phân tích yêu cầu, mô hình dữ liệu và truy vết đủ rõ để bắt đầu Sprint 3. Bộ bản phân tích và báo cáo đã được AI chuẩn bị theo yêu cầu của nhóm. Nội dung kế hoạch và checklist dưới đây giữ bối cảnh ngày 10–11/10; xác nhận nộp mới được ghi riêng ở đầu tài liệu.

## 1. Mốc đối chiếu với bản đã nộp

Nguồn thực tế do người dùng xác nhận đã nộp là [bản PDF ngày 27/09](./submitted%20%28important%29/my_version_27-9.pdf), cùng [bản DOCX](./submitted%20%28important%29/my_version_27-9.docx). Bản nộp chỉ ghi việc tìm hiểu, chưa ghi hoàn thành phân tích hoặc triển khai. Ba phần việc đã hẹn cho kỳ này:

- **Quốc Hướng, trưởng nhóm:** User Story, Use Case và domain model cho Project, Requirement, Version.
- **Đức Huy:** ERD, luồng Test Plan–Test Case–Test Execution–Defect và truy vết.
- **Cả nhóm:** đối chiếu thuật ngữ, thực thể và quan hệ giữa các tài liệu.

Ngày 10/10 người dùng yêu cầu AI thực hiện giúp các phần này. Các bản phân tích được tạo hoặc cập nhật trong lần làm việc này là đầu ra mới; chúng không chứng minh hai thành viên đã thực hiện hoặc nghiệm thu trước đó.

Phạm vi và lịch dùng [Noi Dung.md](../Noi%20Dung.md), [kế hoạch sprint](../docs/REQQUALITY_SPRINT_PLAN.md) và [quy định báo cáo](./README.md). Bảng ngày trong DOCX đề cương cũ chưa phản ánh hiệu chỉnh 27/09; giữ nội dung công việc nhưng dùng lịch mới: Sprint 2 kết thúc 11/10, Sprint 3 là 12/10–25/10.

## 2. Bộ đầu ra cần chốt

| Đầu ra | Người phụ trách | Tài liệu | Điều kiện đọc lại trước khi nộp |
| --- | --- | --- | --- |
| Phạm vi, ba actor và quyền | Quốc Hướng; Đức Huy review | [Scope](../docs/srs/SYSTEM_SCOPE_AND_VISION.md) | Đúng PM/Developer/Tester; không thêm AI/RAG hoặc tích hợp Đồ án 2 |
| Backlog và User Story | Quốc Hướng; Đức Huy review | [Backlog](../docs/srs/PRODUCT_BACKLOG.md), [User Story](../docs/srs/USER_STORIES_DETAILED.md) | Mỗi story có tiêu chí chấp nhận, quyền và liên kết use case |
| Đặc tả Use Case | Quốc Hướng; Đức Huy review | [Use Case](../docs/srs/USE_CASE_SPECIFICATIONS.md) | Có điều kiện trước/sau, luồng chính và ngoại lệ |
| Domain model | Quốc Hướng; Đức Huy review | [Domain](../docs/architecture/DOMAIN_MODEL.md) | Phân biệt Requirement ổn định, phiên bản làm việc và baseline được duyệt |
| ERD và khóa/ràng buộc | Đức Huy; Quốc Hướng review | [ERD](../docs/architecture/DATABASE_ERD.md) | Quan hệ và khóa khớp mô hình hiện hành; đủ bảng liên kết và lịch sử |
| Kiểm thử và vòng đời lỗi | Đức Huy; Quốc Hướng review | [Quy trình](../docs/sqa/TEST_PROCESS_AND_DEFECT_LIFECYCLE.md) | Phân biệt review liên kết, execution, retest; đúng quyền đóng lỗi |
| Truy vết và chỉ số | Đức Huy; Quốc Hướng review | [Traceability](../docs/architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md) | Có ví dụ Requirement → Test Case → Execution → Bug; công thức có mẫu số và trường hợp chưa có dữ liệu |

Các bản cũ được giữ ở [thư mục lưu trước rà soát](../docs/archive/sprint2-pre-review-20261010/). Các ví dụ dữ liệu và kết quả giả định trong tài liệu chỉ dùng giải thích mô hình.

Các báo cáo nháp và script cũ được giữ trong `archive/pre-publication-20261011/`; bản thực tế đã nộp trong `submitted (important)` là nguồn đối chiếu chính.

## 3. Quy tắc nghiệp vụ cần hiểu thống nhất

1. Một yêu cầu có nhiều phiên bản. Lưu bản nháp không thay baseline; PM duyệt đúng revision mới đổi baseline.
2. Requirement–Test Case là nhiều–nhiều. Dấu rà soát thuộc từng liên kết, đối chiếu với baseline cụ thể.
3. Rà soát liên kết không tạo PASS; chạy test không tự xác nhận liên kết đã được rà soát.
4. Execution giữ snapshot của test và toàn bộ tập phiên bản yêu cầu được kiểm tra. Khi baseline/test đổi, bằng chứng cũ vẫn là lịch sử.
5. Ma trận xét lượt execution mới nhất; lượt mới nhất không còn phù hợp thì hiển thị chưa chạy đối với cấu hình hiện hành, không tìm PASS cũ để thay thế.
6. Bug có nguồn execution hoặc thủ công. Bug thủ công không làm tăng coverage.
7. Developer xử lý lỗi được giao đến RESOLVED; Tester ghi retest mới để CLOSED/REOPENED, hoặc giữ chờ khi BLOCKED/SKIPPED.
8. Coverage liên kết, coverage baseline, trạng thái VERIFIED và pass rate là các khái niệm khác nhau. Mẫu số 0 phải biểu thị chưa có dữ liệu.

## 4. Các điểm còn mở cần đưa vào Sprint 3 hoặc backlog sau

- **Thời điểm chọn test xác minh lỗi:** hợp đồng API mô tả chọn sau lần RESOLVED gần nhất; source hiện kiểm tra revision và baseline nhưng chưa cưỡng chế mốc thời gian chọn. Cần thống nhất quy tắc rồi bổ sung kiểm tra khi triển khai/kiểm thử luồng lỗi.
- **Lưu trữ dự án:** các write của hiện vật/thành viên bị chặn ở project ARCHIVED, nhưng PM vẫn có đường cập nhật metadata/status của chính project và thành viên vẫn đánh dấu thông báo của mình đã đọc. Cần xác nhận chính sách mở lại dự án và các ngoại lệ này.
- **Phê duyệt yêu cầu:** source cho PM duyệt cả yêu cầu mình tạo; nhóm cần xác nhận có chấp nhận chính sách này.
- **Tiến độ yêu cầu:** enum có IN_DEVELOPMENT/VERIFIED nhưng chưa có endpoint chuyển tiến độ tương ứng. VERIFIED của ma trận là trạng thái suy ra, không đồng nghĩa cập nhật status của Requirement.
- **Chính sách vận hành:** cách xử lý lỗi mở khi yêu cầu DEPRECATED, SLA và ngưỡng chất lượng/hiệu năng cần quyết định khi triển khai; chưa có đo đạc mới trong kỳ này.

Đây là kết quả đọc tĩnh tài liệu/mã nguồn, không phải lỗi đã tái hiện trên môi trường chạy. Báo cáo ngắn chỉ cần nêu vấn đề retest đại diện; danh sách chi tiết giữ trong bộ phân tích.

## 5. Kế hoạch hai tuần kế tiếp

**Sprint 3: 12/10–25/10/2026; báo cáo kế tiếp dự kiến 25/10.**

| Thành viên | Công việc trọng tâm | Đầu ra dự kiến |
| --- | --- | --- |
| Quốc Hướng, trưởng nhóm | Xác nhận bản phân tích; thiết kế frontend cho project, thành viên, backlog và giao diện PM; điều phối hợp đồng API | Luồng màn hình và cấu trúc frontend; danh sách endpoint/dữ liệu cần tích hợp |
| Đức Huy | Xác nhận ERD/quy trình; thiết kế backend/database, JWT/RBAC và API nền tảng project/thành viên | Schema/migration và hợp đồng API; kịch bản kiểm tra membership, quyền và dữ liệu tham chiếu |
| Cả nhóm | Review chéo; giải quyết các điểm còn mở theo thứ tự ưu tiên; kiểm tra một luồng nền tảng với dữ liệu mẫu | Biên bản quyết định và bằng chứng kiểm tra có ngày/môi trường thực tế |

Các phần Requirement Versioning, Test Plan/Case, Execution/Defect và dashboard đầy đủ tiếp tục theo Sprint 4–6. Mã tham khảo đã có cần được nhóm kiểm tra trước khi quyết định tái sử dụng.

## 6. Checklist từ hôm nay đến hạn nộp

### Ngày 10/10

- [x] Đọc đúng bản đã nộp trong `submitted (important)` và đối chiếu các việc đã hẹn.
- [x] Xác định kỳ báo cáo, hạn nộp và công việc Sprint 3 theo lịch đã hiệu chỉnh.
- [x] Hoàn thiện và kiểm tra chéo bộ tài liệu phân tích bằng AI; phân biệt quy tắc mục tiêu và giới hạn mã hiện có.
- [x] Tạo [Markdown](./Nhom05_20261011.md), [DOCX](./Nhom05_20261011.docx) và [PDF](./Nhom05_20261011.pdf) theo bố cục bản đã nộp; PDF một trang đã được xem ảnh kiểm tra.

### Trước khi nộp ngày 11/10

- [ ] Quốc Hướng đọc User Story, Use Case, domain model; ghi nhận phần đồng ý/chưa chốt.
- [ ] Đức Huy đọc ERD, quy trình kiểm thử và truy vết; ghi nhận phần đồng ý/chưa chốt.
- [ ] Hai người xác nhận cách diễn đạt kết quả và khó khăn trong báo cáo đúng tình hình nhóm.
- [ ] Kiểm tra lại PDF một trang, đủ ba phần, đúng tên `Nhom05_20261011.pdf`.
- [ ] Upload PDF lên [Drive báo cáo SE121](https://drive.google.com/drive/folders/1bczCzY-9eyE_PovDRjLZi7I5uljXtgx4?usp=sharing) bằng tài khoản `@uit.edu.vn` trước cuối ngày Chủ nhật.
- [ ] Sau khi nộp, lưu bản thực tế vào `submitted (important)` và ghi ngày nộp.

## 7. Giới hạn của nội dung báo cáo

- Chỉ ghi đầu ra phân tích đã có; không ghi hai thành viên/GVHD đã duyệt khi chưa có xác nhận.
- Nhật ký build, unit/integration/E2E và coverage 22–24/09 trong [IMPLEMENTATION_ACCEPTANCE.md](../docs/sqa/IMPLEMENTATION_ACCEPTANCE.md) là bằng chứng lịch sử, không phải kiểm thử mới của kỳ 28/09–11/10.
- Chưa xác nhận runtime ngày 10/10, UAT, Docker runtime hoặc demo cloud; không dùng các trạng thái này làm kết quả đã hoàn thành.
- Báo cáo được chuẩn bị để hai thành viên đọc lại và nộp; trạng thái nộp lần 2 chỉ cập nhật sau khi có bằng chứng hoặc người dùng xác nhận.

## 8. Biên bản kiểm tra trong lần chuẩn bị này

Các dòng dưới đây ghi lần chuẩn bị báo cáo ngày 10/10/2026; không đổi ngày hoặc số liệu khi tổ chức lại lịch sử Git để xuất bản.

- Đã hoàn thiện 25 User Story và 15 Use Case, ánh xạ backlog và 3 màn hình Figma tham chiếu. Link Figma giữ theo tài liệu trong workspace, không xác nhận lại thiết kế online.
- ERD/từ điển dữ liệu đã đối chiếu 15 model Prisma, các khóa và ràng buộc; domain và truy vết phân biệt baseline/head, lịch sử và hiện hành.
- Review độc lập đã sửa tên payload tạo lỗi thành `testExecutionId`, thu hẹp phát biểu về hiệu lực bằng chứng sau approval và làm rõ ngoại lệ quản trị/thông báo của project ARCHIVED.
- Các liên kết tài liệu và code fence được kiểm tra; `git diff --check` trên tài liệu sửa không có lỗi whitespace.
- DOCX dùng nguyên các part/styles/section của bản đã nộp, chỉ thay giá trị chữ trong các nút `w:t` có sẵn của `word/document.xml`; giữ nguyên 15 paragraph, 32 text node và toàn bộ run/thuộc tính XML. Khi che nội dung chữ, XML nguồn và báo cáo mới giống nhau hoàn toàn. Nguồn tham chiếu không đổi. Word xuất PDF một trang, Poppler render và ảnh được kiểm tra toàn trang sau khi thay nội dung.
- Renderer DOCX đóng gói thiếu LibreOffice; dùng Microsoft Word sẵn có để xuất và xác minh trang. Không cài thêm phần mềm.
- Đây là kiểm tra đầu ra tài liệu, không chạy build/unit/integration/E2E mới. Mermaid được lưu dưới dạng nguồn trong Markdown; chưa kiểm tra render từng sơ đồ.
