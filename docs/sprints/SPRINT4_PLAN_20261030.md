# Sprint 4 — Kế hoạch tác nghiệp và GitHub issues

- **Document ID:** SE121-S4-PLAN-20261030
- **Phiên bản:** 1.0 — lập ngày 30/10/2026.
- **Document Owner:** Trần Hữu Quốc Hướng — trưởng nhóm; đồng review: Nguyễn Lê Đức Huy.
- **Lịch chính thức:** 26/10–08/11/2026. Kế hoạch tác nghiệp cho phần còn lại từ 30/10; không đổi ngày bắt đầu sprint hoặc ghi lùi tiến độ.
- **Hạn báo cáo:** 23:59 ngày 08/11/2026, Asia/Saigon.
- **Trạng thái:** Đã soạn kế hoạch; công việc chưa được đánh dấu hoàn thành/nghiệm thu. Người dùng chọn Sprint 4 ngày 30/10.
- **GitHub milestone:** [Sprint 4 · 26/10–08/11/2026](https://github.com/thqhuong/ReqQuality/milestone/3). Đã tạo 8 issues và assign; công việc vẫn OPEN. GitHub lưu due date theo ngày; hạn thực tế 23:59 Asia/Saigon ghi trong mô tả.

## 1. Mục tiêu và phạm vi

Hoàn thiện và nghiệm thu luồng FR/NFR/User Story → snapshot/baseline được duyệt → liên kết Test Case, cùng Test Plan/Test Case có bộ lọc và lịch sử nhất quán. Xử lý lỗi phiên đăng nhập và gỡ người phụ trách đã ghi nhận; bảo đảm kết quả integration/coverage phản ánh đủ các suite trên revision cuối.

Phạm vi chính theo [Noi Dung.md](../../Noi%20Dung.md), [lịch sprint](../REQQUALITY_SPRINT_PLAN.md) và [US-05–US-13](../srs/USER_STORIES_DETAILED.md). Phần review liên kết thuộc US-21 chỉ phục vụ baseline Requirement–Test Case trong Sprint 4. Quốc Hướng giữ vai trò trưởng nhóm, phụ trách yêu cầu/frontend/kiến trúc; Đức Huy phụ trách SQA/backend/database/Test Plan/Test Case. Mỗi issue có một owner và thành viên còn lại review.

Execution/Defect chỉ chạy hồi quy khi thay đổi chạm tới bất biến lịch sử; phát triển mới giữ Sprint 5 (09/11–22/11). Dashboard, thông báo, export và hoàn thiện bộ prompt trước 24/11 giữ Sprint 6. Phạm vi sản phẩm không có AI/RAG, Git integration hoặc truy vết mã nguồn. Cấu hình CI trong backlog này là hoạt động kiểm chứng repository.

## 2. Căn cứ và trạng thái ban đầu ngày 30/10

- Remote: thqhuong/ReqQuality. Hai assignee hợp lệ đã xác minh bằng GitHub API: Quốc Hướng `@thqhuong`, Đức Huy `@dhuyy-06`.
- Nhánh local: `feat/se121-sprint4-requirements-testing`; HEAD và remote develop cùng `63bdcb6123cffa66419607de133e8ee6575c1641`.
- FR/NFR/User Story, version/approve/baseline và Plan/Case đã có; không lập backlog xây lại CRUD.
- [Increment 23/10](SPRINT4_IMPLEMENTATION_20261022.md) đã có local: S4-01 lọc yêu cầu/snapshot, S4-02 lọc test case, S4-03 giữ membership lịch sử. Các thay đổi và tests vẫn modified/untracked, chưa xem là đã tích hợp hay nhóm nghiệm thu.
- Audit 25/10 (`docs/sqa/AUDIT_20261025.md`, chỉ có local/chưa xuất bản cùng bàn giao 08/11) ghi BE 107/107, FE 130/130 và E2E 2/2 ở worktree; đây là kết quả lịch sử. Ngày lập kế hoạch chỉ rà soát tĩnh và GitHub, không chạy lại sản phẩm.
- Audit còn hai lỗi sản phẩm: session race P1, gỡ assignee lưu ngầm P2; CI thiếu DB/coverage có thể bỏ qua integration. Tám issue dưới đây tiếp nhận phần liên quan.
- GitHub hiện có #2–#9 còn mở, milestone Sprint 2/3; chưa có milestone/issues Sprint 4 tại thời điểm đối chiếu. PR #10 develop → main còn mở; việc lập sprint không tự merge PR.

## 3. Sprint backlog và phân công

SP là ước lượng tương đối cho phần còn lại, không phải giờ hoặc bằng chứng hoàn thành; cần hiệu chỉnh khi triage phát hiện thêm việc. Tổng **20 SP**, mỗi người **10 SP / 4 issues**.

| Mã | GitHub issue | Công việc | Owner | SP | Mốc dự kiến | Phụ thuộc |
| --- | --- | --- | --- | ---: | --- | --- |
| T1 | [#11](https://github.com/thqhuong/ReqQuality/issues/11) | Chặn phiên khôi phục cũ ghi đè tài khoản mới | Quốc Hướng | 2 | 01/11/2026 | Độc lập |
| T2 | [#12](https://github.com/thqhuong/ReqQuality/issues/12) | Quy định và hỗ trợ gỡ người phụ trách yêu cầu | Đức Huy | 2 | 01/11/2026 | Độc lập |
| T3 | [#13](https://github.com/thqhuong/ReqQuality/issues/13) | Gỡ người phụ trách yêu cầu và hiển thị đúng sau tải lại | Quốc Hướng | 2 | 02/11/2026 | T2 |
| T4 | [#14](https://github.com/thqhuong/ReqQuality/issues/14) | Review và tích hợp FR/NFR, bộ lọc và snapshot phiên bản | Quốc Hướng | 4 | 04/11/2026 | T1, T3 |
| T5 | [#15](https://github.com/thqhuong/ReqQuality/issues/15) | Review Test Plan/Test Case, bộ lọc và membership lịch sử | Đức Huy | 3 | 04/11/2026 | Độc lập |
| T6 | [#16](https://github.com/thqhuong/ReqQuality/issues/16) | Bắt buộc chạy PostgreSQL integration và coverage thật | Đức Huy | 2 | 03/11/2026 | Độc lập |
| T7 | [#17](https://github.com/thqhuong/ReqQuality/issues/17) | Kiểm chứng Requirement–Test Case theo baseline, revision và quyền | Đức Huy | 3 | 07/11/2026 | T4, T5, T6 |
| T8 | [#18](https://github.com/thqhuong/ReqQuality/issues/18) | Chốt nghiệm thu chéo, nhật ký prompt và báo cáo 08/11 | Quốc Hướng | 2 | 08/11/2026, trước 23:59 Asia/Saigon | T1, T2, T3, T4, T5, T6, T7 |

Mọi issue mới đều mở, có AC riêng, mức ưu tiên và người review chéo. Mốc trong issue là mục tiêu thực hiện; ngày sprint giữ nguyên theo đề cương.

## 4. Nhịp triển khai phần còn lại

| Thời gian | Quốc Hướng | Đức Huy | Đầu ra |
| --- | --- | --- | --- |
| 30/10–01/11 | Triage baseline, sửa session race | Chốt API gỡ assignee, khởi động CI DB | Hai lỗi có regression/hợp đồng, CI được cấu hình |
| 02/11–04/11 | Tích hợp UI gỡ gán; review yêu cầu/version | Review Plan/Case và membership; hoàn thiện CI | PR về develop, review chéo, test/build liên quan |
| 05/11–07/11 | Review fixture, quyền/UI và sửa gap frontend | Kiểm chứng baseline/link/revision, regression và evidence | Ma trận AC trên revision tích hợp cuối |
| 08/11 | Tổng hợp báo cáo, prompt và điều phối đóng sprint | Đối soát kết quả/format, xác nhận phần SQA | Hồ sơ review và báo cáo sẵn sàng để nhóm nộp |

Phần 26/10–29/10 chỉ ghi nếu có bằng chứng thực tế được nhóm xác nhận; không suy từ kế hoạch ngày 30/10.

## 5. Phụ thuộc và việc tồn từ sprint trước

- #3 giữ vai trò ghi quyết định nghiệp vụ còn mở. Nếu quyết định tác động quyền approve/archived/baseline, hai thành viên ghi kết luận tại issue đó trước khi chốt AC liên quan; không tạo issue quyết định trùng.
- #4/#5/#8 là hồ sơ nền tảng và review Sprint 3. Đối chiếu bằng chứng mới nhưng giữ nguyên milestone/lịch sử, không tự đóng hoặc chuyển chúng chỉ vì code đã có.
- #7 tiếp tục quản lý dependency audit. Không coi số cảnh báo ngày 11/10 là số hiện tại; triage lại nếu ảnh hưởng bản tích hợp Sprint 4.
- #6 quản lý kiểm chứng Docker/demo dự phòng; ghi rõ phương án local nếu Docker chưa được kiểm chứng, không ghi Docker PASS từ Compose validation.
- #9 quản lý thứ tự xác nhận retest target, giữ cho nghiệm thu Execution/Defect Sprint 5. Không tạo bản sao trong Sprint 4.
- #2 có thông tin trạng thái báo cáo cũ hơn hồ sơ xác nhận ngày 14/10; chỉ đối chiếu, không tự sửa các bản đã nộp hoặc khẳng định review chưa diễn ra.

```mermaid
flowchart LR
    T2["T2 API gỡ assignee"] --> T3["T3 UI gỡ assignee"]
    T1["T1 Phiên đăng nhập"] --> T4["T4 Yêu cầu và snapshot"]
    T3 --> T4
    T4 --> T7["T7 Baseline và quyền"]
    T5["T5 Test Plan / Test Case"] --> T7
    T6["T6 CI PostgreSQL và coverage"] --> T7
    T7 --> T8["T8 Review và báo cáo 08/11"]
    T1 --> T8
```

## 6. Điều kiện hoàn thành

- AC từng issue có bằng chứng và review của thành viên còn lại; PR tích hợp theo GitFlow về develop, có SHA cuối. Giữ và review diff local hiện có, không ghi đè/reset để bắt đầu lại.
- UI/API thực hiện được tạo/lọc/sửa yêu cầu, snapshot/baseline, liên kết/review và Plan/Case đúng quyền; gỡ assignment thực sự lưu bền vững; không còn session race đã tái hiện.
- CI chạy PostgreSQL integration đầy đủ, không skip vì thiếu DB; FE/BE build và tests liên quan đạt. Coverage statements/branches/functions/lines ≥70% với scope hiện hành; không thay scope để đạt ngưỡng.
- Fixture nhiều project/role, nhiều baseline/link, archived/deprecated và stale revision kiểm chứng không ghi sai hoặc sửa bằng chứng lịch sử.
- Lỗi chặn luồng chưa sửa khiến AC tương ứng chưa đạt; việc còn mở có owner, lý do và hướng xử lý. Cả hai xác nhận trước khi ghi nghiệm thu nhóm; AI hoặc test xanh không thay xác nhận đó.
- Báo cáo `Nhom05_20261108.*` đúng mẫu submitted, chỉ chứa kết quả có bằng chứng. Nhóm tự nộp PDF, trạng thái đã nộp cần xác nhận/bằng chứng upload riêng.
- Nhật ký prompt có mục tiêu/input/system prompt/output/kết quả/giới hạn, tiếp tục tích lũy để hoàn thiện bộ prompt trước 24/11.

## 7. Rủi ro và cách theo dõi

| Rủi ro | Cách xử lý | Owner |
| --- | --- | --- |
| Lẫn lộn code local, tích hợp và nghiệm thu | Ghi trạng thái/PR/SHA và review riêng; chạy kiểm chứng cuối | Quốc Hướng |
| Thiếu DB khiến CI xanh nhưng integration bỏ qua | DB service, migrate, preflight bắt thiếu DB và ghi số suite/skips | Đức Huy |
| Lịch sử membership/baseline bị sửa khi update | Regression archived/deprecated, multi-link, revision và transaction | Đức Huy |
| API/UI hiểu gỡ assignment khác nhau | T2 chốt contract trước T3, kiểm gán → gỡ → reload | Cả hai |
| Mốc còn lại ngắn, có carryover Sprint 3 | Ưu tiên lỗi và core US-05–US-13; ghi phần hoãn thực tế, không mở rộng scope | Quốc Hướng |

## 8. Document control

| Phiên bản | Ngày | Nội dung | Trạng thái review |
| --- | --- | --- | --- |
| 1.0 | 30/10/2026 | Soạn kế hoạch theo lựa chọn Sprint 4; audit độc lập scope/code, tạo issue và assign | AI rà soát; chờ hai thành viên xác nhận thực hiện/nghiệm thu |

Thuật ngữ: AC = tiêu chí chấp nhận; SP = story point; baseline = phiên bản yêu cầu đã duyệt; membership = quan hệ Plan–Case; revision = số phiên bản đồng thời dùng để phát hiện cập nhật lỗi thời.
