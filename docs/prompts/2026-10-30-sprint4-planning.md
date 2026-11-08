# Nhật ký hỗ trợ lập kế hoạch Sprint 4 — 30/10/2026

- **Document ID:** SE121-PROMPT-S4-PLAN-20261030
- **Document Owner:** Trần Hữu Quốc Hướng; review kỹ thuật/phân công: Nguyễn Lê Đức Huy.
- **Trạng thái:** Nhật ký AI lập kế hoạch và tạo issues; không xác nhận hai thành viên hoàn thành hoặc GVHD nghiệm thu.

## Mục tiêu

Lập Sprint 4 theo phạm vi đề cương, tránh giao lại phần đã có, tạo GitHub issues với owner/reviewer/AC/phụ thuộc/mốc cụ thể.

## Input

Yêu cầu người dùng: “soạn sprint tiếp theo cho môn đồ án 1, từ đó tạo các issues và assign người phù hợp làm issue đó.”

Người dùng chọn rõ: **Sprint 4: 26/10–08/11 (đợt đang diễn ra)**. Lựa chọn này thay giả định ban đầu Sprint 5 theo lịch ngày 30/10.

Nguồn: AGENTS.md, Noi Dung.md, CODEX.md, ToDo20-9.md (snapshot cũ), kế hoạch sprint, backlog/SRS/mô hình triển khai; increment Sprint 4 ngày 23/10 và audit 25/10; GitHub issues/milestones/assignees/PRs hiện hành. CODEX.md còn ghi Sprint 3 nên dùng lịch chính thức trong Noi Dung.md cho ngày và phạm vi.

## Chỉ dẫn tác vụ có thể tái sử dụng

> Đối chiếu lịch chính thức và phạm vi Đồ án 1. Chỉ lập phần việc còn lại từ ngày lập kế hoạch. Phân biệt mã local, tích hợp và nghiệm thu. Chia cân bằng Quốc Hướng (trưởng nhóm, yêu cầu/frontend/kiến trúc) và Đức Huy (backend/SQA/Test Plan/Test Case); mỗi issue một owner và người còn lại review. Viết AC quan sát được, phụ thuộc, mốc và bằng chứng. Kiểm tra GitHub để tránh trùng, xác minh tài khoản assign. Giữ Execution/Defect phát triển mới cho Sprint 5 và dashboard/thông báo/export cho Sprint 6.

Đây là chỉ dẫn tác vụ được ghi lại cho nhóm sử dụng, không phải bản chép cấu hình nội bộ của công cụ.

## Xử lý và review

- Hai lượt rà soát độc lập: phạm vi/SRS và mã nguồn/increment/audit; thống nhất core đã có, backlog cần review/tích hợp và sửa gap.
- Rà soát draft trước xuất bản xác nhận dependency không vòng, quyền Plan/Case theo SRS, 20 SP chia 10 SP/người. Đã sửa một đường dẫn test không tồn tại thành domain-edge.integration.spec.ts; AC link trùng ghi không nhân bản thay vì suy đoán luôn bị từ chối.
- Xác minh assignee qua GitHub API: `thqhuong` và `dhuyy-06`. Dùng gh CLI đã đăng nhập; không ghi credential.
- Tạo milestone và 8 issues; body dùng file UTF-8 với xuống dòng thật. Cập nhật các tham chiếu issue sau khi có số.
- GitHub chuẩn hóa due_on về ngày 08/11; hạn theo giờ Việt Nam 23:59 được giữ trong mô tả milestone và issue báo cáo.

## Output

- [Kế hoạch Sprint 4](../sprints/SPRINT4_PLAN_20261030.md).
- [Milestone Sprint 4](https://github.com/thqhuong/ReqQuality/milestone/3).
- [#11 — Chặn phiên khôi phục cũ ghi đè tài khoản mới](https://github.com/thqhuong/ReqQuality/issues/11) — `@thqhuong`, 2 SP.
- [#12 — Quy định và hỗ trợ gỡ người phụ trách yêu cầu](https://github.com/thqhuong/ReqQuality/issues/12) — `@dhuyy-06`, 2 SP.
- [#13 — Gỡ người phụ trách yêu cầu và hiển thị đúng sau tải lại](https://github.com/thqhuong/ReqQuality/issues/13) — `@thqhuong`, 2 SP.
- [#14 — Review và tích hợp FR/NFR, bộ lọc và snapshot phiên bản](https://github.com/thqhuong/ReqQuality/issues/14) — `@thqhuong`, 4 SP.
- [#15 — Review Test Plan/Test Case, bộ lọc và membership lịch sử](https://github.com/thqhuong/ReqQuality/issues/15) — `@dhuyy-06`, 3 SP.
- [#16 — Bắt buộc chạy PostgreSQL integration và coverage thật](https://github.com/thqhuong/ReqQuality/issues/16) — `@dhuyy-06`, 2 SP.
- [#17 — Kiểm chứng Requirement–Test Case theo baseline, revision và quyền](https://github.com/thqhuong/ReqQuality/issues/17) — `@dhuyy-06`, 3 SP.
- [#18 — Chốt nghiệm thu chéo, nhật ký prompt và báo cáo 08/11](https://github.com/thqhuong/ReqQuality/issues/18) — `@thqhuong`, 2 SP.

Quốc Hướng: #11/#13/#14/#18 = **4 issues, 10 SP**. Đức Huy: #12/#15/#16/#17 = **4 issues, 10 SP**.

## Kiểm chứng và giới hạn

**Kết quả đọc lại ngày 30/10: PASS.** Cả 8 issues đều OPEN, đúng một assignee, milestone số 3, labels và body khớp draft cuối; đủ tham chiếu phụ thuộc. Mỗi thành viên nhận 4 issues/10 SP. Milestone ghi 8 open/0 closed và hạn 23:59 Asia/Saigon trong mô tả; bảng kế hoạch liên kết đủ #11–#18, kiểm tra whitespace của mục lục đạt.

Kiểm chứng tác vụ bằng cách đọc lại GitHub API: số issue, state OPEN, assignee, milestone, labels, body/AC và tham chiếu phụ thuộc so với draft. Kế hoạch và nhật ký được kiểm tra liên kết/tổng SP; không chạy build/tests sản phẩm vì tác vụ này chỉ lập kế hoạch và quản lý issues.

Kết quả BE107/FE130/E2E2 trong tài liệu 23–25/10 chỉ được trích làm bối cảnh lịch sử. Không sửa source code, không commit/push/merge/deploy hoặc upload báo cáo trong lượt lập kế hoạch này. Các file local cũ được giữ nguyên; mới bổ sung kế hoạch/nhật ký và đường dẫn mục lục sprint.
