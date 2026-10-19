# ĐẢM BẢO CHẤT LƯỢNG PHẦN MỀM (SQA) & MÔ HÌNH CHẤT LƯỢNG ISO/IEC 25010

> **Cập nhật 22/09/2026:** Phần nghiên cứu dưới đây tham chiếu **ISO/IEC 25010:2011**, không phải điểm/chứng nhận ISO của ứng dụng. Dashboard hiện hành chỉ trình bày [chỉ số kiểm thử và tiến độ](IMPLEMENTATION_ACCEPTANCE.md), không tổng hợp điểm ISO tùy ý. Các mục tiêu trong tài liệu chưa tự chứng minh đã được đo hoặc nghiệm thu.

> **Phân loại ngày 14/10/2026:** Đây là nguồn nghiên cứu ban đầu. Các ngưỡng KPI/SLA và câu “nhóm thống nhất” bên dưới phản ánh đề xuất của bản cũ, chưa có xác nhận riêng của hai thành viên; dùng [quy trình kiểm thử v2](TEST_PROCESS_AND_DEFECT_LIFECYCLE.md) và [tiêu chí/bằng chứng triển khai](IMPLEMENTATION_ACCEPTANCE.md) để đối chiếu quy tắc hiện hành.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)
> **Người thực hiện**: **Nguyễn Lê Đức Huy** (MSSV: `24520680` - Đồng phát triển)
> **Sprint theo lịch hiện hành**: Sprint 1 (14/09/2026 - 27/09/2026); bản đầu ghi 07/09–20/09 theo lịch cũ đã được hiệu chỉnh ngày 27/09.
> **Mã tài liệu**: `DOC-SQA-01` | Phiên bản: `v1.0`

---

## 1. Khung lý thuyết Đảm bảo Chất lượng Phần mềm (Software Quality Assurance - SQA)

### 1.1. Định nghĩa SQA
Software Quality Assurance (SQA) là một tập hợp có kế hoạch và hệ thống của tất cả các hành động cần thiết để cung cấp đầy đủ sự tin cậy rằng một sản phẩm phần mềm hoặc quy trình phát triển sẽ tuân thủ các yêu cầu kỹ thuật đã thiết lập, các tiêu chuẩn ngành và mang lại sự hài lòng cho người dùng cuối.

Khác với Software Quality Control (SQC - tập trung vào việc kiểm tra lỗi trên sản phẩm cụ thể thông qua Testing), **SQA bao trùm toàn bộ vòng đời phát triển phần mềm (SDLC)**, từ việc chuẩn hóa quy trình tiếp nhận yêu cầu, quy chuẩn viết mã nguồn, thiết lập các cổng kiểm soát chất lượng (Quality Gates), cho đến việc thẩm định sản phẩm cuối kỳ.

```mermaid
graph TD
    subgraph SQA_Hierarchy ["Mối Quan Hệ Giữa SQA, SQC Và Testing"]
        SQA["Software Quality Assurance (SQA)<br/>- Định nghĩa quy trình, tiêu chuẩn chất lượng<br/>- Kiểm soát & cải tiến liên tục quy trình SDLC"]
        SQC["Software Quality Control (SQC)<br/>- Đo lường & đánh giá chất lượng hiện vật<br/>- Review tài liệu, kiểm tra tính hợp lệ"]
        TESTING["Testing (Kiểm thử phần mềm)<br/>- Thực thi mã nguồn với ca kiểm thử<br/>- Phát hiện và ghi nhận lỗi (Defects)"]

        SQA --> SQC
        SQC --> TESTING
    end
```

---

## 2. Mô hình Chất lượng Sản phẩm Phần mềm ISO/IEC 25010

Tiêu chuẩn quốc tế **ISO/IEC 25010:2011 (hệ thống tiêu chuẩn SQuaRE - Systems and software Quality Requirements and Evaluation)** định nghĩa mô hình chất lượng sản phẩm phần mềm bao gồm **8 đặc tính lớn (Characteristics)** và **31 đặc tính con (Sub-characteristics)**.

Nhóm thực hiện đã nghiên cứu và ánh xạ cụ thể từng đặc tính vào bài toán hệ thống **ReqQuality**:

```mermaid
mindmap
  root((ISO/IEC 25010))
    1. Functional Suitability
      Tính hoàn chỉnh (Completeness)
      Tính chính xác (Correctness)
      Tính phù hợp (Appropriateness)
    2. Performance Efficiency
      Thời gian phản hồi (Time behavior)
      Sử dụng tài nguyên (Resource utilization)
    3. Compatibility
      Đồng tồn tại (Co-existence)
      Khả năng tương tác (Interoperability)
    4. Usability
      Dễ học (Learnability)
      Dễ vận hành (Operability)
      Chống lỗi người dùng (User error protection)
      Giao diện trực quan (Aesthetics)
    5. Reliability
      Độ sẵn sàng (Availability)
      Khả năng chịu lỗi (Fault tolerance)
      Khả năng phục hồi (Recoverability)
    6. Security
      Bảo mật dữ liệu (Confidentiality)
      Toàn vẹn (Integrity)
      Xác thực danh tính (Authenticity)
      Trách nhiệm giải trình (Accountability)
    7. Maintainability
      Tính module (Modularity)
      Khả năng tái sử dụng (Reusability)
      Khả năng kiểm thử (Testability)
      Khả năng sửa đổi (Modifiability)
    8. Portability
      Khả năng thích ứng (Adaptability)
      Khả năng cài đặt (Installability)
```

### Chi tiết 8 Đặc tính & Tiêu chí cụ thể cho Hệ thống ReqQuality:

| STT | Đặc tính lớn | Đặc tính con áp dụng | Mục tiêu chất lượng trong ReqQuality | Phương pháp kiểm tra / Đo lường |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Functional Suitability** (Tính phù hợp chức năng) | - Functional Completeness<br/>- Functional Correctness | - Bao phủ 100% các chức năng cốt lõi đã cam kết trong đề cương (Yêu cầu, Kiểm thử, Defect, Truy vết, Phân quyền).<br/>- Tính toán ma trận truy vết chính xác tuyệt đối không sai lệch. | Kiểm thử chức năng (Black-box testing), kiểm thử tích hợp (Integration tests), nghiệm thu kịch bản người dùng (UAT). |
| **2** | **Performance Efficiency** (Hiệu năng vận hành) | - Time Behavior<br/>- Resource Utilization | - Thời gian phản hồi API REST $\le 200\text{ ms}$ đối với các truy vấn CRUD.<br/>- Thời gian render giao diện ma trận truy vết $\le 500\text{ ms}$ cho dự án có 100 yêu cầu. | Đo kiểm bằng Lighthouse, Chrome DevTools Network, kịch bản benchmark truy vấn PostgreSQL. |
| **3** | **Compatibility** (Khả năng tương thích) | - Interoperability<br/>- Co-existence | - RESTful API chuẩn OpenAPI/Swagger cho phép trao đổi dữ liệu định dạng JSON tiêu chuẩn.<br/>- Hoạt động ổn định trên các trình duyệt hiện đại (Chrome, Edge, Firefox, Safari). | Cross-browser manual testing, kiểm thử tương thích API. |
| **4** | **Usability** (Tính khả dụng) | - Learnability<br/>- User Error Protection<br/>- User Interface Aesthetics | - Người dùng mới làm quen hệ thống và tạo được dự án/yêu cầu/test case trong vòng $\le 15\text{ phút}$.<br/>- Có thông báo xác nhận khi thực hiện thao tác xóa dữ liệu (Soft delete / Warning modal). | Đánh giá khảo sát trải nghiệm người dùng, kiểm tra cơ chế validation form (Formik/Zod validation). |
| **5** | **Reliability** (Độ tin cậy) | - Availability<br/>- Fault Tolerance | - Hệ thống tự động bắt lỗi (Global Exception Filter) không để server sụp đổ (crash) khi gặp request không hợp lệ.<br/>- Dữ liệu giao dịch được bảo vệ bằng Transaction trong PostgreSQL. | Thử nghiệm truyền payload dị thường, kiểm tra rollback khi giao dịch cơ sở dữ liệu thất bại. |
| **6** | **Security** (An toàn bảo mật) | - Confidentiality<br/>- Integrity<br/>- Accountability | - Mật khẩu người dùng được băm an toàn bằng `bcrypt` (salt rounds $\ge 10$).<br/>- Phiên đăng nhập được mã hóa an toàn bằng JSON Web Token (JWT).<br/>- Phân quyền theo vai trò (RBAC) chặt chẽ giữa PM, Developer và Tester. | Kiểm thử thâm nhập mức cơ bản, cố tình gọi API vượt quyền với token của vai trò khác (403 Forbidden). |
| **7** | **Maintainability** (Khả năng bảo trì) | - Modularity<br/>- Reusability<br/>- Testability | - Kiến trúc Backend NestJS phân tầng module rõ ràng (Controller $\rightarrow$ Service $\rightarrow$ Repository/Prisma).<br/>- Độ bao phủ kiểm thử tự động (Unit Test Coverage) đạt tối thiểu $\ge 70\%$. | Đo lường bằng Jest Code Coverage report (`npm run test:cov`). |
| **8** | **Portability** (Tính khả chuyển) | - Installability<br/>- Adaptability | - Đóng gói hoàn chỉnh bằng Dockerfile và docker-compose.yml.<br/>- Có thể triển khai nhanh chóng lên môi trường Cloud (Vercel, Render) hoặc chạy cục bộ chỉ với một lệnh. | Kiểm tra khởi chạy từ máy tính mới hoặc container Docker biệt lập. |

---

## 3. Tiêu chí Chất lượng Đo lường (SQA Metrics & KPIs)

Để lượng hóa chất lượng của dự án ReqQuality trong suốt 8 Sprint, nhóm Đức Huy và Quốc Hướng thống nhất bộ chỉ số KPI chất lượng:

### 3.1. Chỉ số về Yêu cầu (Requirement Metrics)
- **Requirement Volatility Rate (RVR - Tỷ lệ biến động yêu cầu)**:
  $$\text{RVR} = \frac{\text{Tổng số yêu cầu được sửa đổi hoặc bổ sung sau Sprint 2}}{\text{Tổng số yêu cầu ban đầu}} \times 100\% \le 20\%$$
- **Requirement Coverage Rate (RCR - Tỷ lệ bao phủ kiểm thử của yêu cầu)**:
  $$\text{RCR} = \frac{\text{Số yêu cầu có ít nhất 1 Test Case liên kết}}{\text{Tổng số yêu cầu}} \times 100\% = 100\% \quad (\text{Mục tiêu nghiệm thu})$$

### 3.2. Chỉ số về Kiểm thử (Testing Metrics)
- **Test Execution Rate (TER - Tỷ lệ thực thi kiểm thử)**:
  $$\text{TER} = \frac{\text{Số ca kiểm thử đã thực thi}}{\text{Tổng số ca kiểm thử được thiết kế}} \times 100\% \ge 95\%$$
- **Test Pass Rate (TPR - Tỷ lệ kiểm thử thành công)**:
  $$\text{TPR} = \frac{\text{Số ca kiểm thử Passed}}{\text{Tổng số ca kiểm thử đã thực thi}} \times 100\% \ge 90\%$$
- **Unit Test Coverage (Độ bao phủ mã nguồn)**:
  $$\text{Coverage (Lines/Branches)} \ge 70\%$$

### 3.3. Chỉ số về Lỗi (Defect Metrics)
- **Defect Density (Mật độ lỗi trên quy mô chức năng)**:
  $$\text{Defect Density} = \frac{\text{Tổng số Defect phát hiện}}{\text{Tổng số User Story Points}} \le 0.5 \text{ bugs / point}$$
- **Defect Resolution Time (Thời gian xử lý lỗi trung bình)**:
  - Lỗi mức độ Blocker / Critical: Giải quyết trong vòng $\le 24\text{ giờ}$.
  - Lỗi mức độ Major: Giải quyết trong vòng $\le 72\text{ giờ}$.
- **Chỉ số nghiệm thu cuối kỳ (Acceptance Quality Gate)**:
  - **Zero Blocker Defects**: $0$ lỗi mức độ nghẽn hệ thống.
  - **Zero Critical Defects**: $0$ lỗi phá vỡ chức năng chính.
  - **Tối đa 2 lỗi Minor**: Không ảnh hưởng đến luồng demo chính.
