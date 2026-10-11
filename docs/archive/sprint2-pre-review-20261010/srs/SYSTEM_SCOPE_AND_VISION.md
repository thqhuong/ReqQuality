# TẦM NHÌN, MỤC TIÊU & XÁC ĐỊNH PHẠM VI HỆ THỐNG (SYSTEM VISION, OBJECTIVES & SCOPE DEFINITION)

> **Cập nhật 22/09/2026:** Phạm vi chính thức theo `Noi Dung.md`; quyết định chức năng hiện hành ở [phụ lục SRS](IMPLEMENTATION_AMENDMENT.md). Nội dung dưới đây là bản phân tích ban đầu; thêm thành viên bằng tài khoản đã đăng ký, chưa gửi thư mời.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài (STT 119)**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm  
> **Tên hệ thống**: **ReqQuality** (Software Requirement & Quality Management System)  
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)  
> **Sprint phụ trách**: Sprint 1 (07/09/2026 - 20/09/2026)  
> **Mã tài liệu**: `DOC-SCOPE-01` | Phiên bản: `v1.0`

---

## 1. Bài toán Thực tế & Bối cảnh (Problem Statement & Context)

### 1.1. Bối cảnh thực tế tại các nhóm phần mềm quy mô nhỏ
Tại các dự án phần mềm quy mô vừa và nhỏ (đặc biệt là các dự án nhóm đại học, startup hoặc nhóm Agile 3-10 người):
- **Hiện vật bị phân mảnh (Artifact Fragmentation)**:
  - Yêu cầu khách hàng và phân tích chức năng lưu trong Google Docs hoặc Microsoft Word.
  - Backlog và công việc hàng ngày quản lý trên Trello, Notion hoặc Jira một cách rời rạc.
  - Kế hoạch kiểm thử và ca kiểm thử (Test Cases) lưu trong các bảng tính Google Sheets/Excel.
  - Báo cáo lỗi (Defects/Bugs) được trao đổi qua tin nhắn (Slack/Zalo/Discord) hoặc mở Issue trên GitHub không liên kết ngược lại với yêu cầu ban đầu.
- **Hệ quả nghiêm trọng**:
  1. **Thiếu khả năng truy vết (Lack of Traceability)**: Khi khách hàng yêu cầu thay đổi một tính năng, nhóm phát triển không biết chính xác có bao nhiêu Test Case bị lỗi thời, và những Defect nào đang tồn tại thuộc về tính năng đó.
  2. **Yêu cầu bị bỏ sót (Orphan Requirements)**: Rất nhiều tính năng được đặc tả nhưng hoàn toàn không có Test Case nào kiểm tra, dẫn tới việc phát hiện lỗi trễ ở môi trường Production.
  3. **Lãng phí nguồn lực kiểm thử**: Tester kiểm thử lại các kịch bản không còn phù hợp với phiên bản yêu cầu mới.

### 1.2. Phát biểu bài toán (Formal Problem Statement)
> *"Các nhóm phát triển phần mềm quy mô nhỏ đang thiếu một giải pháp thống nhất, trực quan và chi phí thấp để quản lý đồng bộ từ Yêu cầu phần mềm (Requirements) đến Kế hoạch & Ca kiểm thử (Test Cases) và Theo dõi Lỗi (Defects), dẫn đến việc mất kiểm soát thay đổi, giảm sút chất lượng sản phẩm và khó khăn trong việc đánh giá mức độ sẵn sàng phát hành của phần mềm."*

---

## 2. Tầm nhìn Sản phẩm (Product Vision)

Dự án **ReqQuality** hướng tới xây dựng một nền tảng Web quản trị hiện vật Kỹ thuật Phần mềm tập trung, đóng vai trò là "Single Source of Truth" cho toàn bộ chu trình đảm bảo chất lượng phần mềm từ yêu cầu đến lỗi:

$$\text{Tập trung hóa Yêu cầu} \longrightarrow \text{Chuẩn hóa Kiểm thử} \longrightarrow \text{Minh bạch hóa Lỗi} \longrightarrow \text{Khép kín Chuỗi Truy vết}$$

---

## 3. Mục tiêu Cốt lõi của Dự án (Core Objectives)

Tuân thủ nguyên tắc SMART (Specific, Measurable, Achievable, Relevant, Time-bound):

1. **Quản lý Tập trung Dự án & Phân quyền (RBAC)**:
   - Hỗ trợ tạo và quản lý dự án, mời thành viên tham gia với 3 vai trò độc lập: **Project Manager (PM)**, **Developer (Dev)**, và **Tester**.
2. **Quản trị Yêu cầu & Kiểm soát Phiên bản**:
   - Số hóa việc tạo, phân loại (FR, NFR, User Story), ước lượng Story Points, sắp xếp mức độ ưu tiên (MoSCoW).
   - Duy trì lịch sử phiên bản (`v1.0`, `v1.1`,...) và snapshot nội dung mỗi khi có sửa đổi được phê duyệt.
3. **Quản trị Kiểm thử Toàn diện (Test Management)**:
   - Cho phép thiết lập Test Plan, quản lý thư viện Test Case (tiền điều kiện, các bước thực hiện, kết quả mong đợi).
   - Thực thi kiểm thử (Test Execution) và ghi nhận trạng thái: Passed, Failed, Blocked, Skipped.
4. **Vòng đời Theo dõi Lỗi (Defect Tracking Lifecycle)**:
   - Cho phép ghi nhận Bug trực tiếp từ Test Execution bị thất bại, tự động gán liên kết truy vết.
   - Quản lý trạng thái lỗi qua máy trạng thái chuẩn (New $\rightarrow$ Assigned $\rightarrow$ Open $\rightarrow$ Resolved $\rightarrow$ Closed).
5. **Ma trận Truy vết Hai chiều (Bidirectional Traceability Matrix)**:
   - Cung cấp giao diện ma trận trực quan liên kết: $\text{Requirement} \longleftrightarrow \text{Test Case} \longleftrightarrow \text{Bug}$.
   - Tự động phát hiện và cảnh báo các "Yêu cầu mồ côi" (Requirement chưa có Test Case) và "Test Case lỗi thời" (Stale Test Case khi Requirement nâng phiên bản).
6. **Dashboard Tiến độ & Chỉ số Chất lượng**:
   - Trực quan hóa tỷ lệ hoàn thành yêu cầu, tỷ lệ Test Case thành công (Pass Rate), mật độ lỗi (Defect Density), và xuất báo cáo tiến độ định kỳ.

---

## 4. Phân định Phạm vi Dự án (Scope Definition)

Dựa trên đề cương chính thức đã phê duyệt ([`charter/De Cuong DA1 - Nhom05.docx`](file:///d:/Hoc/HK5/SE121%20-%20Đồ%20án%201/charter/De%20Cuong%20DA1%20-%20Nhom05.docx)), ranh giới phạm vi của Đồ án 1 được quy định rõ ràng:

### 4.1. Trong phạm vi Đồ án 1 (In-Scope)
- **Ứng dụng Web nội bộ**: Triển khai trên nền tảng Web với kiến trúc client-server (React + TypeScript frontend, NestJS REST API backend, PostgreSQL database).
- **Phân quyền 3 vai trò dự án**:
  - `Project Manager`: Quản trị dự án, quản trị thành viên, phê duyệt yêu cầu, xem dashboard toàn diện, xuất báo cáo.
  - `Developer`: Xem danh sách yêu cầu được giao, cập nhật tiến độ, tiếp nhận và xử lý lỗi được gán.
  - `Tester`: Lập kế hoạch kiểm thử, thiết kế ca kiểm thử, thực thi test case, ghi nhận bug, theo dõi và đóng bug sau khi retest.
- **Luồng nghiệp vụ lõi (Core Workflow)**:
  - Vận hành mượt mà chuỗi truy vết từ lúc tạo Requirement $\rightarrow$ Tạo Test Case tương ứng $\rightarrow$ Chạy Test Case $\rightarrow$ Tạo Bug khi fail $\rightarrow$ Fix Bug $\rightarrow$ Retest & Pass $\rightarrow$ Đóng Bug.
- **Môi trường triển khai demo**:
  - Frontend: Vercel.
  - Backend: Render.
  - Database: Supabase (PostgreSQL).
  - Phương án dự phòng: Chạy Docker Container / Localhost khi báo cáo nghiệm thu.

### 4.2. Ngoài phạm vi Đồ án 1 (Out-of-Scope / Dành cho Đồ án 2)
Để đảm bảo tính khả thi, chiều sâu học thuật về Domain Model và sự tập trung cao độ vào nghiệp vụ cốt lõi trong thời gian từ 07/09/2026 đến 26/12/2026, các hạng mục sau **nghiêm cấm đưa vào phạm vi Đồ án 1**:
- ❌ **Tích hợp sâu mã nguồn**: Không tích hợp GitHub/GitLab webhook, không theo dõi Commit hash hay Pull Request (sẽ làm trong Đồ án 2: Chuỗi truy vết $\text{Req} \rightarrow \text{Commit} \rightarrow \text{Test} \rightarrow \text{Bug}$).
- ❌ **Hệ thống CI/CD & Phân tích tĩnh**: Không tự động hóa pipeline GitHub Actions, SonarQube, Code Coverage hay Quality Gate.
- ❌ **Tính năng Trí tuệ Nhân tạo / RAG / LLM**: Tuân thủ tuyệt đối chỉ dẫn trong đề cương, không phát triển tính năng AI/LLM tự sinh test case hoặc phân tích tự động trong Đồ án 1.
- ❌ **Ứng dụng di động (Mobile App)**: Không phát triển ứng dụng React Native / Flutter.
- ❌ **Kiến trúc Microservices phức tạp**: Hệ thống Đồ án 1 áp dụng kiến trúc Modular Monolith với NestJS để tối ưu thời gian phát triển và tính ổn định khi demo.

---

## 5. Chân dung Người dùng & Đối tượng Thụ hưởng (Stakeholder Personas)

```mermaid
graph TD
    subgraph Stakeholders ["Đối Tượng Người Dùng Hệ Thống ReqQuality"]
        PM["1. Project Manager (Quốc Hướng)<br/>- Quản lý phạm vi & tiến độ<br/>- Kiểm soát yêu cầu & phiên bản<br/>- Theo dõi chỉ số chất lượng tổng thể"]
        DEV["2. Developer (Đức Huy / Quốc Hướng)<br/>- Xem đặc tả yêu cầu & tiêu chí AC<br/>- Sửa chữa mã nguồn theo lỗi báo cáo<br/>- Cập nhật trạng thái sửa lỗi"]
        TESTER["3. Tester / QA Engineer (Đức Huy)<br/>- Thiết kế ca kiểm thử bao phủ yêu cầu<br/>- Ghi nhận kết quả thực thi kiểm thử<br/>- Mở và quản lý vòng đời lỗi"]
    end
```

| Tiêu chí | Project Manager (PM) | Developer (Dev) | Tester (QA) |
| :--- | :--- | :--- | :--- |
| **Nhu cầu chính** | Nắm bắt tiến độ dự án, kiểm soát biến động yêu cầu, báo cáo chất lượng cho ban lãnh đạo. | Hiểu rõ tiêu chí nghiệm thu (Acceptance Criteria), biết chính xác lỗi nào cần sửa và thuộc tính năng nào. | Thiết kế kịch bản test nhanh chóng, biết rõ yêu cầu nào chưa có test case, quản lý tình trạng xử lý lỗi. |
| **Thách thức lớn nhất** | Mất dấu yêu cầu khi tài liệu thay đổi; không biết tỷ lệ bao phủ test của toàn bộ dự án. | Yêu cầu mô tả chung chung, tái hiện lỗi khó khăn vì thiếu thông tin bước thực hiện và môi trường. | Khó theo dõi lại lỗi cũ sau khi yêu cầu được cập nhật phiên bản mới. |
| **Kỳ vọng vào ReqQuality** | Dashboard trực quan, ma trận truy vết tức thời, xuất báo cáo PDF tiến độ định kỳ chuẩn xác. | Giao diện tinh gọn, thông tin lỗi rõ ràng (Steps to reproduce, Expected vs Actual result). | Quy trình tạo Test Case gắn chặt với Requirement, tạo Bug chỉ bằng 1 cú nhấp chuột từ Test Run thất bại. |
