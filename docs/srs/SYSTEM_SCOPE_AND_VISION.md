# Tầm nhìn và phạm vi hệ thống ReqQuality

> Mã tài liệu: DOC-SCOPE-01 · Phiên bản: 2.0 · Ngày rà soát: 10/10/2026.
> Nhóm 05 — SE121 · Quốc Hướng (trưởng nhóm), Đức Huy.
> **Trạng thái: Bản phân tích đã được AI rà soát, chờ hai thành viên xác nhận.**

Phạm vi và lịch chính thức lấy từ [Noi Dung.md](../../Noi%20Dung.md), bản tóm tắt [đề cương Nhóm 05](../../charter/De%20Cuong%20DA1%20-%20Nhom05.docx). Bản này đồng bộ với [SRS bổ sung](IMPLEMENTATION_AMENDMENT.md), [mô hình](../architecture/IMPLEMENTATION_MODEL.md) và mã/schema hiện có; không thay thế phê duyệt của hai thành viên hoặc GVHD. Bản trước rà soát giữ tại [archive](../archive/sprint2-pre-review-20261010/srs/SYSTEM_SCOPE_AND_VISION.md).

| Kiểm soát | Nội dung |
| --- | --- |
| Trưởng nhóm / phụ trách yêu cầu | Trần Hữu Quốc Hướng — 24520644 |
| Phối hợp dữ liệu/SQA | Nguyễn Lê Đức Huy — 24520680 |
| Review của nhóm | Quốc Hướng: chờ xác nhận; Đức Huy: chờ xác nhận |
| Kỳ phân tích | Sprint 2, 28/09–11/10/2026 |
| Giới hạn bằng chứng | Rà soát tài liệu/mã tĩnh ngày 10/10; chưa chạy runtime/test/UAT, chưa xác nhận Figma trực tiếp hoặc deployment |

## 1. Bài toán và tầm nhìn

Trong nhóm phát triển phần mềm nhỏ, yêu cầu, ca kiểm thử và lỗi thường nằm ở nhiều công cụ/tài liệu. Khi yêu cầu thay đổi, nhóm khó nhận biết ca kiểm thử nào cần rà soát và bằng chứng/lỗi nào liên quan tới phiên bản cũ.

ReqQuality là ứng dụng web nội bộ giúp quản lý các hiện vật này trong một project và truy vết **Requirement → Test Case → Bug**. Trọng tâm Đồ án 1 là domain model và hiệu lực bằng chứng truy vết. Test Execution nằm giữa test case và lỗi để giữ kết quả thực tế, revision test và phiên bản yêu cầu tại lúc phát hiện.

```mermaid
flowchart LR
    REQ["Requirement + approved baseline"] --> LINK["RequirementTestCase"]
    LINK --> TC["Test Case + revision"]
    TC --> EXEC["Test Execution + snapshot + tập version"]
    EXEC --> BUG["Defect từ FAILED"]
    MANUAL["Lỗi phát hiện thủ công"] --> BUG2["Defect + phiên bản yêu cầu"]
    BUG2 --> VERSION["RequirementVersion lúc phát hiện"]
```

Không dùng sự tồn tại link để suy ra test đã chạy hoặc requirement đã đạt. Không dùng PASS của phiên bản cũ xác minh baseline mới.

## 2. Mục tiêu và người dùng

| Vai trò theo project | Nhu cầu | Trách nhiệm chính |
| --- | --- | --- |
| PM | Kiểm soát phạm vi, baseline, thành viên, tiến độ | Quản trị project/member; quản lý yêu cầu/duyệt; phân công/reject lỗi; tổng hợp báo cáo |
| Developer | Hiểu đúng yêu cầu và tái hiện lỗi | Tạo/sửa working head DRAFT, gửi duyệt; xử lý lỗi được giao đến RESOLVED |
| Tester | Biết nội dung cần kiểm tra và giữ bằng chứng đúng version | Plan/case/link/review, execution, tạo lỗi, retest đóng/mở lại |

Một người có thể giữ vai trò khác nhau ở các project. JWT nhận diện, ProjectMember quyết định quyền. Người dùng xác thực có thể tạo project mới và trở thành PM trong project đó. Role switcher/prototype không thay thế RBAC ở API.

Mục tiêu sản phẩm là luồng quản lý yêu cầu, lập/thực thi kiểm thử và ghi lỗi chạy với dữ liệu mẫu, ba vai trò đúng quyền; có dashboard, thông báo, xuất báo cáo và hướng dẫn chạy. Đạt mục tiêu phải có bằng chứng thao tác/kiểm thử, không chỉ bản đặc tả.

## 3. Trong phạm vi Đồ án 1

| Cụm chức năng | Nội dung đã mô tả trong phân tích | Story |
| --- | --- | --- |
| Project/member | Đăng ký/đăng nhập, project, membership, danh tính và chuyển project; thêm tài khoản đã đăng ký bằng email | US-01–US-04 |
| Yêu cầu/backlog | FR/NFR/User Story, tìm/lọc, AC riêng, snapshot và baseline, lịch sử; backlog là tập USER_STORY | US-05–US-09 |
| Kiểm thử | Test Plan, Test Case, nhiều–nhiều plan/case và requirement/case; rà soát theo baseline | US-10–US-13 |
| Execution/lỗi | Bằng chứng bất biến, FAILED/thủ công, vòng đời lỗi, retest mới, source và history | US-14–US-18 |
| Truy vết | Ma trận hai chiều, orphan, suspect, nguồn phát hiện và hiệu lực hiện hành/lịch sử | US-19–US-22 |
| Chỉ số/báo cáo | Coverage/pass rate/phân bố lỗi; thông báo trong ứng dụng; CSV/HTML/in PDF hỗ trợ tổng hợp | US-23–US-25; thông báo US-16/US-21 |

Các điều chỉnh cách diễn đạt bám hợp đồng hiện có: chưa gửi email mời; chưa refresh-token; version dùng v1/v2…; không cam kết có công cụ diff tự động hay Kanban; xuất dữ liệu/tổng hợp không đồng nghĩa tự tạo/nộp báo cáo học phần.

### Luồng lõi và ràng buộc

1. Tạo yêu cầu/snapshot DRAFT, gửi duyệt đúng revision và PM approve thành baseline.
2. Tester tạo READY case, link một/nhiều baseline; case có thể nằm trong nhiều Test Plans.
3. Tester ghi execution với snapshot/revision test và toàn bộ tập baseline. FAILED có thể tạo một/nhiều lỗi; có thể tạo MANUAL với baseline liên quan.
4. PM giao lỗi; Developer được giao start/resolve; Tester xác nhận target và retest mới để CLOSED/REOPENED/RETEST.
5. Lưu nháp/submit không đổi baseline. Approval mới đổi baseline và đánh link suspect; review từng link không tạo PASS; PASS không tự review. Sửa test, archive yêu cầu/test hoặc thay tập liên kết cũng có thể làm execution cũ không còn hiện hành mà không có approval mới.
6. Archive/deprecate giữ lịch sử. Các mutation requirement, plan/case/link/execution/defect và membership bị chặn khi project ARCHIVED; PM quản trị metadata/trạng thái project và thành viên đánh dấu thông báo của mình đã đọc là ngoại lệ hiện có. Chính sách PM mở lại project cần nhóm xác nhận.
7. VERIFIED của ma trận là kết quả tổng hợp, phân biệt Requirement.status. Enum IN_DEVELOPMENT/VERIFIED hiện chưa có luồng API thao tác tiến độ riêng.

Quy tắc retest mục tiêu yêu cầu chọn/xác nhận target sau lần RESOLVED gần nhất. Mã tĩnh chưa cưỡng chế thứ tự thời gian này; hạn chế ở [US-17 và mục 5](USER_STORIES_DETAILED.md), không ghi là đã nghiệm thu.

## 4. Ngoài phạm vi Đồ án 1

- AI/LLM/RAG, chatbot, tự sinh test bằng AI hoặc phân tích mã nguồn bằng AI.
- GitHub/GitLab integration, webhook, commit/pull-request/release traceability.
- Tính năng quản lý CI/CD, code coverage/static analysis/Quality Gate cho dự án khách hàng.
- Mobile app, microservices, observability phức tạp và production quy mô lớn.

Bộ prompt được lưu như tài liệu quá trình làm đồ án; không biến thành tính năng AI của ReqQuality. Jest/React Testing Library/integration tests và đo coverage mã ứng dụng là hoạt động phát triển/kiểm thử của nhóm, không phải tính năng DevQualityOps trong sản phẩm Đồ án 1.

## 5. Kiến trúc đã chốt

```mermaid
flowchart TD
    WEB["React + TypeScript — Vercel"] --> API["NestJS REST API — Render"]
    API --> DB["PostgreSQL + Prisma — Supabase"]
    LOCAL["Docker / local — phương án demo dự phòng"] -.-> WEB
    LOCAL -.-> API
    LOCAL -.-> DB
```

Web Client → REST API → Application Services → PostgreSQL; JWT + RBAC theo project. Không dùng Google Cloud Run. Cấu hình/hướng dẫn hoặc tên nền tảng không phải bằng chứng đã deploy; kết quả runtime phải ghi ngày/môi trường riêng.

## 6. Yêu cầu chất lượng và cách kiểm chứng

| Nhóm | Yêu cầu/tiêu chí phân tích | Kiểm chứng cần có |
| --- | --- | --- |
| Toàn vẹn và truy vết | Giữ snapshot/lịch sử; không dùng PASS stale; không nhân coverage vì nhiều lỗi | Review domain/ERD và test tình huống nhiều link, baseline đổi, archive |
| Phân quyền | Vai trò theo membership; ID tham chiếu cùng project; Developer không approve/close | Tình huống API vượt quyền, đổi ID project; luồng ba vai trò |
| Tính khả dụng | UI tiếng Việt; loading/error/empty/read-only; giữ form khi lỗi; keyboard/focus | Kiểm tra thao tác và responsive, không dùng build thay cho UI test |
| Chỉ số | Coverage liên kết/baseline riêng; pass rate theo cấu hình hiện hành; null khi mẫu số 0 | Đối chiếu dữ liệu mẫu và định nghĩa SQA |
| Khả năng chạy demo | Hướng dẫn local; Vercel/Render/Supabase; Docker/local dự phòng | Thử từ môi trường sạch, health và luồng chính; ghi riêng mức kiểm chứng |
| Hiệu năng và dễ làm quen | Mục tiêu tham khảo trong nghiên cứu cũ chưa phải ngưỡng đã được nhóm xác nhận | Chốt tải/dữ liệu/môi trường và cách đo trước khi ghi kết quả đạt |

ISO/IEC 25010 dùng làm tài liệu nghiên cứu/định hướng tiêu chí chất lượng; không ghi ứng dụng có chứng nhận hoặc điểm ISO tổng hợp. Các giá trị 200 ms/500 ms/15 phút trong bản nghiên cứu cũ chưa có bằng chứng đo trong đợt rà soát này.

## 7. Đầu ra Sprint 2 và điều kiện chốt

| Phụ trách | Đầu ra | Điều kiện xác nhận |
| --- | --- | --- |
| Quốc Hướng — trưởng nhóm | Backlog, User Story/AC, Use Case/actor, domain Project/Requirement/Version | Đối chiếu phạm vi và review chéo với Đức Huy |
| Đức Huy | ERD, Test Plan/Case/Execution/Defect, traceability và hiệu lực bằng chứng | Đối chiếu SRS/domain và review chéo với Quốc Hướng |
| Cả hai | Bảng quyết định/hạn chế, kế hoạch Sprint 3, báo cáo ngày 11/10 | Xác nhận nội dung thực tế, ngày kết quả và minh chứng; xuất Nhom05_20261011.pdf |

Sprint 3, 12/10–25/10: Quốc Hướng thiết kế frontend/project/member/backlog/UI PM; Đức Huy thiết kế backend/database/JWT/membership/API nền tảng. Lịch chính thức giữ 07/09–26/12/2026; Sprint 1 chỉ tìm hiểu; Sprint 8 ngắn 21/12–26/12. Bản prototype/mã chuẩn bị trước được dùng đối chiếu, không tự tính như công việc hai tuần vừa qua.

Các câu hỏi nghiệp vụ còn cần nhóm xác nhận được giữ tại [User Stories, mục 5](USER_STORIES_DETAILED.md) và [Use Case UC-01](USE_CASE_SPECIFICATIONS.md). Bản rà soát ngày 10/10 chuẩn bị đầu ra để nhóm review; chưa tự ghi “hai thành viên đã nghiệm thu”.
