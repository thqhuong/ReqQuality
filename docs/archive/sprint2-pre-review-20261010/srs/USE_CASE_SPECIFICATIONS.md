# ĐẶC TẢ USE CASE & BIỂU ĐỒ TRƯỜNG HỢP SỬ DỤNG (USE CASE SPECIFICATIONS & DIAGRAMS)

> **Cập nhật 22/09/2026:** Quy tắc triển khai được bổ sung/thay thế trong [phụ lục SRS](IMPLEMENTATION_AMENDMENT.md). Đặc biệt: nháp không đổi baseline; review không tạo PASS; đóng lỗi cần execution retest mới.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)  
> **Sprint phụ trách**: Sprint 2 (28/09/2026 - 11/10/2026) · Trạng thái báo cáo: chưa nghiệm thu  
> **Mã tài liệu**: `DOC-SRS-03` | Phiên bản: `v1.0`

---

## 1. Danh sách Tác nhân Hệ thống (System Actors)

| Tác nhân (Actor) | Bản chất | Vai trò & Trách nhiệm trong ReqQuality |
| :--- | :--- | :--- |
| **Project Manager (PM)** | Người dùng chính | Quản lý vòng đời dự án, mời thành viên, phân quyền vai trò (RBAC), kiểm soát Product Backlog, duyệt phiên bản yêu cầu, theo dõi ma trận truy vết và chỉ số chất lượng, xuất báo cáo định kỳ. |
| **Developer (Dev)** | Người dùng nghiệp vụ | Xem danh sách yêu cầu và tiêu chí nghiệm thu được giao, cập nhật tiến độ phát triển, tiếp nhận báo cáo lỗi từ Tester, cập nhật trạng thái sửa lỗi (`In Progress`, `Resolved`). |
| **Tester (QA)** | Người dùng nghiệp vụ | Lập kế hoạch kiểm thử (Test Plan), thiết kế ca kiểm thử (Test Cases) liên kết với yêu cầu, thực thi kiểm thử (Test Execution), mở báo cáo lỗi (Defects), kiểm thử lại (Retest) và đóng lỗi (`Closed`). |
| **System (Automated)** | Tác nhân tự động | Tự động tính toán ma trận truy vết, phát hiện yêu cầu mồ côi (Orphan requirements), đánh dấu cờ cảnh báo rà soát (`Needs Review`) khi yêu cầu nâng phiên bản, gửi thông báo. |

---

## 2. Biểu đồ Use Case Tổng Thể (Overall Use Case Diagram)

```mermaid
graph TD
    PM(["👑 Project Manager"])
    DEV(["💻 Developer"])
    TESTER(["🔍 Tester"])
    SYS(["⚙️ System Daemon"])

    subgraph Module_Project ["Quản lý Dự án & Thành viên"]
        UC01["UC-01: Quản lý Dự án & Phân quyền RBAC"]
        UC01_1["Đăng nhập & Đổi mật khẩu"]
    end

    subgraph Module_Requirement ["Quản lý Yêu cầu & Phiên bản"]
        UC02["UC-02: Quản lý Yêu cầu & Tạo Phiên bản mới"]
        UC03["UC-03: Phân tích Tác động khi thay đổi Yêu cầu"]
        UC02_1["Duyệt Yêu cầu (Approve)"]
    end

    subgraph Module_Testing ["Quản lý Kiểm thử & Chất lượng"]
        UC04["UC-04: Lập Kế hoạch & Thiết kế Ca kiểm thử"]
        UC05["UC-05: Thực thi Kiểm thử & Ghi nhận kết quả"]
    end

    subgraph Module_Defect ["Quản lý Lỗi (Defect Tracking)"]
        UC06["UC-06: Ghi nhận & Xử lý Vòng đời Lỗi"]
        UC06_1["Tạo Lỗi Tức thì từ Test Thất bại"]
    end

    subgraph Module_Traceability ["Ma trận Truy vết & Báo cáo"]
        UC07["UC-07: Truy vấn Ma trận Truy vết Hai chiều"]
        UC08["UC-08: Theo dõi Dashboard & Xuất Báo cáo"]
    end

    PM --> UC01
    PM --> UC01_1
    PM --> UC02
    PM --> UC02_1
    PM --> UC03
    PM --> UC07
    PM --> UC08

    DEV --> UC01_1
    DEV --> UC02
    DEV --> UC06
    DEV --> UC07

    TESTER --> UC01_1
    TESTER --> UC04
    TESTER --> UC05
    TESTER --> UC06
    TESTER --> UC06_1
    TESTER --> UC07

    SYS -.->|"Tự động đánh dấu cờ"| UC03
    SYS -.->|"Quét Yêu cầu Mồ côi"| UC07
```

---

## 3. Đặc tả Chi tiết Các Use Case Trọng Tâm

### UC-01: Quản lý Dự án và Phân quyền Thành viên (RBAC)
- **Actor chính**: Project Manager (PM)
- **Tiền điều kiện**: PM đã đăng nhập thành công vào hệ thống.
- **Kích hoạt (Trigger)**: PM chọn chức năng "Tạo Dự Án" hoặc "Cài đặt Thành viên".
- **Luồng sự kiện chính (Main Success Scenario)**:
  1. PM nhập thông tin dự án mới: Tên dự án, Mã Key (2-6 ký tự in hoa), Mô tả, Ngày bắt đầu và Ngày kết thúc dự kiến.
  2. Hệ thống kiểm tra tính duy nhất của Mã Key.
  3. Hệ thống khởi tạo dự án trong CSDL và tự động gán PM làm Trưởng dự án (Project Manager).
  4. PM truy cập trang "Quản lý Thành viên", nhập email của đồng nghiệp và chọn vai trò: `Developer` hoặc `Tester`.
  5. Hệ thống gửi lời mời/thêm người dùng vào dự án và cấp quyền hạn tương ứng trong bảng `ProjectMember`.
  6. Màn hình cập nhật danh sách thành viên và vai trò thành công.
- **Luồng rẽ nhánh (Extensions / Alternative Flows)**:
  - *2a. Mã Key đã tồn tại*: Hệ thống thông báo lỗi "Mã Key dự án đã được sử dụng", yêu cầu PM nhập mã khác.
  - *4a. Email không tồn tại trong hệ thống*: Hệ thống hiển thị cảnh báo "Không tìm thấy người dùng với email này".
- **Hậu điều kiện**: Dự án được tạo lập thành công; thành viên được phân quyền chính xác theo mô hình RBAC.

---

### UC-02: Quản lý Yêu cầu và Tạo Phiên bản Mới (Requirement Versioning)
- **Actor chính**: Project Manager, Developer (Tạo/Sửa nháp), PM (Duyệt/Nâng phiên bản).
- **Tiền điều kiện**: Người dùng có quyền truy cập vào dự án; dự án đang hoạt động.
- **Luồng sự kiện chính**:
  1. Người dùng chọn "Thêm Yêu Cầu Mới".
  2. Người dùng nhập: Tiêu đề, Phân loại (FR/NFR/User Story), Độ ưu tiên (High/Medium/Low), Mô tả chi tiết và Tiêu chí nghiệm thu (Acceptance Criteria).
  3. Hệ thống tạo mã yêu cầu tự động `<Key>-REQ-<Number>` với phiên bản ban đầu `v1.0` và trạng thái `DRAFT`.
  4. Khi yêu cầu đã hoàn thiện, PM xem xét và nhấn "Phê Duyệt (Approve)". Trạng thái yêu cầu chuyển thành `APPROVED`.
  5. Khi có yêu cầu thay đổi nghiệp vụ trên yêu cầu đã duyệt:
     - PM chọn "Chỉnh Sửa Yêu Cầu".
     - PM nhập nội dung mới, chọn mức độ thay đổi (`Minor` hoặc `Major`), và nhập lý do thay đổi.
     - Hệ thống sao lưu bản ghi hiện tại thành một Snapshot trong `RequirementVersion`.
     - Hệ thống tăng số hiệu phiên bản (`v1.0` $\rightarrow$ `v1.1` hoặc `v2.0`).
     - Hệ thống chuyển trạng thái yêu cầu sang `UNDER_REVIEW` để thẩm định lại.
- **Luồng rẽ nhánh**:
  - *Developer không có quyền duyệt*: Nút "Phê Duyệt" bị ẩn hoặc trả về lỗi 403 nếu cố tình gọi API trực tiếp.
- **Hậu điều kiện**: Yêu cầu được lưu với lịch sử phiên bản đầy đủ, không ghi đè dữ liệu cũ.

---

### UC-03: Phân tích Tác động khi thay đổi Yêu cầu (Impact Analysis)
- **Actor chính**: Tác nhân tự động (System) phối hợp với Project Manager và Tester.
- **Tiền điều kiện**: Yêu cầu đã nâng phiên bản mới trong UC-02.
- **Luồng sự kiện chính**:
  1. Ngay khi một yêu cầu được nâng phiên bản (ví dụ từ `v1.0` lên `v1.1`), hệ thống tự động kích hoạt tiến trình phân tích tác động.
  2. Hệ thống truy vấn toàn bộ các `TestCase` đang liên kết trực tiếp với yêu cầu này.
  3. Hệ thống cập nhật trạng thái liên kết thành `NEEDS_REVIEW` (Cần rà soát lại).
  4. Hệ thống quét các `Defect` đang mở thuộc về các Test Case đó và gắn nhãn cảnh báo rủi ro lỗi thời.
  5. Hệ thống gửi thông báo nội bộ đến Tester phụ trách Test Case kèm bản tóm tắt nội dung thay đổi giữa 2 phiên bản.
  6. Tester truy cập chi tiết Test Case, rà soát lại các bước kiểm thử theo tiêu chí mới của Requirement, cập nhật nội dung test case và nhấn "Xác nhận Rà soát Hoàn tất". Cờ `NEEDS_REVIEW` được gỡ bỏ.
- **Hậu điều kiện**: Toàn bộ chuỗi kiểm thử bị ảnh hưởng được kiểm soát chặt chẽ, không bị bỏ sót kịch bản kiểm thử lỗi thời.

---

### UC-04: Lập Kế hoạch & Thiết kế Ca Kiểm thử (Test Case Authoring)
- **Actor chính**: Tester
- **Tiền điều kiện**: Tester đã được gán vào dự án; đã có các Requirement được tạo trong Product Backlog.
- **Luồng sự kiện chính**:
  1. Tester chọn "Tạo Ca Kiểm Thử Mới".
  2. Tester nhập: Tiêu đề ca kiểm thử, Độ ưu tiên, Loại test (Chức năng, Giao diện, Biên, Bảo mật).
  3. Tester chọn liên kết với một hoặc nhiều `Requirement ID` từ danh sách yêu cầu của dự án.
  4. Tester điền Tiền điều kiện (Preconditions), Các bước kiểm thử tuần tự (Test Steps), Dữ liệu kiểm thử (Test Data) và Kết quả mong đợi (Expected Result).
  5. Hệ thống lưu ca kiểm thử với mã định danh `<Key>-TC-<Number>`, thiết lập bản ghi truy vết trong `TraceabilityLink`.
  6. Tỷ lệ bao phủ kiểm thử của Requirement liên quan được cập nhật trên Dashboard.
- **Hậu điều kiện**: Ca kiểm thử được lưu vào thư viện test của dự án và sẵn sàng cho việc thực thi.

---

### UC-05: Thực thi Kiểm thử & Ghi nhận Kết quả (Test Execution)
- **Actor chính**: Tester
- **Tiền điều kiện**: Ca kiểm thử đã được tạo trong hệ thống; Tester đang kiểm thử trên bản build của dự án.
- **Luồng sự kiện chính**:
  1. Tester chọn một ca kiểm thử cần chạy trong Test Plan.
  2. Tester thực hiện từng bước kiểm thử trên môi trường thực tế và đối chiếu kết quả quan sát được với Kết quả mong đợi.
  3. Tester chọn một trong các kết quả:
     - `PASSED`: Hệ thống hoạt động đúng hoàn toàn.
     - `FAILED`: Phát sinh sai lệch hoặc lỗi $\rightarrow$ Kích hoạt gợi ý tạo Defect (UC-06).
     - `BLOCKED`: Không thể tiếp tục do tính năng phụ thuộc bị lỗi.
     - `SKIPPED`: Tạm thời bỏ qua.
  4. Tester nhập kết quả thực tế (Actual Result) và ghi chú (nếu có).
  5. Hệ thống lưu bản ghi `TestExecution` với timestamp và định danh Tester thực hiện.
- **Hậu điều kiện**: Lịch sử chạy test được cập nhật; tỷ lệ Pass Rate của dự án được tính toán lại tự động.

---

### UC-06: Ghi nhận & Xử lý Vòng đời Lỗi (Defect Lifecycle Management)
- **Actor chính**: Tester, Developer, Project Manager.
- **Tiền điều kiện**: Test Case thực thi có kết quả `FAILED` (hoặc phát hiện lỗi ngẫu nhiên).
- **Luồng sự kiện chính**:
  1. Từ màn hình kết quả Test Case bị `FAILED`, Tester nhấn "Tạo Báo Cáo Lỗi".
  2. Hệ thống tự động sao chép Tiêu đề, Các bước thực hiện, và tự động liên kết với `TestCase ID` và `Requirement ID`.
  3. Tester chọn Mức độ Nghiêm trọng (Severity: `Blocker`, `Critical`, `Major`, `Minor`) và Độ ưu tiên (Priority).
  4. Tester nhấn "Mở Lỗi", hệ thống tạo bản ghi Defect mã `<Key>-BUG-<Number>` ở trạng thái `NEW`.
  5. Project Manager xem xét và phân công lỗi cho Developer phụ trách (Trạng thái chuyển sang `ASSIGNED`).
  6. Developer tiếp nhận, chuyển trạng thái sang `IN_PROGRESS` và tiến hành sửa mã nguồn.
  7. Sau khi sửa xong, Developer chuyển trạng thái sang `RESOLVED`, nhập mô tả giải pháp khắc phục và commit hash liên quan.
  8. Tester nhận thông báo, tiến hành chạy lại ca kiểm thử gốc (Retest):
     - *Nếu ca kiểm thử Passed*: Tester chuyển trạng thái Defect sang `CLOSED`.
     - *Nếu ca kiểm thử vẫn Failed*: Tester chuyển trạng thái Defect sang `REOPENED` để Developer khắc phục tiếp.
- **Hậu điều kiện**: Lỗi được theo dõi xuyên suốt từ khi sinh ra đến khi được kiểm chứng đóng hoàn toàn.

---

### UC-07: Truy vấn Ma trận Truy vết Hai chiều (Traceability Query)
- **Actor chính**: All Users (PM, Dev, Tester), System
- **Tiền điều kiện**: Dự án có dữ liệu Yêu cầu, Ca kiểm thử và Báo cáo lỗi.
- **Luồng sự kiện chính**:
  1. Người dùng chọn mục "Ma Trận Truy Vết (Traceability Matrix)" trên thanh điều hướng.
  2. Hệ thống thực hiện câu truy vấn liên kết đa tầng giữa các bảng `requirements`, `test_cases`, `test_executions`, và `defects`.
  3. Màn hình kết xuất bảng ma trận hai chiều:
     - Cột 1: Thông tin Requirement (Mã, Tên, Loại, Phiên bản, Trạng thái).
     - Cột 2: Danh sách Test Cases liên kết (Mã, Tên, Trạng thái thực thi mới nhất: Pass/Fail/Not Run).
     - Cột 3: Danh sách Defects liên kết (Mã, Tiêu đề, Mức độ nghiêm trọng, Trạng thái lỗi).
     - Cột 4: Đánh giá Chất lượng:
       - 🟢 *Fully Verified*: Yêu cầu có test case và 100% test case passed, không có defect mở.
       - 🟡 *In Progress*: Test case chưa chạy hoặc đang kiểm thử.
       - 🔴 *At Risk*: Có test case failed hoặc có defect nghiêm trọng chưa đóng.
       - 🟠 *Orphan (Mồ côi)*: Yêu cầu chưa có bất kỳ test case nào liên kết.
  4. Người dùng có thể lọc theo: Yêu cầu chưa có test case, Yêu cầu đang có lỗi, hoặc lọc theo phiên bản.
- **Hậu điều kiện**: Cung cấp bức tranh toàn cảnh minh bạch về mức độ sẵn sàng của từng yêu cầu phần mềm.

---

### UC-08: Theo dõi Dashboard Chỉ số Chất lượng & Xuất Báo cáo Tiến độ
- **Actor chính**: Project Manager, Toàn nhóm
- **Tiền điều kiện**: Người dùng đã đăng nhập vào dự án.
- **Luồng sự kiện chính**:
  1. Người dùng truy cập trang chủ "Dashboard".
  2. Hệ thống tổng hợp và hiển thị trực quan các thẻ chỉ số (KPI Cards):
     - Tổng số Yêu cầu & Tỷ lệ bao phủ kiểm thử (Requirement Coverage %).
     - Tỷ lệ thực thi kiểm thử (Execution Rate %) & Tỷ lệ thành công (Pass Rate %).
     - Tổng số lỗi theo trạng thái (Mở, Đang sửa, Đã đóng) và biểu đồ phân bổ Severity (Blocker/Critical/Major/Minor).
  3. Project Manager nhấn nút "Xuất Báo Cáo Tiến Độ (Bi-weekly Report)".
  4. Hệ thống tổng hợp dữ liệu 2 tuần gần nhất và kết xuất biểu mẫu báo cáo tiến độ chuẩn bị cho GVHD ThS. Võ Tuấn Kiệt.
- **Hậu điều kiện**: Nhóm nắm rõ hiện trạng dự án và chuẩn bị sẵn sàng dữ liệu báo cáo định kỳ.
