# NGHIÊN CỨU KỸ NGHỆ YÊU CẦU & QUY CHUẨN ĐẶC TẢ YÊU CẦU PHẦN MỀM (REQUIREMENTS ENGINEERING SPECIFICATION)

> **Nguồn nghiên cứu/thiết kế ban đầu — phân loại ngày 14/10/2026:** Giữ lý thuyết và ví dụ để đối chiếu. Những đề xuất major/minor, TraceabilityLink, đánh suspect khi lưu nháp, snapshot khi duyệt và ngưỡng hiệu năng bên dưới đã được thay hoặc cần xác nhận riêng. Quy tắc hiện hành theo [phụ lục SRS](IMPLEMENTATION_AMENDMENT.md), [User Story v2](USER_STORIES_DETAILED.md) và [mô hình triển khai](../architecture/IMPLEMENTATION_MODEL.md): mỗi lần lưu tạo snapshot v1/v2…, baseline cũ giữ hiệu lực đến khi duyệt mới. Tài liệu nghiên cứu không xác nhận triển khai, kết quả đo hoặc nghiệm thu.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)  
> **Sprint theo lịch hiện hành**: Sprint 1 (14/09/2026 - 27/09/2026); bản đầu ghi 07/09–20/09 theo lịch cũ đã được hiệu chỉnh ngày 27/09.
> **Mã tài liệu**: `DOC-RE-01` | Phiên bản: `v1.0`

---

## 1. Tổng quan về Kỹ nghệ Yêu cầu (Requirements Engineering - RE)

### 1.1. Định nghĩa và Tầm quan trọng
Kỹ nghệ Yêu cầu (Requirements Engineering - RE) là một phân ngành có hệ thống trong Kỹ thuật Phần mềm, bao gồm các hoạt động phát hiện, mô hình hóa, tài liệu hóa, thẩm định và quản lý các yêu cầu của hệ thống phần mềm nhằm đảm bảo sản phẩm cuối cùng giải quyết đúng bài toán của các bên liên quan (Stakeholders) với chi phí và thời gian tối ưu.

Theo nghiên cứu kinh điển của Boehm (1981) và Standish Group Chaos Report:
- Chi phí sửa chữa một lỗi yêu cầu được phát hiện ở giai đoạn bảo trì cao hơn gấp **50 đến 200 lần** so với việc phát hiện và sửa đổi ngay tại giai đoạn phân tích yêu cầu.
- Hơn **40% nguyên nhân thất bại của các dự án phần mềm** bắt nguồn từ yêu cầu không rõ ràng, yêu cầu bị bỏ sót, yêu cầu biến động không kiểm soát (Scope Creep) và thiếu khả năng truy vết tác động khi yêu cầu thay đổi.

### 1.2. Chu trình Kỹ nghệ Yêu cầu chuẩn

```mermaid
graph LR
    subgraph RE_Lifecycle ["Chu Trình Kỹ Nghệ Yêu Cầu Chuẩn"]
        direction LR
        Elicitation["1. Khơi gợi Yêu cầu<br/>(Elicitation)"] --> Analysis["2. Phân tích & Mô hình hóa<br/>(Analysis & Modeling)"]
        Analysis --> Specification["3. Đặc tả Yêu cầu<br/>(Specification)"]
        Specification --> Validation["4. Thẩm định & Xác nhận<br/>(Validation & Verification)"]
        Validation --> Management["5. Quản lý Thay đổi & Truy vết<br/>(Management & Traceability)"]
        Management -.->|"Phản hồi thay đổi"| Analysis
    end
```

1. **Khơi gợi yêu cầu (Requirements Elicitation)**: Phỏng vấn, khảo sát, quan sát nghiệp vụ, phân tích tài liệu và nghiên cứu sản phẩm tương tự.
2. **Phân tích yêu cầu (Requirements Analysis)**: Phát hiện mâu thuẫn, độ mơ hồ, phân định ranh giới hệ thống, phân loại mức độ ưu tiên.
3. **Đặc tả yêu cầu (Requirements Specification)**: Văn bản hóa các yêu cầu dưới dạng tài liệu SRS (Software Requirements Specification), User Stories và Use Cases.
4. **Thẩm định yêu cầu (Requirements Validation & Verification)**: Đánh giá tính hoàn chỉnh, nhất quán, khả thi và khả năng kiểm thử được (Testability).
5. **Quản lý yêu cầu (Requirements Management)**: Kiểm soát phiên bản (Versioning), quản lý các đề xuất thay đổi (Change Request), phân tích tác động (Impact Analysis) và duy trì ma trận truy vết (Traceability Matrix).

---

## 2. So sánh Chuẩn Đặc tả: IEEE 830 và ISO/IEC/IEEE 29148

Trong dự án **ReqQuality**, nhóm nghiên cứu đối chiếu hai tiêu chuẩn quốc tế chủ đạo về đặc tả yêu cầu:

| Tiêu chí | Chuẩn IEEE 830-1998 (SRS) | Chuẩn ISO/IEC/IEEE 29148:2018 (Systems & Software RE) | Lựa chọn áp dụng cho ReqQuality |
| :--- | :--- | :--- | :--- |
| **Bản chất** | Tập trung chủ yếu vào tài liệu đặc tả yêu cầu phần mềm dạng văn bản cố định (SRS Document-centric). | Tập trung vào quy trình xuyên suốt vòng đời (Process & Lifecycle-centric) và các hiện vật thông tin (Information Items). | Áp dụng triết lý quản lý thông tin của **ISO/IEC/IEEE 29148** kết hợp cấu trúc phân loại của **IEEE 830**. |
| **Tính linh hoạt** | Phù hợp mô hình thác nước (Waterfall), cồng kềnh khi cập nhật từng phần tử yêu cầu. | Rất linh hoạt, hỗ trợ tốt cả mô hình Agile, DevOps và quản lý theo thực thể số hóa (Atomic Requirements). | **Cực kỳ phù hợp**: ReqQuality quản lý từng Requirement như một thực thể cơ sở dữ liệu có định danh riêng. |
| **Khả năng truy vết** | Đề cập nguyên tắc chung, thường quản lý bằng bảng phụ lục thủ công. | Chuẩn hóa cấu trúc truy vết hai chiều (Bidirectional Traceability) và phân tích tác động đa chiều. | Chuẩn 29148 định hướng trực tiếp việc thiết kế bảng `TraceabilityLink` trong cơ sở dữ liệu. |
| **Thuộc tính yêu cầu** | Tên, mô tả, độ ưu tiên. | ID, Type, Priority, Status, Version, Rationale, Verification Method, Owner, Impact. | Áp dụng đầy đủ bộ thuộc tính của chuẩn 29148 cho thực thể `Requirement`. |

---

## 3. Phân loại Yêu cầu Hệ thống

Hệ thống ReqQuality phân chia yêu cầu thành 3 nhóm nghiệp vụ chính:

### 3.1. Yêu cầu Chức năng (Functional Requirements - FR)
Xác định hành vi cụ thể, dịch vụ hoặc chức năng mà hệ thống phải thực thi để đáp ứng nhu cầu của người dùng.
- **Quy tắc định danh**: `FR-<ProjectKey>-<Number>` (Ví dụ: `FR-REQ-001`).
- **Nội dung chuẩn**:
  - Tên chức năng ngắn gọn.
  - Mô tả chi tiết hành vi đầu vào (Inputs), quy trình xử lý (Processing Rules) và kết quả trả về (Outputs).
  - Điều kiện tiên quyết (Preconditions) và hậu điều kiện (Postconditions).

### 3.2. Yêu cầu Phi chức năng (Non-Functional Requirements - NFR)
Xác định các ràng buộc chất lượng, tiêu chí vận hành, hiệu năng và bảo mật của hệ thống, căn cứ theo tiêu chuẩn ISO/IEC 25010:
- **Hiệu năng (Performance Efficiency)**: Thời gian đáp ứng API trung bình $< 200\text{ ms}$, chịu tải đồng thời tối thiểu 50 người dùng trên phiên bản demo.
- **Bảo mật (Security)**: Xác thực bằng JWT, phân quyền truy cập nghiêm ngặt theo vai trò (RBAC), mã hóa mật khẩu bằng bcrypt với muối tối thiểu cost factor 10.
- **Tính khả dụng (Usability)**: Giao diện trực quan, hỗ trợ responsive, hiển thị trạng thái tải dữ liệu rõ ràng, thời gian làm quen dưới 15 phút.
- **Độ tin cậy (Reliability)**: Đảm bảo tính toàn vẹn dữ liệu khi có sự cố mạng, lưu nhật ký lỗi hệ thống tập trung.

### 3.3. User Stories (Chuẩn Agile)
Dành cho việc quản lý Product Backlog và lập kế hoạch theo từng Sprint.
- **Cấu trúc chuẩn**:
  $$\text{As a } \langle\text{Role}\rangle,\; \text{I want to } \langle\text{Action}\rangle,\; \text{So that } \langle\text{Benefit/Value}\rangle$$
- **Tiêu chuẩn chất lượng INVEST**:
  - **I (Independent)**: Độc lập tối đa với các story khác để có thể triển khai linh hoạt.
  - **N (Negotiable)**: Có thể thương lượng và làm rõ chi tiết trong quá trình phát triển.
  - **V (Valuable)**: Đem lại giá trị nghiệp vụ hữu hình cho người dùng.
  - **E (Estimable)**: Đủ rõ ràng để nhóm ước lượng Story Points (sử dụng thang đo Fibonacci).
  - **S (Small)**: Quy mô vừa vặn, có thể hoàn thành trọn vẹn trong một Sprint (tối đa 8 story points).
  - **T (Testable)**: Luôn đi kèm Acceptance Criteria cụ thể để kiểm thử và nghiệm thu.

---

## 4. Quy chuẩn Tiêu chí Nghiệm thu (Acceptance Criteria - Gherkin Syntax)

Mỗi User Story và Yêu cầu trong ReqQuality bắt buộc phải có Tiêu chí nghiệm thu (Acceptance Criteria - AC) được viết theo cú pháp Gherkin chuẩn Behavior-Driven Development (BDD):

```gherkin
Scenario: [Tên kịch bản kiểm thử hành vi]
  Given [Tiền điều kiện: Trạng thái ban đầu của hệ thống và người dùng]
  When  [Hành động: Người dùng thực hiện thao tác kích hoạt]
  Then  [Hậu điều kiện mong đợi: Kết quả hệ thống xử lý và phản hồi giao diện]
  And   [Ràng buộc phụ: Cập nhật cơ sở dữ liệu hoặc thông báo liên quan]
```

*Ví dụ áp dụng cho Chức năng Tạo Phiên bản Yêu cầu mới:*
```gherkin
Scenario: Cập nhật yêu cầu đã được phê duyệt tạo ra phiên bản v1.1
  Given Người dùng là "Project Manager" đã đăng nhập vào dự án PRJ-01
    And Yêu cầu REQ-005 đang ở trạng thái "Approved" với phiên bản "v1.0"
  When Người dùng chỉnh sửa tiêu đề và mô tả của REQ-005 và nhấn "Save Changes"
  Then Hệ thống chuyển REQ-005 sang phiên bản "v1.1"
    And Trạng thái của REQ-005 được đổi thành "Draft"
    And Hệ thống ghi nhận một bản ghi ChangeHistory lưu lại diff thay đổi
    And Hệ thống đánh dấu cờ "Needs Review" trên tất cả Test Cases liên kết với REQ-005
```

---

## 5. Quản lý Phiên bản Yêu cầu (Requirement Versioning)

Yêu cầu phần mềm không phải là tĩnh mà liên tục tiến hóa. Hệ thống ReqQuality thiết kế mô hình phiên bản hóa như sau:

### 5.1. Vòng đời Trạng thái Yêu cầu (Requirement Status Lifecycle)

```mermaid
stateDiagram-v2
    [*] --> Draft : Tạo mới
    Draft --> UnderReview : Gửi duyệt
    UnderReview --> Draft : Yêu cầu sửa đổi
    UnderReview --> Approved : Duyệt yêu cầu
    Approved --> InDevelopment : Bắt đầu phát triển
    InDevelopment --> Verified : Test case passed
    Approved --> Modified : Thay đổi nội dung
    Modified --> UnderReview : Gửi duyệt lại phiên bản mới
    Approved --> Deprecated : Yêu cầu bị hủy bỏ
    Deprecated --> [*]
    Verified --> [*]
```

### 5.2. Nguyên tắc Đánh số Phiên bản
- **Major Version (v1.0 $\rightarrow$ v2.0)**: Khi có sự thay đổi lớn về phạm vi, thay đổi cốt lõi logic nghiệp vụ hoặc xóa bỏ/tái cấu trúc toàn bộ luồng chức năng.
- **Minor Version (v1.0 $\rightarrow$ v1.1)**: Khi điều chỉnh nhỏ, bổ sung tiêu chí nghiệm thu, làm rõ ràng câu chữ mà không phá vỡ logic gốc.
- **Lưu trữ Lịch sử (Immutable Snapshots)**: Mỗi lần phê duyệt phiên bản mới, hệ thống tự động chụp ảnh dữ liệu (snapshot) lưu vào bảng `RequirementVersion` gồm: `versionNumber`, `title`, `description`, `type`, `priority`, `modifiedBy`, `reasonForChange`.

---

## 6. Phương pháp Phân tích Tác động Thay đổi (Change Impact Analysis)

Khi một yêu cầu thay đổi, rủi ro lớn nhất là các ca kiểm thử (Test Cases) bị lỗi thời và các lỗi (Defects) liên quan không được theo dõi. ReqQuality áp dụng mô hình phân tích tác động dựa trên đồ thị truy vết (Traceability Graph):

```mermaid
graph TD
    subgraph ImpactAnalysis ["Cơ Chế Cảnh Báo Tác Động Khi Sửa Đổi Yêu Cầu"]
        REQ["Requirement REQ-002<br/>(Phiên bản v1.0 -> v1.1)"]
        TC1["Test Case TC-101<br/>(Liên kết trực tiếp)"]
        TC2["Test Case TC-102<br/>(Liên kết trực tiếp)"]
        TE1["Test Execution TE-501<br/>(Kết quả: Passed)"]
        BUG1["Defect BUG-012<br/>(Đã Fixed trước đó)"]
        
        REQ -->|"Cảnh báo tác động"| TC1
        REQ -->|"Cảnh báo tác động"| TC2
        TC1 -.->|"Đánh dấu cờ"| FLAG1["Cờ: Outdated / Retest Required"]
        TC2 -.->|"Đánh dấu cờ"| FLAG2["Cờ: Outdated / Retest Required"]
        TC1 --> TE1
        TC2 --> BUG1
        BUG1 -.->|"Cảnh báo"| FLAG3["Cờ: Risk of Regression"]
    end
```

### Thuật toán xác định tập tác động (Impact Set Calculation):
1. **Truy vết thuận (Forward Traceability)**: Tìm tất cả `TestCase` liên kết với `Requirement` bị sửa đổi.
2. **Cập nhật trạng thái kiểm thử**: Tự động chuyển trạng thái liên kết thành `STALE` (Cần cập nhật) hoặc gắn nhãn `RETEST_REQUIRED`.
3. **Cảnh báo Tester phụ trách**: Gửi thông báo trong hệ thống đến người phụ trách Test Case để điều chỉnh kịch bản kiểm thử kịp thời.
4. **Phát hiện Yêu cầu Mồ côi (Orphan Requirements)**: Quét toàn bộ hệ thống để phát hiện các Requirement có số lượng Test Case liên kết bằng $0$, nhằm đưa vào danh sách cảnh báo chất lượng trên Dashboard.
