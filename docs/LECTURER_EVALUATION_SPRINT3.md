# DỰ THẢO NỘI BỘ PHỤC VỤ REVIEW SPRINT 3

> **Đính chính 08/11/2026:** Đây là bản mô phỏng nội bộ, không phải nhận xét/chữ ký hay xác nhận của GVHD. Chưa có nguồn chứng minh ThS. Võ Tuấn Kiệt đã review/nghiệm thu Sprint 3. Các nhận định bên dưới là nội dung dự thảo cũ, không dùng làm bằng chứng tiến độ. Audit 25/10 nằm tại `docs/sqa/AUDIT_20261025.md` trong workspace, chưa xuất bản cùng đợt này; [bàn giao 08/11](./sprints/SPRINT4_HANDOFF_20261108.md) có bằng chứng mới được đóng gói riêng. Báo cáo đã lưu giữ nguyên.

> **Môn học**: Đồ án 1 (SE121) — Học kỳ 1, Năm học 2026–2027  
> **Đề tài STT 119**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Giảng viên hướng dẫn (GVHD)**: **ThS. Võ Tuấn Kiệt** (`kietvt@uit.edu.vn`)  
> **Nhóm sinh viên thực hiện**: **Nhóm 05**  
> - **Trần Hữu Quốc Hướng** (MSSV: `24520644`) — Trưởng nhóm  
> - **Nguyễn Lê Đức Huy** (MSSV: `24520680`) — Thành viên  
> **Kỳ đánh giá**: **Sprint 3 (12/10/2026 – 25/10/2026)** — Mốc báo cáo định kỳ **25/10/2026**

---

## 1. Nhận định dự thảo chưa được xác nhận

Các nhận định sau được soạn nội bộ để nhóm đối chiếu với mã nguồn và bằng chứng. Không gán việc quan sát hay đánh giá này cho giảng viên.

### 1.1. Điểm tiến bộ vượt bậc
1. **Kiến trúc hệ thống chuẩn mực**:
   - Nhóm đã xây dựng cấu trúc dự án rõ ràng, tách bạch giữa Frontend (React 19 + TypeScript + Vite + Tailwind CSS) và Backend (NestJS 11 + Prisma ORM + PostgreSQL).
   - Cơ chế xác thực JWT và phân quyền theo 3 vai trò tác nghiệp (**Project Manager**, **Developer**, **Tester**) đã được hiện thực hóa đúng với đặc tả trong đề cương đã duyệt.
2. **Cải tổ giao diện và trải nghiệm người dùng (UI/UX Transformation)**:
   - Nhóm đã áp dụng xuất sắc tư duy thiết kế hiện đại (**Taste skill & High-End Visual Design**), đưa ReqQuality thoát khỏi hình bóng của một đồ án sinh viên chắp vá hay giao diện mẫu AI đơn điệu (anti-slop).
   - Thiết kế màn hình đăng nhập / xác thực mang phong cách *Dark-Tech SaaS*, kết hợp hài hòa giữa nền không gian đa tầng với bảng màu sapphire/indigo và thẻ nhập liệu tinh tế.
   - Hệ thống font chữ được nâng cấp sang **Plus Jakarta Sans** (cho giao diện và văn bản) và **Outfit** (cho tiêu đề), mang lại cảm giác chuyên nghiệp tương đương các sản phẩm kỹ thuật hàng đầu như Linear hay Vercel.
   - Thẻ hiển thị chỉ số (KPI Bento Grid), bảng ma trận truy vết (Traceability Matrix) và huy hiệu trạng thái (Frosted Pill Badges với đèn LED trạng thái) rất trực quan, khoa học.
3. **Kỷ luật kiểm thử (SQA Discipline)**:
   - Frontend đã đạt **103/103 bài test tự động (Jest + React Testing Library) vượt qua 100%**.
   - Backend đã có 78 bài kiểm thử unit/service logic cho các quy tắc phân quyền, kiểm soát truy cập và bộ lọc xuất dữ liệu.

---

## 2. Các nội dung nghiệp vụ dự thảo cần đối chiếu phạm vi chính thức

Nội dung dự thảo dưới đây không thay [phạm vi chính thức](../Noi%20Dung.md) hoặc kế hoạch sprint. Requirement/baseline và Test Plan/Test Case thuộc Sprint 4; phát triển Execution/Defect mới giữ Sprint 5, dashboard/thông báo/export giữ Sprint 6.

### 2.1. Phân hệ Quản lý Yêu cầu (Requirements Management)
* **Quản lý phiên bản yêu cầu (Requirement Versioning)**:
  - Phải phân định rạch ròi giữa **Bản nháp (Draft)** và **Bản cơ sở (Baseline / Approved)**. 
  - Khi một yêu cầu được chỉnh sửa, hệ thống phải tạo một phiên bản sửa đổi mới (`v1.1`, `v2.0`...) kèm lý do thay đổi (*Revision Note*). Bản nháp đang sửa không được làm mất hiệu lực của Baseline hiện hành.
  - Chỉ người dùng có vai trò **Project Manager** mới có quyền phê duyệt (*Approve*) để đưa phiên bản mới thành Baseline chính thức.

### 2.2. Cơ chế cảnh báo liên kết nghi vấn (Suspect Link Engine)
* **Nguyên tắc nghiệp vụ**:
  - Khi một Requirement được phê duyệt Baseline mới (ví dụ từ `v1.0` lên `v1.1`), hệ thống phải **tự động quét tất cả các Test Case đang liên kết** với Requirement đó.
  - Đánh dấu cờ `needsReview = true` (kèm trạng thái *SUSPECT*) trên toàn bộ các ca kiểm thử tương ứng.
  - Cảnh báo trực tiếp trên **Traceability Matrix** và Dashboard: Thông báo cho Tester biết phạm vi yêu cầu đã bị thay đổi, đòi hỏi Tester phải rà soát lại các bước kiểm thử và dữ liệu test trước khi tiến hành Test Execution mới.
  - Bảo toàn lịch sử kiểm thử: Các lượt chạy kiểm thử (*Test Execution*) cũ được thực hiện trên phiên bản `v1.0` vẫn phải giữ nguyên bằng chứng lịch sử, không được tự động ghi đè hoặc xóa bỏ.

### 2.3. Vòng đời lỗi và kiểm soát phân quyền (Defect Lifecycle & RBAC)
* **Quy trình đóng/mở lỗi nghiêm ngặt**:
  - Khi Test Execution thất bại (`FAILED`), hệ thống tự động trích xuất thông tin liên kết và mở form tạo Defect gắn liền với lượt test đó.
  - **Developer** sau khi sửa code xong chỉ có quyền chuyển trạng thái Defect sang `RESOLVED`. Developer **tuyệt đối không được phép tự đóng lỗi sang `CLOSED`**.
  - **Tester** phải tiến hành kiểm thử xác minh lại (*Re-test*):
    - Nếu chạy lại thành công (`PASSED`): Tester chuyển trạng thái lỗi sang `CLOSED`.
    - Nếu lỗi vẫn tồn tại (`FAILED`): Tester chuyển trạng thái lỗi sang `REOPENED`.

---

## 3. Đánh giá Báo cáo tiến độ Đợt 3 (`Nhom05_20261025.pdf`)

- **Hình thức**: Nhóm tuân thủ rất tốt quy định định dạng báo cáo. Tài liệu trình bày gọn gàng trong **đúng 01 trang A4/Letter**, font Times New Roman cỡ 13, tiêu đề 16 in đậm, lề chuẩn 2.54 cm. Không sử dụng các bảng màu trang trí rườm rà.
- **Nội dung**: Phản ánh trung thực khối lượng công việc thực tế đã hoàn thành trong Sprint 3 (Nền tảng frontend/backend, giao diện quản trị dự án, thành viên, và tái cấu trúc UI/UX). Kế hoạch Sprint 4 rõ ràng, có phân công cụ thể cho từng thành viên (Quốc Hướng, Đức Huy).
- **Trạng thái**: Chưa có xác nhận GVHD thông qua hoặc nhóm nghiệm thu; trạng thái nộp theo [reports/README.md](../reports/README.md).

---
*Dự thảo nội bộ mang mốc Sprint 3 ngày 25/10/2026; đính chính ngày 08/11/2026. Chưa có chữ ký/phê duyệt của GVHD hoặc xác nhận review của hai thành viên.*
