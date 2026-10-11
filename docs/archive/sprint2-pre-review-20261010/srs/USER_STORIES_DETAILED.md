# ĐẶC TẢ CHI TIẾT USER STORIES & TIÊU CHÍ NGHIỆM THU (DETAILED USER STORIES & ACCEPTANCE CRITERIA)

> **Cập nhật 22/09/2026:** Áp dụng [phụ lục SRS hiện hành](IMPLEMENTATION_AMENDMENT.md) cho version/baseline, suspect, execution snapshot và retest. Nội dung soạn trước được giữ để truy vết; không suy ra đã triển khai từ acceptance criteria.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)  
> **Sprint phụ trách**: Sprint 2 (28/09/2026 - 11/10/2026) · Trạng thái báo cáo: chưa nghiệm thu  
> **Mã tài liệu**: `DOC-SRS-02` | Phiên bản: `v1.0`

---

## 1. Quy chuẩn Đặc tả User Story

Mỗi User Story trong hệ thống ReqQuality được biên soạn chi tiết theo cấu trúc:
1. **User Story ID & Title**: Định danh duy nhất theo cú pháp `US-<Number>`.
2. **Thuộc Epic**: Định danh Epic cha.
3. **Vai trò (Actor)**: `Project Manager`, `Developer`, `Tester`, hoặc `All`.
4. **Mô tả cốt lõi**: `Là một... tôi muốn... để...` (As a... I want to... So that...).
5. **Độ phức tạp (Story Points)**: Fibonacci ($1, 2, 3, 5, 8$).
6. **Mức độ ưu tiên (MoSCoW)**: `Must Have`, `Should Have`, `Could Have`.
7. **Quy tắc Nghiệp vụ (Business Rules)**: Các ràng buộc logic hệ thống phải tuân thủ.
8. **Tiêu chí Nghiệm thu (Acceptance Criteria - Gherkin Format)**: Kịch bản BDD cụ thể (`Given - When - Then`).

---

## 2. Danh mục Chi tiết Các User Stories

### EPIC-01: Quản lý Dự án & Phân quyền Thành viên (Project & Member Management)

#### US-01: Đăng nhập & Xác thực Danh tính (Authentication with JWT)
- **Actor**: All Users
- **Story Points**: 3 | **Priority**: Must Have
- **Phụ trách**: Nguyễn Lê Đức Huy
- **Mô tả**:
  - *Là một* người dùng hệ thống,
  - *Tôi muốn* đăng nhập bằng email và mật khẩu được mã hóa an toàn,
  - *Để* truy cập vào không gian làm việc và thực hiện các quyền hạn được phân bổ trong dự án.
- **Quy tắc nghiệp vụ**:
  - Mật khẩu phải có độ dài tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và chữ số.
  - Sau khi đăng nhập thành công, hệ thống cấp một cặp `accessToken` (thời hạn 1 giờ) và `refreshToken` (thời hạn 7 ngày).
  - Khóa tài khoản tạm thời 15 phút nếu nhập sai mật khẩu quá 5 lần liên tiếp.
- **Tiêu chí nghiệm thu (Acceptance Criteria)**:
  ```gherkin
  Scenario: Đăng nhập thành công với thông tin chính xác
    Given Người dùng đã có tài khoản kích hoạt trên hệ thống với email "huong@uit.edu.vn"
    When Người dùng nhập email "huong@uit.edu.vn" và mật khẩu chính xác
      And Nhấn nút "Sign In"
    Then Hệ thống trả về mã HTTP 200 kèm JWT access token
      And Điều hướng người dùng đến trang "Dashboard Dự Án"
      And Lưu trữ phiên đăng nhập an toàn trong HttpOnly Cookie hoặc Auth Header

  Scenario: Đăng nhập thất bại do sai mật khẩu
    Given Người dùng đã đăng ký tài khoản
    When Người dùng nhập sai mật khẩu và nhấn "Sign In"
    Then Hệ thống trả về mã HTTP 401 Unauthorized
      And Hiển thị thông báo lỗi "Email hoặc mật khẩu không chính xác"
      And Không cấp JWT token
  ```

---

#### US-02: Tạo mới & Quản lý Thông tin Dự án
- **Actor**: Project Manager (PM)
- **Story Points**: 3 | **Priority**: Must Have
- **Phụ trách**: Trần Hữu Quốc Hướng
- **Mô tả**:
  - *Là một* Project Manager,
  - *Tôi muốn* tạo một dự án mới kèm mã nhận diện (Project Key),
  - *Để* tổ chức các hiện vật yêu cầu, ca kiểm thử và báo cáo lỗi riêng biệt cho dự án đó.
- **Quy tắc nghiệp vụ**:
  - Mã dự án (Project Key) phải là chuỗi chữ in hoa từ 2 đến 6 ký tự (Ví dụ: `REQ`, `ECOMM`, `PAY`), là duy nhất trên toàn hệ thống.
  - Người tạo dự án mặc định được gán vai trò `Project Manager` (Owner) của dự án đó.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Tạo dự án mới thành công
    Given Người dùng đăng nhập thành công với quyền Project Manager
    When Người dùng điền tên dự án "Hệ Thống Bán Hàng Trực Tuyến", mã key "ECOMM", mô tả dự án
      And Nhấn nút "Tạo Dự Án"
    Then Hệ thống tạo thành công bản ghi Project trong CSDL
      And Tự động gán người dùng là Project Manager trong bảng ProjectMember
      And Chuyển hướng người dùng đến trang tổng quan của dự án ECOMM
  ```

---

#### US-03: Mời Thành viên & Phân quyền Vai trò (RBAC)
- **Actor**: Project Manager (PM)
- **Story Points**: 5 | **Priority**: Must Have
- **Phụ trách**: Trần Hữu Quốc Hướng
- **Mô tả**:
  - *Là một* Project Manager,
  - *Tôi muốn* mời thành viên tham gia dự án bằng email và chỉ định một trong 3 vai trò: `Project Manager`, `Developer`, `Tester`,
  - *Để* phân bổ công việc và kiểm soát quyền hạn thao tác trên các hiện vật của dự án.
- **Quy tắc nghiệp vụ**:
  - Một người dùng chỉ có đúng một vai trò duy nhất trong một dự án tại một thời điểm.
  - `Project Manager`: Toàn quyền trên mọi module (Dự án, Yêu cầu, Kiểm thử, Lỗi, Báo cáo).
  - `Developer`: Quyền xem và cập nhật trạng thái yêu cầu, phân công và giải quyết lỗi (Defects). Không có quyền xóa dự án hoặc phê duyệt phiên bản yêu cầu.
  - `Tester`: Toàn quyền trên module Kiểm thử (Tạo Test Plan, Test Case, Test Run) và module Lỗi (Mở lỗi, Kiểm thử lại, Đóng lỗi). Quyền xem yêu cầu để liên kết test.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Phân quyền thành công vai trò Tester cho thành viên
    Given Project Manager đang ở trang "Cài đặt Thành viên" của dự án ECOMM
    When PM nhập email "huy@uit.edu.vn", chọn vai trò "Tester" và nhấn "Mời Thành viên"
    Then Hệ thống thêm người dùng "huy@uit.edu.vn" vào danh sách thành viên với role "TESTER"
      And Thành viên "huy@uit.edu.vn" có quyền tạo và thực thi Test Case trong dự án ECOMM
  ```

---

### EPIC-02: Quản lý Yêu cầu Phần mềm & Phiên bản (Requirements Management & Versioning)

#### US-05: Tạo mới Yêu cầu Phần mềm (FR / NFR)
- **Actor**: Project Manager / Developer
- **Story Points**: 5 | **Priority**: Must Have
- **Phụ trách**: Trần Hữu Quốc Hướng
- **Mô tả**:
  - *Là một* thành viên dự án,
  - *Tôi muốn* tạo mới một yêu cầu phần mềm với đầy đủ thông tin phân loại (FR / NFR / User Story) và độ ưu tiên,
  - *Để* đưa vào Product Backlog phục vụ cho việc lập kế hoạch phát triển.
- **Quy tắc nghiệp vụ**:
  - Mã định danh yêu cầu được tự động sinh theo mẫu: `<ProjectKey>-REQ-<AutoIncrement>` (Ví dụ: `ECOMM-REQ-001`).
  - Phân loại (Type): `FUNCTIONAL` (FR), `NON_FUNCTIONAL` (NFR), hoặc `USER_STORY`.
  - Độ ưu tiên (Priority): `HIGH`, `MEDIUM`, `LOW`.
  - Phiên bản ban đầu luôn là `v1.0`.
  - Trạng thái khởi tạo luôn là `DRAFT`.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Tạo mới yêu cầu chức năng thành công
    Given Người dùng đã truy cập vào module Yêu Cầu của dự án ECOMM
    When Người dùng nhập tiêu đề "Đăng nhập bằng tài khoản Google", phân loại "FUNCTIONAL", độ ưu tiên "HIGH"
      And Nhập mô tả các bước xử lý và tiêu chí AC
      And Nhấn "Tạo Yêu Cầu"
    Then Hệ thống sinh mã yêu cầu "ECOMM-REQ-001"
      And Trạng thái hiển thị là "Draft", phiên bản là "v1.0"
      And Xuất hiện trong danh sách Product Backlog của dự án
  ```

---

#### US-08: Chỉnh sửa & Nâng cấp Phiên bản Yêu cầu (Requirement Versioning)
- **Actor**: Project Manager
- **Story Points**: 8 | **Priority**: Must Have
- **Phụ trách**: Trần Hữu Quốc Hướng
- **Mô tả**:
  - *Là một* Project Manager,
  - *Tôi muốn* chỉnh sửa một yêu cầu đã được phê duyệt và hệ thống tự động sinh phiên bản tiếp theo (`v1.1`, `v2.0`),
  - *Để* theo dõi lịch sử tiến hóa của yêu cầu và kiểm soát các tác động đến kiểm thử.
- **Quy tắc nghiệp vụ**:
  - Yêu cầu ở trạng thái `APPROVED` khi được chỉnh sửa sẽ tự động chuyển sang phiên bản mới:
    - Nếu chỉnh sửa nhỏ (Minor update): phiên bản tăng từ `v1.0` $\rightarrow$ `v1.1`.
    - Nếu thay đổi lớn (Major update): phiên bản tăng từ `v1.0` $\rightarrow$ `v2.0`.
  - Hệ thống sao lưu một bản chụp (snapshot) của phiên bản cũ vào bảng `RequirementVersion` bao gồm nội dung cũ, người sửa và lý do sửa đổi.
  - Tự động đánh dấu cờ `NEEDS_REVIEW` trên các `TestCase` đang liên kết với yêu cầu này.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Cập nhật yêu cầu đã Approved tạo phiên bản mới và gắn cờ cảnh báo
    Given Yêu cầu "ECOMM-REQ-001" đang có phiên bản "v1.0" và trạng thái "APPROVED"
      And Đã có Test Case "ECOMM-TC-001" liên kết với yêu cầu này
    When PM sửa đổi nội dung yêu cầu, chọn loại thay đổi "Minor", nhập lý do "Bổ sung xác thực 2 bước" và nhấn "Lưu Phiên Bản"
    Then Phiên bản của yêu cầu chuyển thành "v1.1"
      And Hệ thống lưu bản snapshot v1.0 vào lịch sử phiên bản
      And Trạng thái liên kết của "ECOMM-TC-001" chuyển sang "NEEDS_REVIEW"
      And Gửi cảnh báo trên Dashboard về việc có Test Case cần rà soát lại
  ```

---

### EPIC-03 & EPIC-04: Quản lý Kiểm thử & Vòng đời Lỗi (Test Management & Defect Tracking)

#### US-11: Thiết kế Ca Kiểm thử (Test Case Authoring)
- **Actor**: Tester
- **Story Points**: 5 | **Priority**: Must Have
- **Phụ trách**: Nguyễn Lê Đức Huy
- **Mô tả**:
  - *Là một* Tester,
  - *Tôi muốn* tạo một ca kiểm thử với đầy đủ tiền điều kiện, các bước thực hiện, dữ liệu test và kết quả mong đợi, đồng thời liên kết trực tiếp với yêu cầu chức năng,
  - *Để* chuẩn bị tài liệu kiểm thử và thiết lập mối liên kết truy vết.
- **Quy tắc nghiệp vụ**:
  - Mã định danh test case sinh tự động: `<ProjectKey>-TC-<AutoIncrement>` (Ví dụ: `ECOMM-TC-001`).
  - Bắt buộc phải chọn ít nhất một `Requirement ID` để liên kết nhằm chống tình trạng ca kiểm thử không rõ nguồn gốc.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Tạo Test Case có liên kết với Requirement thành công
    Given Tester truy cập vào trang tạo Test Case của dự án ECOMM
    When Tester nhập tiêu đề "Kiểm tra đăng nhập khi sai mật khẩu"
      And Chọn liên kết với yêu cầu "ECOMM-REQ-001"
      And Nhập Preconditions, các bước thực hiện và Expected Result
      And Nhấn "Lưu Ca Kiểm Thử"
    Then Hệ thống tạo mã "ECOMM-TC-001"
      And Thiết lập bản ghi liên kết Traceability giữa REQ-001 và TC-001
      And Tỷ lệ bao phủ kiểm thử của REQ-001 được cập nhật thành "Covered"
  ```

---

#### US-14 & US-15: Thực thi Kiểm thử & Báo cáo Lỗi Tức thì
- **Actor**: Tester
- **Story Points**: 8 | **Priority**: Must Have
- **Phụ trách**: Nguyễn Lê Đức Huy
- **Mô tả**:
  - *Là một* Tester,
  - *Tôi muốn* ghi nhận kết quả thực thi ca kiểm thử (Pass/Fail/Blocked) và nếu thất bại, có thể mở ngay một báo cáo Defect tự động kế thừa thông tin từ Test Case,
  - *Để* tiết kiệm thời gian báo cáo và bảo toàn tính toàn vẹn của chuỗi truy vết $\text{Req} \rightarrow \text{Test} \rightarrow \text{Bug}$.
- **Quy tắc nghiệp vụ**:
  - Khi Test Case được đánh dấu là `FAILED`, giao diện hiển thị nút hành động nhanh: "Tạo Lỗi Ngay (Log Defect)".
  - Hệ thống tự động điền sẵn: Tiêu đề lỗi, Các bước tái hiện (lấy từ Test Steps), Kết quả mong đợi, và tự động liên kết với `TestCase ID` và `Requirement ID` liên quan.
  - Defect mới được tạo mặc định có trạng thái `NEW`.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Ghi nhận kết quả Failed và tạo Defect liên kết tức thì
    Given Tester đang thực thi ca kiểm thử "ECOMM-TC-001" trong kế hoạch "Sprint 1 Test Plan"
    When Tester chọn trạng thái "FAILED", nhập kết quả thực tế "Hệ thống báo lỗi 500 thay vì hiển thị thông báo hợp lệ"
      And Nhấn nút "Tạo Defect"
    Then Hệ thống tạo mới Defect mã "ECOMM-BUG-001" ở trạng thái "NEW"
      And Defect tự động gắn liên kết truy vết với "ECOMM-TC-001" và "ECOMM-REQ-001"
      And Trạng thái của ca kiểm thử hiển thị cờ đỏ "Failed" trên bảng điều khiển
  ```

---

### EPIC-05: Ma trận Truy vết Hai chiều (Traceability Matrix & Impact Analysis)

#### US-19: Xem Ma trận Truy vết Hai chiều (Bidirectional Traceability Matrix)
- **Actor**: All Roles (PM, Dev, Tester)
- **Story Points**: 8 | **Priority**: Must Have
- **Phụ trách**: Trần Hữu Quốc Hướng & Nguyễn Lê Đức Huy
- **Mô tả**:
  - *Là một* thành viên dự án (PM/Dev/Tester),
  - *Tôi muốn* xem một bảng ma trận truy vết hai chiều tổng hợp,
  - *Để* theo dõi xuyên suốt từ Yêu cầu $\rightarrow$ Ca kiểm thử $\rightarrow$ Báo cáo lỗi và nhận diện nhanh các điểm yếu chất lượng trong hệ thống.
- **Quy tắc nghiệp vụ**:
  - Ma trận hiển thị dạng lưới: Mỗi hàng là một Yêu cầu (ID, Title, Version, Status).
  - Cột kế tiếp: Danh sách các Test Cases liên kết kèm trạng thái thực thi mới nhất (Pass/Fail/Not Run/Needs Review).
  - Cột tiếp theo: Danh sách các Bugs đang mở liên quan kèm mức độ nghiêm trọng (Severity).
  - Cột cuối: Đánh giá tình trạng bao phủ (Fully Covered, Uncovered / Orphan, At Risk).
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Hiển thị đầy đủ chuỗi truy vết trên Ma trận
    Given Dự án ECOMM có REQ-001 liên kết với TC-001 và TC-001 có Bug BUG-001 đang mở
    When Người dùng truy cập vào trang "Ma Trận Truy Vết"
    Then Hệ thống hiển thị hàng REQ-001 với các cột:
      | Yêu Cầu | Ca Kiểm Thử | Trạng Thái Test | Báo Cáo Lỗi | Đánh Giá Rủi Ro |
      | ECOMM-REQ-001 (v1.1) | ECOMM-TC-001 | FAILED | ECOMM-BUG-001 (Critical) | CÓ LỖI CHƯA ĐÓNG |
  ```

---

#### US-20: Cảnh báo Yêu cầu Mồ côi (Orphan Requirements Detection)
- **Actor**: Project Manager / Tester
- **Story Points**: 3 | **Priority**: Must Have
- **Phụ trách**: Trần Hữu Quốc Hướng
- **Mô tả**:
  - *Là một* Project Manager hoặc Tester,
  - *Tôi muốn* hệ thống tự động phát hiện và cảnh báo các yêu cầu chưa có bất kỳ Test Case nào kiểm tra (Orphan Requirements),
  - *Để* Tester kịp thời bổ sung kịch bản kiểm thử, tránh việc phát hành tính năng chưa được kiểm định.
- **Tiêu chí nghiệm thu**:
  ```gherkin
  Scenario: Phát hiện và cảnh báo yêu cầu chưa có kiểm thử
    Given Dự án có yêu cầu "ECOMM-REQ-003" chưa được gắn với bất kỳ Test Case nào
    When Người dùng xem trang Ma trận Truy vết hoặc Dashboard
    Then Yêu cầu ECOMM-REQ-003 được tô màu cam cảnh báo với huy hiệu "Orphan / Uncovered"
      And Thẻ thống kê Dashboard hiển thị số lượng yêu cầu chưa kiểm thử tăng lên 1
  ```
