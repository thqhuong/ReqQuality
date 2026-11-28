# Chốt Quyết định Nghiệp vụ và Tiêu chí Nghiệm thu Nền tảng — Issue #3

| Kiểm soát tài liệu | Nội dung |
| --- | --- |
| **Document ID** | `DOC-SRS-DECISIONS-03` |
| **Version** | `1.0` |
| **Ngày chốt** | `29/11/2026` (Asia/Saigon) |
| **Chủ trì (Owner)** | Trần Hữu Quốc Hướng (`@thqhuong`, 24520644) |
| **Review & Đối chiếu** | Nguyễn Lê Đức Huy (`@dhuyy-06`, 24520680) |
| **Phạm vi đối chiếu** | [Noi Dung.md](../../Noi%20Dung.md), [USER_STORIES_DETAILED.md](./USER_STORIES_DETAILED.md), [FOUNDATION_API.md](../architecture/FOUNDATION_API.md), [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md), [ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md) |

---

## 1. Mục đích

Tài liệu này chốt chính thức 4 điểm nghiệp vụ còn mở được nêu tại Issue [#3](https://github.com/thqhuong/ReqQuality/issues/3) và mục 5 của [USER_STORIES_DETAILED.md](./USER_STORIES_DETAILED.md), làm cơ sở thống nhất giữa đặc tả yêu cầu, API/DB hiện hành và nghiệm thu cuối kỳ Đồ án 1.

---

## 2. Các quyết định đã chốt

### Quyết định 01 — Chính sách PM tự duyệt yêu cầu (`US-07`)
- **Câu hỏi mở:** PM có được phép phê duyệt baseline yêu cầu do chính mình tạo hoặc gửi duyệt hay bắt buộc tách người tạo/người duyệt (four-eyes)?
- **Quyết định chốt:** **Chấp nhận hiện trạng (cho phép PM tự phê duyệt trong phạm vi Đồ án 1).**
- **Lý do & kiểm soát:**
  1. Hệ thống thiết kế cho nhóm phát triển quy mô nhỏ; nhiều dự án thử nghiệm hoặc dự án chỉ có 1 Project Manager (`PRIVATE` trong dữ liệu mẫu) sẽ bị bế tắc luồng `DRAFT → UNDER_REVIEW → APPROVED` nếu cấm PM tự duyệt.
  2. Tính giải trình vẫn được bảo đảm qua `expectedRevision`, `modifiedById`, `approvedById` và `approvedAt` trên từng snapshot `RequirementVersion`.
  3. Cơ chế bắt buộc tách người tạo/người duyệt (nếu mở rộng cho doanh nghiệp lớn) được xếp vào hướng phát triển Đồ án 2.

### Quyết định 02 — Ngoại lệ ghi trên dự án `ARCHIVED` (`US-02`, `FOUNDATION_API.md`)
- **Câu hỏi mở:** Khi dự án ở trạng thái `ARCHIVED`, ngoại lệ ghi nào được phép và ngoại lệ nào bị chặn?
- **Quyết định chốt:** **Chấp nhận chính sách hiện hành được kiểm chứng tại Issue #5.**
- **Quy tắc áp dụng:**
  1. Chặn toàn bộ thao tác ghi hiện vật nghiệp vụ và thành viên (`Requirement`, `TestPlan`, `TestCase`, `RequirementTestCase`, `TestExecution`, `Defect`, `ProjectMember`) bằng `HTTP 409`/`403` qua `AccessService.ensureEditable`.
  2. Chỉ cho phép **2 ngoại lệ có kiểm soát**:
     - PM cập nhật metadata dự án hoặc khôi phục trạng thái dự án (`ACTIVE ↔ ARCHIVED`) để tránh khóa vĩnh viễn dự án khi lưu trữ nhầm.
     - Từng thành viên đánh dấu đã đọc thông báo cá nhân của chính mình (`NotificationsService.read`).

### Quyết định 03 — Vòng đời trạng thái tiến độ yêu cầu (`US-05..US-09`, `US-19`)
- **Câu hỏi mở:** Có bổ sung API chuyển trạng thái tiến độ `IN_DEVELOPMENT` / `VERIFIED` thủ công trên `Requirement` hay giữ cơ chế hiện hành?
- **Quyết định chốt:** **Giữ mô hình 3 lớp trạng thái tách bạch hiện hành; không thêm API chuyển `IN_DEVELOPMENT` / `VERIFIED` thủ công trong Đồ án 1.**
- **Quy tắc áp dụng:**
  1. Vòng đời hiện vật (`Requirement.status`): `ACTIVE` / `DEPRECATED`.
  2. Vòng đời phê duyệt snapshot (`RequirementVersion.reviewStatus`): `DRAFT` / `UNDER_REVIEW` / `APPROVED`.
  3. Trạng thái xác minh chất lượng (`ORPHAN` / `NEEDS_REVIEW` / `IN_PROGRESS` / `AT_RISK` / `VERIFIED`): được suy dẫn tự động trên ma trận truy vết từ liên kết hợp lệ và bằng chứng `TestExecution` thực tế (`traceability.logic.ts`), không cho phép gán tay `VERIFIED` khi chưa có test đạt.

### Quyết định 04 — Ràng buộc thời điểm xác nhận mục tiêu retest sau `RESOLVED` (`US-17`, Issue #9)
- **Câu hỏi mở:** Có bắt buộc chọn/xác nhận lại verification target sau lần `RESOLVED` gần nhất hay cho phép giữ target cũ trước khi Developer sửa xong?
- **Quyết định chốt:** **Bắt buộc xác nhận lại sau lần `RESOLVED` gần nhất; vô hiệu hóa target cũ khi `RESOLVED` hoặc `FAILED → REOPENED`.**
- **Hiện thực & kiểm chứng:** Đã triển khai và kiểm chứng đầy đủ tại **PR #38** (`fix/issue-9-retest-target`, biên bản [ISSUE_9_RETEST_TARGET.md](../sqa/ISSUE_9_RETEST_TARGET.md)): chặn `POST /defects/:id/verification` trước `RESOLVED` (`HTTP 409`), xóa target khi `resolve` và `REOPENED`, trả `409 Conflict` khi thiếu target hoặc target trước lần `RESOLVED` gần nhất.

---

## 3. Ánh xạ tiêu chí nghiệm thu nền tảng (`US-01..US-04`, `US-06`)

| User Story | Hợp đồng / Hành vi chuẩn | Bằng chứng kiểm chứng |
| --- | --- | --- |
| **US-01** Đăng ký & đăng nhập | JWT 8h, bcrypt cost 12, throttle IP, kiểm tra `isActive` | [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md) (F01–F04) |
| **US-02** Tạo & quản lý dự án | Key in hoa 2–10 ký tự, người tạo làm PM, chính sách `ARCHIVED` theo QĐ 02 | [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md) (F05–F07, F12) |
| **US-03** Quản lý thành viên | 3 vai trò `PROJECT_MANAGER`/`DEVELOPER`/`TESTER`, bảo vệ PM cuối đồng thời | [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md) (F08–F10) |
| **US-04** Danh tính & chuyển dự án | Cô lập dữ liệu/quyền theo membership dự án; generation guard chống ghi đè phiên | [ISSUE_5_FOUNDATION_ACCEPTANCE.md](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md) (F11), PR #19 |
| **US-06** Tìm kiếm & lọc backlog | Lọc `USER_STORY`, kết hợp bộ lọc + phân trang, giữ ngữ cảnh URL | PR #19, PR #51 (`QuickFilterBar`), E2E `sprint4.spec.ts` |

---

## 4. Kết luận

Bốn quyết định trên giữ nguyên phạm vi Đồ án 1 tại [Noi Dung.md](../../Noi%20Dung.md) (không thêm AI/RAG, không thêm Git/CI/code traceability vào sản phẩm) và đồng bộ hoàn toàn với mã nguồn đã hợp nhất trên `develop`.
