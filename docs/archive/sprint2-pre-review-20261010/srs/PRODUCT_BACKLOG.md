# PRODUCT BACKLOG SƠ BỘ & PHÂN RÃ HỆ THỐNG (PRODUCT BACKLOG & SYSTEM DECOMPOSITION)

> **Cập nhật 22/09/2026:** Backlog ban đầu được giữ làm lịch sử. Thứ tự, quyết định và trạng thái thực tế theo [kế hoạch cải tổ](../REQQUALITY_IMPLEMENTATION_PLAN.md), yêu cầu theo [phụ lục SRS](IMPLEMENTATION_AMENDMENT.md). Không mở rộng sang AI/Đồ án 2.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)  
> **Sprint phụ trách**: Sprint 1 (07/09/2026 - 20/09/2026)  
> **Mã tài liệu**: `DOC-BACKLOG-01` | Phiên bản: `v1.0`

---

## 1. Cấu trúc Phân rã Sản phẩm (Product Breakdown Structure - PBS)

Hệ thống ReqQuality được tổ chức thành **6 Epics lớn**, bao phủ toàn bộ các yêu cầu chức năng và kỹ thuật đã cam kết trong đề cương:

```mermaid
graph TD
    ROOT["Hệ Thống ReqQuality (Đề tài 119)"]
    
    EPIC1["EPIC-01: Quản lý Dự án & Thành viên (RBAC)"]
    EPIC2["EPIC-02: Quản lý Yêu cầu & Phiên bản (Req & Versioning)"]
    EPIC3["EPIC-03: Quản lý Kế hoạch & Ca Kiểm thử (Test Management)"]
    EPIC4["EPIC-04: Thực thi Kiểm thử & Quản lý Lỗi (Execution & Defects)"]
    EPIC5["EPIC-05: Ma trận Truy vết & Tác động (Traceability Matrix)"]
    EPIC6["EPIC-06: Dashboard & Báo cáo Tiến độ (Dashboard & Reports)"]
    
    ROOT --> EPIC1
    ROOT --> EPIC2
    ROOT --> EPIC3
    ROOT --> EPIC4
    ROOT --> EPIC5
    ROOT --> EPIC6
```

---

## 2. Quy ước Ước lượng & Độ ưu tiên

- **Story Points (SP)**: Ước lượng độ phức tạp theo dãy số Fibonacci ($1, 2, 3, 5, 8, 13$).
- **Độ ưu tiên (MoSCoW Method)**:
  - **Must Have (M)**: Bắt buộc phải có trong phiên bản nghiệm thu Đồ án 1.
  - **Should Have (S)**: Nên có, gia tăng giá trị nghiệp vụ mạnh mẽ.
  - **Could Have (C)**: Có thể có nếu còn thời gian dự phòng.
  - **Won't Have (W)**: Nằm ngoài phạm vi Đồ án 1 (dành cho Đồ án 2).
- **Phân công trách nhiệm**:
  - **Quốc Hướng**: Quản lý yêu cầu, phân tích tác động, giao diện người dùng, dashboard, báo cáo.
  - **Đức Huy**: Quản lý chất lượng, kế hoạch kiểm thử, ca kiểm thử, vòng đời defect, CSDL PostgreSQL.

---

## 3. Danh mục Chi tiết Product Backlog

### EPIC-01: Quản lý Dự án & Phân quyền Thành viên (Project & Member Management)
*Mục tiêu: Cung cấp nền tảng quản trị không gian làm việc cho các nhóm phát triển và cơ chế phân quyền RBAC cho 3 vai trò: Project Manager, Developer, Tester.*

| Story ID | Tên User Story | Vai trò | Tóm tắt nhu cầu & Giá trị | SP | Priority | Phụ trách chính |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| **US-01** | Đăng ký & Đăng nhập hệ thống | User | Đăng nhập bằng tài khoản bảo mật JWT để truy cập không gian làm việc. | 3 | **Must** | Đức Huy |
| **US-02** | Tạo mới & Quản lý Dự án | PM | Tạo dự án mới, cấu hình mã dự án (Key), mô tả và thời gian thực hiện. | 3 | **Must** | Quốc Hướng |
| **US-03** | Mời & Phân quyền Thành viên | PM | Mời thành viên tham gia dự án và gán vai trò: Project Manager, Developer, hoặc Tester. | 5 | **Must** | Quốc Hướng |
| **US-04** | Xem thông tin Hồ sơ & Chuyển đổi Dự án | All | Xem danh sách các dự án mình tham gia và chuyển đổi linh hoạt. | 2 | **Should** | Quốc Hướng |

---

### EPIC-02: Quản lý Yêu cầu Phần mềm & Phiên bản (Requirements Management & Versioning)
*Mục tiêu: Quản lý tập trung mọi loại yêu cầu phần mềm (FR, NFR, User Stories), theo dõi vòng đời trạng thái và lịch sử phiên bản.*

| Story ID | Tên User Story | Vai trò | Tóm tắt nhu cầu & Giá trị | SP | Priority | Phụ trách chính |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| **US-05** | Tạo mới Yêu cầu Phần mềm | PM/Dev | Khởi tạo yêu cầu với mã định danh, tiêu đề, mô tả, phân loại (FR/NFR/User Story) và mức ưu tiên. | 5 | **Must** | Quốc Hướng |
| **US-06** | Phân loại & Lọc Backlog Yêu cầu | All | Lọc yêu cầu theo loại (FR/NFR), trạng thái, độ ưu tiên hoặc tìm kiếm từ khóa. | 3 | **Must** | Quốc Hướng |
| **US-07** | Phê duyệt & Chuyển trạng thái Yêu cầu | PM | Phê duyệt yêu cầu từ `Draft` $\rightarrow$ `UnderReview` $\rightarrow$ `Approved` để bắt đầu phát triển. | 3 | **Must** | Quốc Hướng |
| **US-08** | Cập nhật & Tạo Phiên bản Mới (Versioning) | PM | Chỉnh sửa yêu cầu đã phê duyệt, hệ thống tự sinh phiên bản tiếp theo (`v1.1`, `v2.0`) và lưu snapshot lịch sử. | 8 | **Must** | Quốc Hướng |
| **US-09** | Xem Lịch sử Thay đổi (Change Log & Diff) | All | Xem danh sách các phiên bản cũ và chi tiết sự khác biệt (diff) giữa các phiên bản. | 5 | **Should** | Quốc Hướng |

---

### EPIC-03: Quản lý Kế hoạch & Ca Kiểm thử (Test Planning & Test Case Management)
*Mục tiêu: Hỗ trợ đội ngũ QA/Tester tổ chức kế hoạch kiểm thử theo chuẩn ISO 29119 / IEEE 829 và thiết kế ca kiểm thử chi tiết.*

| Story ID | Tên User Story | Vai trò | Tóm tắt nhu cầu & Giá trị | SP | Priority | Phụ trách chính |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| **US-10** | Tạo Kế hoạch Kiểm thử (Test Plan) | Tester | Tạo đợt kiểm thử với mục tiêu, phạm vi sprint và tiêu chí bắt đầu/kết thúc. | 3 | **Must** | Đức Huy |
| **US-11** | Thiết kế Ca Kiểm thử (Test Case Authoring) | Tester | Nhập ca kiểm thử với tiền điều kiện, các bước thực hiện, dữ liệu test và kết quả mong đợi. | 5 | **Must** | Đức Huy |
| **US-12** | Liên kết Ca Kiểm thử với Yêu cầu | Tester | Gán trực tiếp Test Case với một hoặc nhiều Requirement để phục vụ truy vết. | 5 | **Must** | Đức Huy |
| **US-13** | Quản lý & Lọc Thư viện Ca Kiểm thử | Tester | Xem danh sách test cases, nhóm theo Test Plan hoặc lọc theo độ ưu tiên/trạng thái. | 3 | **Should** | Đức Huy |

---

### EPIC-04: Thực thi Kiểm thử & Quản lý Vòng đời Lỗi (Execution & Defect Tracking)
*Mục tiêu: Cho phép Tester chạy kiểm thử thực tế, ghi nhận kết quả và mở báo cáo lỗi với vòng đời trạng thái chặt chẽ.*

| Story ID | Tên User Story | Vai trò | Tóm tắt nhu cầu & Giá trị | SP | Priority | Phụ trách chính |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| **US-14** | Thực thi Kiểm thử (Log Test Execution) | Tester | Ghi nhận kết quả chạy test case: `Passed`, `Failed`, `Blocked`, hoặc `Skipped` kèm kết quả thực tế. | 5 | **Must** | Đức Huy |
| **US-15** | Báo cáo Lỗi Tức thì từ Test Case Thất bại | Tester | Khi test case bị `Failed`, hệ thống hỗ trợ mở Defect với 1 cú nhấp chuột, tự động trích xuất thông tin liên quan. | 5 | **Must** | Đức Huy |
| **US-16** | Phân công & Cập nhật Trạng thái Lỗi | PM/Dev | PM phân công lỗi cho Developer; Developer chuyển trạng thái sang `In Progress` và `Resolved`. | 5 | **Must** | Đức Huy |
| **US-17** | Kiểm thử lại & Đóng Lỗi (Retest & Close) | Tester | Tester kiểm thử lại lỗi đã sửa; nếu đạt chuyển sang `Closed`, nếu chưa đạt chuyển sang `Reopened`. | 5 | **Must** | Đức Huy |
| **US-18** | Bảng Theo dõi Lỗi Trực quan (Defect Board) | All | Xem danh sách lỗi theo dạng bảng hoặc Kanban cột trạng thái, lọc theo mức độ nghiêm trọng (Severity). | 5 | **Should** | Đức Huy |

---

### EPIC-05: Ma trận Truy vết Hai chiều & Phân tích Tác động (Traceability & Impact Analysis)
*Mục tiêu: Điểm nhấn cốt lõi của Đề tài 119 - Trực quan hóa mối liên kết khép kín Requirement $\longleftrightarrow$ Test Case $\longleftrightarrow$ Bug và cảnh báo tác động.*

| Story ID | Tên User Story | Vai trò | Tóm tắt nhu cầu & Giá trị | SP | Priority | Phụ trách chính |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| **US-19** | Xem Ma trận Truy vết Hai chiều | All | Bảng ma trận tổng hợp trực quan: mỗi hàng hiển thị Requirement, các Test Cases liên kết và các Bugs phát sinh. | 8 | **Must** | Quốc Hướng & Đức Huy |
| **US-20** | Cảnh báo Yêu cầu Mồ côi (Orphan Requirements) | PM/QA | Hệ thống tự động phát hiện và làm nổi bật các yêu cầu chưa có bất kỳ Test Case nào kiểm tra. | 3 | **Must** | Quốc Hướng |
| **US-21** | Cảnh báo Tác động khi Cập nhật Phiên bản | Tester | Khi một yêu cầu nâng phiên bản, hệ thống cảnh báo và đánh dấu cờ "Cần kiểm thử lại" trên các test cases liên quan. | 5 | **Must** | Quốc Hướng |
| **US-22** | Truy vết Ngược từ Lỗi về Yêu cầu (Backward Trace) | Dev | Từ một lỗi cụ thể, dễ dàng truy vết ngược lại xem lỗi này thuộc ca kiểm thử nào và bắt nguồn từ yêu cầu gốc nào. | 3 | **Should** | Đức Huy |

---

### EPIC-06: Dashboard Chỉ số Chất lượng & Báo cáo Tiến độ (Dashboard & Reporting)
*Mục tiêu: Cung cấp bức tranh toàn cảnh về tiến độ, chất lượng và hỗ trợ tự động hóa xuất báo cáo 2 tuần/lần.*

| Story ID | Tên User Story | Vai trò | Tóm tắt nhu cầu & Giá trị | SP | Priority | Phụ trách chính |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: |
| **US-23** | Dashboard Tổng quan Tiến độ & Chất lượng | All | Thống kê số lượng yêu cầu, tỷ lệ bao phủ test case, tỷ lệ pass/fail, số lỗi còn tồn đọng. | 5 | **Must** | Quốc Hướng |
| **US-24** | Biểu đồ Phân bố Lỗi theo Mức độ Nghiêm trọng | PM/QA | Biểu đồ phân bổ lỗi (Blocker, Critical, Major, Minor) phục vụ đánh giá tiêu chí nghiệm thu. | 3 | **Should** | Quốc Hướng |
| **US-25** | Xuất Báo cáo Tiến độ Định kỳ | PM | Tạo và xuất nội dung báo cáo tiến độ chuẩn bị cho đợt nộp 2 tuần/lần theo mẫu của GVHD ThS. Võ Tuấn Kiệt. | 5 | **Must** | Quốc Hướng |

---

## 4. Tổng kết Nỗ lực & Lộ trình Triển khai

- **Tổng số User Stories**: **25 User Stories**.
- **Tổng số Story Points ước tính**: **114 Story Points**.
  - Must Have: **89 Story Points** (Ưu tiên số 1 hoàn thành trong các Sprint 3 đến 6).
  - Should Have: **25 Story Points** (Hoàn thiện trong Sprint 6 và 7).
- **Phân bổ theo vai trò phụ trách**:
  - Trần Hữu Quốc Hướng: 13 User Stories (~58 SP)
  - Nguyễn Lê Đức Huy: 11 User Stories (~48 SP)
  - Phối hợp chung: 1 User Story (~8 SP)
