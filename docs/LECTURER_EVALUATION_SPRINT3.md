# NHẬN XÉT & ĐÁNH GIÁ CỦA GIẢNG VIÊN HƯỚNG DẪN (SPRINT 3)

> **Môn học**: Đồ án 1 (SE121) — Học kỳ 1, Năm học 2026–2027  
> **Đề tài STT 119**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Giảng viên hướng dẫn (GVHD)**: **ThS. Võ Tuấn Kiệt** (`kietvt@uit.edu.vn`)  
> **Nhóm sinh viên thực hiện**: **Nhóm 05**  
> - **Trần Hữu Quốc Hướng** (MSSV: `24520644`) — Trưởng nhóm  
> - **Nguyễn Lê Đức Huy** (MSSV: `24520680`) — Thành viên  
> **Kỳ đánh giá**: **Sprint 3 (12/10/2026 – 25/10/2026)** — Mốc báo cáo định kỳ **25/10/2026**

---

## 1. Tổng quan Đánh giá từ Giảng viên

Qua quá trình theo dõi mã nguồn, kiến trúc hệ thống và kiểm tra trực tiếp giao diện ứng dụng **ReqQuality** tại mốc kết thúc Sprint 3, tôi ghi nhận và đánh giá như sau:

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

## 2. Các yêu cầu chuyên môn bắt buộc cho Sprint 4 (26/10/2026 – 08/11/2026)

Để đảm bảo hệ thống bám sát bản chất học thuật của môn **Kỹ thuật Phần mềm** và **Đảm bảo chất lượng phần mềm**, tôi yêu cầu Nhóm 05 tập trung giải quyết triệt để các bài toán cốt lõi sau trong Sprint 4:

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
- **Kết luận**: **THÔNG QUA TIẾN ĐỘ SPRINT 3**. Đề nghị nhóm tiếp tục giữ vững tiến độ và chất lượng cho Sprint 4.

---
*TP. Hồ Chí Minh, ngày 25 tháng 10 năm 2026*  
**Giảng viên hướng dẫn**  
*(Đã ký)*  
**ThS. Võ Tuấn Kiệt**
