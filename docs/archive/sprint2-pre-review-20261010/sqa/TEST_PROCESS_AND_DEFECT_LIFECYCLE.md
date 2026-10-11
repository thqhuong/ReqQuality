# QUY TRÌNH KIỂM THỬ & VÒNG ĐỜI QUẢN LÝ LỖI (TEST PROCESS & DEFECT LIFECYCLE)

> **Cập nhật 22/09/2026:** Quy trình thực thi hiện hành và bằng chứng kiểm tra ở [IMPLEMENTATION_ACCEPTANCE.md](IMPLEMENTATION_ACCEPTANCE.md); mô hình ở [IMPLEMENTATION_MODEL.md](../architecture/IMPLEMENTATION_MODEL.md). Retest dùng execution mới; Developer không tự đóng lỗi. Bản v1 dưới đây giữ làm lịch sử.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Nguyễn Lê Đức Huy** (MSSV: `24520680` - Đồng phát triển)  
> **Sprint phụ trách**: Sprint 1 (07/09/2026 - 20/09/2026)  
> **Mã tài liệu**: `DOC-SQA-02` | Phiên bản: `v1.0`

---

## 1. Quy trình Kiểm thử Phần mềm Chuẩn (Testing Process)

Quy trình kiểm thử trong hệ thống ReqQuality được chuẩn hóa theo tiêu chuẩn quốc tế **ISO/IEC/IEEE 29119 (Software Testing)** và kế thừa cấu trúc tài liệu của **IEEE 829**:

```mermaid
flowchart TD
    subgraph Test_Lifecycle ["Quy Trình Kiểm Thử Chuẩn Trong ReqQuality"]
        P1["1. Lập Kế hoạch Kiểm thử<br/>(Test Planning)"] --> P2["2. Thiết kế Ca Kiểm thử<br/>(Test Case Design & Authoring)"]
        P2 --> P3["3. Chuẩn bị Môi trường & Dữ liệu<br/>(Test Environment & Data Setup)"]
        P3 --> P4["4. Thực thi Kiểm thử<br/>(Test Execution)"]
        P4 --> P5{"Kết quả Thực thi?"}
        P5 -->|"Passed"| P6["Ghi nhận Thành công<br/>(Update Coverage Matrix)"]
        P5 -->|"Failed"| P7["Ghi nhận Thất bại & Mở Defect<br/>(Log Bug with Auto Traceability)"]
        P7 --> P8["Lập trình viên sửa lỗi & Deploy"]
        P8 --> P9["Kiểm thử lại (Retest / Regression)"]
        P9 --> P5
    end
```

---

## 2. Kế hoạch Kiểm thử (Test Plan Specification - IEEE 829 / ISO 29119-3)

Một bản `Test Plan` trong ReqQuality là một thực thể quản lý cấp chiến lược cho một đợt kiểm thử (Sprint Test Plan hoặc Release Test Plan) bao gồm các thành phần sau:
1. **Test Plan ID & Name**: Mã và tên kế hoạch (Ví dụ: `TP-SPRINT04-CORE`).
2. **Mục tiêu kiểm thử (Test Objectives)**: Xác định rõ tính năng và yêu cầu nào cần được kiểm thử trong phạm vi đợt này.
3. **Phạm vi kiểm thử (Scope)**:
   - *In-Scope*: Danh sách các Requirement IDs được kiểm thử.
   - *Out-of-Scope*: Các module chưa sẵn sàng hoặc nằm ngoài phạm vi sprint.
4. **Tiêu chí bắt đầu (Entry Criteria)**:
   - Các User Story / Requirement tương ứng đã chuyển sang trạng thái `Approved` hoặc `InDevelopment`.
   - Môi trường test đã được triển khai bản build mới nhất không có lỗi crash.
5. **Tiêu chí kết thúc (Exit Criteria)**:
   - 100% Test Cases trong Test Plan đã được thực thi (Execution Rate = 100%).
   - Tỷ lệ Pass Rate $\ge 90\%$.
   - Không còn lỗi mức độ `Blocker` hoặc `Critical` ở trạng thái mở.

---

## 3. Cấu trúc & Kỹ thuật Thiết kế Ca Kiểm thử (Test Case Design)

### 3.1. Cấu trúc Chuẩn của một Test Case
Mỗi ca kiểm thử (`TestCase`) trong ReqQuality bao gồm đầy đủ các trường dữ liệu tiêu chuẩn:

| Trường dữ liệu | Mô tả chi tiết | Ví dụ minh họa |
| :--- | :--- | :--- |
| **TestCase ID** | Định danh duy nhất theo cú pháp `TC-<ProjectKey>-<Number>`. | `TC-REQ-005` |
| **Title** | Tóm tắt mục tiêu kiểm thử ngắn gọn, rõ ràng. | Kiểm tra cập nhật yêu cầu khi đang ở trạng thái Approved |
| **Requirement Link** | Khóa ngoại trỏ đến `Requirement ID` mà test case này bao phủ. | `REQ-002` (Liên kết truy vết) |
| **Preconditions** | Điều kiện tiên quyết trước khi thực hiện các bước kiểm thử. | Tài khoản đăng nhập quyền PM, dự án có ít nhất 1 requirement Approved |
| **Test Steps** | Danh sách tuần tự các bước thực hiện thao tác. | Bước 1: Mở trang chi tiết REQ-002<br/>Bước 2: Sửa Title thành "Quản lý..."<br/>Bước 3: Nhấn nút "Lưu thay đổi" |
| **Test Data** | Dữ liệu cụ thể nhập vào form kiểm thử. | Title mới: "Quản lý phiên bản nâng cao", Version: v1.1 |
| **Expected Result** | Kết quả mong đợi của hệ thống sau khi hoàn thành các bước. | Hệ thống lưu thành công, hiển thị phiên bản v1.1, trạng thái chuyển về Draft |
| **Priority** | Mức độ ưu tiên kiểm thử: High, Medium, Low. | High |
| **Type** | Phân loại kiểm thử: Functional, Security, Boundary, Negative. | Functional |

### 3.2. Các Kỹ thuật Thiết kế Test Case áp dụng
1. **Phân vùng tương đương (Equivalence Partitioning)**: Chia miền dữ liệu đầu vào thành các lớp tương đương hợp lệ (Valid Partition) và không hợp lệ (Invalid Partition) để giảm thiểu số lượng ca kiểm thử cần thiết mà vẫn đảm bảo độ tin cậy.
2. **Phân tích giá trị biên (Boundary Value Analysis - BVA)**: Kiểm thử tại các giá trị cực trị của trường nhập liệu (Ví dụ: độ dài chuỗi Title từ 1 đến 255 ký tự; kiểm tra giá trị: 0 ký tự, 1 ký tự, 255 ký tự, 256 ký tự).
3. **Bảng quyết định (Decision Table Testing)**: Áp dụng cho các chức năng phân quyền phức tạp dựa trên tổ hợp điều kiện (Vai trò người dùng $\times$ Trạng thái yêu cầu $\times$ Hành động cho phép).
4. **Đoán lỗi (Error Guessing)**: Dựa trên kinh nghiệm để kiểm tra các trường hợp đặc biệt như ký tự đặc biệt XSS (`<script>`), SQL Injection, payload JSON sai cú pháp.

---

## 4. Thực thi Kiểm thử (Test Execution & Logging)

Mỗi lần thực thi một Test Case trong khuôn khổ một Test Plan, hệ thống ghi nhận một thực thể `TestExecution`:
- **Trạng thái thực thi (Execution Status)**:
  - `PASSED`: Hệ thống phản hồi hoàn toàn đúng như kết quả mong đợi.
  - `FAILED`: Hệ thống phản hồi sai lệch hoặc phát sinh lỗi ngoại lệ $\rightarrow$ **Kích hoạt tạo Defect**.
  - `BLOCKED`: Không thể thực hiện được bước kiểm thử do phụ thuộc vào một lỗi nghẽn trước đó.
  - `SKIPPED`: Ca kiểm thử tạm thời bị bỏ qua do tính năng chưa được kích hoạt.
- **Dữ liệu thực thi kèm theo**:
  - `ExecutedBy`: Người thực hiện (Tester).
  - `ExecutedAt`: Thời điểm thực thi.
  - `ActualResult`: Mô tả chi tiết kết quả thực tế quan sát được.
  - `ExecutionNotes`: Ghi chú hoặc đính kèm ảnh chụp màn hình bằng chứng lỗi.

---

## 5. Vòng đời Xử lý Lỗi (Defect / Bug Lifecycle State Machine)

ReqQuality chuẩn hóa vòng đời của một lỗi phần mềm theo máy trạng thái nghiêm ngặt nhằm tránh thất lạc lỗi và kiểm soát chặt chẽ quá trình sửa lỗi:

```mermaid
stateDiagram-v2
    [*] --> New : Tester phát hiện lỗi từ Test Execution
    New --> Assigned : PM phân công cho Developer
    Assigned --> InProgress : Developer bắt đầu sửa lỗi
    InProgress --> Resolved : Developer hoàn thành sửa lỗi & commit
    Resolved --> Retest : Tester nhận bản build mới và kiểm thử lại
    Retest --> Closed : Kiểm thử lại Thành công (Pass)
    Retest --> Reopened : Kiểm thử lại Thất bại (Still Fails)
    Reopened --> InProgress : Developer tiếp tục khắc phục
    New --> Rejected : PM/Lead từ chối (Không phải lỗi / Duplicate)
    New --> Deferred : Trì hoãn xử lý sang phiên bản sau
    Rejected --> [*]
    Deferred --> Assigned : Kích hoạt lại khi tới kỳ xử lý
    Closed --> [*]
```

### Chi tiết các Trạng thái trong Vòng đời Lỗi:
1. `NEW`: Lỗi mới được Tester khởi tạo, gắn liền với Test Case và Requirement tương ứng.
2. `ASSIGNED`: Lỗi đã được Project Manager xem xét và phân công cho một Developer cụ thể chịu trách nhiệm.
3. `IN_PROGRESS`: Developer đang điều tra nguyên nhân gốc rễ (Root Cause) và tiến hành sửa đổi mã nguồn.
4. `RESOLVED / FIXED`: Developer đã sửa xong, giải thích cách khắc phục và chuyển giao cho Tester kiểm tra lại.
5. `RETEST`: Tester thực thi lại chính xác ca kiểm thử đã phát hiện ra lỗi trên môi trường kiểm thử.
6. `CLOSED`: Lỗi đã được kiểm thử lại thành công và xác nhận không còn tồn tại trên hệ thống.
7. `REOPENED`: Lỗi vẫn tiếp tục tái diễn hoặc sửa lỗi này gây ra lỗi mới (Regression).
8. `REJECTED`: Báo cáo không phải là lỗi hợp lệ (do hiểu sai yêu cầu, hoặc lỗi trùng lặp - Duplicate).
9. `DEFERRED`: Lỗi được chấp nhận nhưng có mức độ ưu tiên thấp, được dời lịch xử lý sang bản phát hành sau.

---

## 6. Ma trận Phân loại Mức độ Nghiêm trọng & Ưu tiên (Severity vs Priority Matrix)

Hệ thống phân tách rạch ròi giữa **Mức độ Nghiêm trọng (Severity - Bản chất kỹ thuật của lỗi đối với hệ thống)** và **Mức độ Ưu tiên (Priority - Tầm quan trọng nghiệp vụ cần giải quyết sớm hay muộn)**:

### 6.1. Cấp độ Nghiêm trọng (Severity Levels)
- **`BLOCKER` (S1)**: Hệ thống bị sập hoàn toàn (Crash/Freeze), mất dữ liệu hoặc không thể tiếp tục thực hiện quy trình kiểm thử.
- **`CRITICAL` (S2)**: Chức năng cốt lõi bị hỏng nghiêm trọng, không có phương án khắc phục tạm thời (No workaround).
- **`MAJOR` (S3)**: Chức năng quan trọng không hoạt động đúng logic nghiệp vụ, nhưng vẫn có phương án khắc phục tạm thời.
- **`MINOR` (S4)**: Lỗi nhỏ về giao diện, lỗi định dạng văn bản hoặc thông báo hiển thị chưa chuẩn, không ảnh hưởng logic.
- **`TRIVIAL` (S5)**: Lỗi thẩm mỹ, căn lề, lỗi chính tả câu từ trên giao diện người dùng.

### 6.2. Cấp độ Ưu tiên (Priority Levels)
- **`HIGH` (P1)**: Phải khắc phục ngay lập tức (trong vòng $\le 24\text{ giờ}$), cản trở việc phát hành hoặc nghiệm thu.
- **`MEDIUM` (P2)**: Cần khắc phục trong sprint hiện tại trước khi đóng sprint.
- **`LOW` (P3)**: Có thể khắc phục ở các sprint tiếp theo nếu có thời gian dự phòng.

### 6.3. Bảng Ma trận Quyết định Xử lý:

| Severity \ Priority | HIGH (P1) | MEDIUM (P2) | LOW (P3) |
| :--- | :--- | :--- | :--- |
| **BLOCKER (S1)** | Khắc phục ngay lập tức (Hotfix), dừng mọi công việc khác. | Không áp dụng (Blocker luôn là High). | Không áp dụng. |
| **CRITICAL (S2)** | Giải quyết trong ngày. | Giải quyết trong chu kỳ sprint hiện tại. | Không áp dụng. |
| **MAJOR (S3)** | Xử lý ưu tiên cao nếu liên quan đến luồng demo chính. | Đưa vào danh sách công việc của sprint. | Dời sang sprint sau nếu khối lượng công việc quá tải. |
| **MINOR (S4)** | Xử lý nếu ảnh hưởng đến tính thẩm mỹ trong buổi demo. | Xử lý khi hoàn thành các tính năng chính. | Đưa vào backlog cải tiến. |
| **TRIVIAL (S5)** | Hiếm khi áp dụng (trừ khi sai tên thương hiệu/trường học). | Chỉnh sửa nhanh khi rảnh. | Tích lũy để sửa định kỳ. |
