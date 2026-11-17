# ĐÁNH GIÁ HỌC THUẬT & CHỈ DẪN CẢI TỔ DỰ ÁN REQQUALITY (SE121)

> **Tài liệu lịch sử — rà soát phân loại ngày 14/10/2026:** Đây là nhận xét AI về prototype trước đợt cải tổ 22/09. Các mô tả backend rỗng, dữ liệu mock, chưa có test và chỉ dẫn báo cáo Sprint 1 bên dưới giữ bối cảnh cũ. Khi tiếp tục, dùng [kế hoạch triển khai](docs/REQQUALITY_IMPLEMENTATION_PLAN.md), [mô hình hiện hành](docs/architecture/IMPLEMENTATION_MODEL.md) và [bằng chứng công bố 11/10](docs/publication/VERIFICATION.md). Sprint 1 chỉ ghi hoạt động tìm hiểu theo [kế hoạch sprint](docs/REQQUALITY_SPRINT_PLAN.md); trạng thái báo cáo ở [reports/README.md](reports/README.md).

> **Môn học**: Đồ án 1 (Mã môn: **SE121**) - Khoa Kỹ thuật Phần mềm, Trường ĐH Công nghệ Thông tin (UIT - VNUHCM)
> **Đề tài 119**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm
> **Nhóm thực hiện**: **Nhóm 05** (Trần Hữu Quốc Hướng - 24520644, Nguyễn Lê Đức Huy - 24520680)
> **GVHD**: ThS. Võ Tuấn Kiệt
> **Tư cách đánh giá**: AI hỗ trợ rà soát kỹ thuật; không đại diện GVHD hoặc hội đồng
> **Mục đích tài liệu**: Đóng gói toàn bộ các nhận xét khắt khe, phân tích lỗ hổng kiến trúc và chỉ dẫn kỹ thuật để AI Agent tiếp theo thực hiện tái cấu trúc dự án trước khi nghiệm thu báo cáo.

---

## I. TỔNG QUAN ĐÁNH GIÁ (OVERALL ACADEMIC VERDICT)

1. **Điểm sáng**:
   - Nhóm có ý thức chuẩn bị tài liệu kỹ thuật rất tốt: đã xây dựng SRS, Domain Model, ERD, định hướng kiểm thử SQA và kế hoạch phân chia sprint.
   - Giao diện prototype frontend ban đầu sạch sẽ, trực quan, thể hiện được các thành phần chính của một công cụ quản lý dự án.

2. **Nhận xét kỹ thuật từ AI**:
   - **Căn bệnh "Ảo ảnh tài liệu" (Documentation Illusion) & "Ảo ảnh giao diện" (Frontend Mirage)**: Tài liệu viết rất đồ sộ, giao diện bấm rất mượt nhưng **bản chất kỹ thuật bên dưới đang bị rỗng**.
   - Frontend hiện chạy 100% bằng mock data trong React `useState` cục bộ, tải lại trang là mất hết dữ liệu.
   - Backend NestJS mới chỉ có khung rỗng (`requirements`, `tests`, `auth`, `projects` đều là thư mục trống), chưa cài đặt `node_modules`, chưa build thử.
   - Database Prisma schema đã viết nhưng có **lỗ hổng chuẩn hóa nghiêm trọng trong mô hình truy vết (Traceability Model)**.
   - **Nghịch lý "Chất lượng"**: Đề tài làm về *Software Quality Assurance* và cam kết độ bao phủ kiểm thử $\ge 70\%$, nhưng toàn bộ repo hiện tại **chưa có bất kỳ dòng kiểm thử tự động nào (0% Unit Test, 0% Integration Test)**.

---

## II. CÁC LỖ HỔNG KIẾN TRÚC & NGHIỆP VỤ CỐT LÕI CẦN SỬA ĐỔI

### 1. Tái cấu trúc CSDL `TraceabilityLink` trong `schema.prisma`
* **Vị trí hiện tại**: `project/backend/prisma/schema.prisma` (Model `TraceabilityLink`).
* **Vấn đề**:
  - Nhóm đang gom cả 3 thực thể vào một bảng: `(requirementId, testCaseId, defectId)` với `defectId` nullable.
  - **Sai lệch bản chất**: Quan hệ giữa `Requirement` và `TestCase` là quan hệ kiểm chứng tĩnh (Verification/Coverage: nhiều-nhiều). Trong khi đó, `Defect` phát sinh từ **một lượt chạy thất bại (`TestExecution` có status = FAILED)**, chứ không sinh ra từ một `TestCase` tĩnh.
  - Nếu gom chung: Khi một Test Case chạy fail và sinh ra 3 bugs khác nhau, nhóm phải nhân bản 3 dòng có cùng `requirementId` và `testCaseId`? Điều này làm sai lệch toàn bộ công thức tính độ bao phủ (Coverage metrics) và trùng lặp dữ liệu.
* **Yêu cầu cải tổ**:
  - Tách bạch rõ:
    1. **Bảng liên kết yêu cầu - kiểm thử**: `RequirementTestCase` (hoặc `TraceabilityLink` chuẩn với `requirementId` và `testCaseId`, loại bỏ cột `defectId` trực tiếp ở đây).
    2. **Bảng liên kết lỗi với lượt thực thi**: `Defect` liên kết trực tiếp với `testExecutionId`. Từ `testExecutionId` truy ngược về `testCaseId`, và từ `testCaseId` truy ngược về `requirementId`.

---

### 2. Bổ sung Truy vết Phiên bản (`RequirementVersion Traceability`) & Cơ chế `Suspect Link`
* **Vấn đề**:
  - Nhóm thiết kế bảng `RequirementVersion` lưu lịch sử thay đổi (`v1.0`, `v1.1`...). Tuy nhiên, liên kết kiểm chứng hiện tại chỉ trỏ về `Requirement.id` (ID cha) mà không trỏ tới `RequirementVersion.id` (hoặc không lưu phiên bản yêu cầu được xác thực).
  - Hệ quả: Khi Requirement đổi từ `v1.0` sang `v2.0`, hệ thống không có căn cứ xác định Test Case `TC-01` hiện tại đang kiểm thử cho bản `v1.0` hay bản `v2.0`.
  - Cờ `needsReview = true` trên giao diện hiện tại chỉ là toggle boolean tĩnh, thiếu căn cứ dữ liệu lịch sử.
* **Yêu cầu cải tổ**:
  - Trong liên kết truy vết, phải lưu vết `requirementVersionId` (hoặc số phiên bản tại thời điểm liên kết).
  - Xây dựng logic **Suspect Link Engine**: Khi một Requirement được "Bump Version" (tạo bản ghi mới trong `RequirementVersion`), hệ thống tự động:
    1. Quét tất cả các Test Case liên kết với Requirement đó.
    2. Đánh dấu `needsReview = true` cho các Test Case tương ứng.
    3. Ghi nhận lý do nghi vấn (ví dụ: *"Requirement updated to v1.2: Cập nhật logic thanh toán"*).
    4. Cảnh báo suy giảm độ tin cậy kiểm thử trên Dashboard.

---

### 3. Định hình lại Mô hình Đo lường Chất lượng (Bỏ nhãn mác sáo rỗng ISO/IEC 25010)
* **Vấn đề**:
  - Tài liệu viện dẫn 8 đặc tính phức tạp của ISO/IEC 25010, nhưng code giao diện chỉ tính 2 phép chia đơn giản:
    $$\text{Coverage Rate} = \frac{\text{Covered Reqs}}{\text{Total Reqs}} \times 100\%, \quad \text{Pass Rate} = \frac{\text{Passed Tests}}{\text{Executed Tests}} \times 100\%$$
  - Đây chỉ là **Chỉ số Kiểm thử cơ bản (Test Execution Metrics)**, hoàn toàn không đại diện cho ISO/IEC 25010.
* **Yêu cầu cải tổ**:
  - Chuẩn hóa tên gọi thành: **"Chỉ số Kiểm thử & Tiến độ Chất lượng Phần mềm" (Quality & Test Progress Metrics)**.
  - Bổ sung các chỉ số đo lường thực tế, có giá trị quản lý:
    1. **Mật độ lỗi (Defect Density)**: Số lỗi trên mỗi Requirement / User Story.
    2. **Phân bố lỗi theo mức độ nghiêm trọng (Severity Distribution)**: Tỷ lệ lỗi Blocker / Critical / Major / Minor.
    3. **Thời gian giải quyết lỗi trung bình (MTTR - Mean Time to Resolve)**: Thời gian từ lúc Defect tạo ở trạng thái `NEW` đến khi chuyển sang `RESOLVED`.
    4. **Tỷ lệ yêu cầu mồ côi (Orphan Requirement Rate)**: Số yêu cầu chưa có bất kỳ Test Case nào kiểm chứng.

---

### 4. Chuẩn hóa Vòng đời Lỗi (Defect Lifecycle) & Luồng Phê duyệt RBAC
* **Vấn đề**:
  - Giao diện cho phép đổi vai trò người dùng tùy tiện qua dropdown. Thiếu quy tắc nghiệp vụ kiểm soát hành vi giữa các vai trò.
* **Yêu cầu cải tổ**:
  - Quy định rõ ràng trong logic backend và ràng buộc giao diện:
    - **Developer**: Xem Requirement, xem Defect được gán; khi sửa xong chỉ được phép chuyển trạng thái Defect sang `RESOLVED`. **Không được phép tự ý chuyển Defect sang `CLOSED`**.
    - **Tester**: Viết Test Case, chạy Test Execution; khi Test Execution thất bại (`FAILED`), hệ thống tự động điền sẵn form tạo Defect gắn liền với Test Case và Requirement đó; Tester thực hiện **Re-test**: nếu đạt mới chuyển Defect sang `CLOSED`, nếu vẫn lỗi thì chuyển sang `REOPENED`.
    - **Project Manager**: Quản lý thành viên dự án, duyệt baseline yêu cầu (`APPROVED`), theo dõi tổng thể ma trận truy vết.

---

## III. HIỆN THỰC HÓA CODEBASE (THOÁT KHỎI MOCK DATA)

### 1. Phía Backend (NestJS + Prisma + PostgreSQL)
1. **Thiết lập môi trường**:
   - Chạy cài đặt dependencies trong `project/backend` (`npm install`).
   - Cấu hình file `.env` kết nối CSDL PostgreSQL (hỗ trợ Supabase hoặc Docker local).
   - Chạy lệnh migration của Prisma để đồng bộ database schema:
     ```bash
     npx prisma db push
     # hoặc
     npx prisma migrate dev --name init_schema
     ```
2. **Triển khai các Module nghiệp vụ cốt lõi**:
   - `ProjectsModule`: CRUD dự án, quản trị thành viên và phân vai trò.
   - `RequirementsModule`: Quản lý yêu cầu (FR/NFR/User Story), versioning và lịch sử thay đổi.
   - `TestsModule`: Quản lý Test Plan, Test Case, ghi nhận kết quả Test Execution.
   - `DefectsModule`: Quản lý lỗi, trạng thái vòng đời lỗi và liên kết lượt test fail.
   - `TraceabilityModule`: API tổng hợp ma trận truy vết hai chiều (Forward & Backward) và kích hoạt phân tích tác động.
3. **Seed dữ liệu mẫu (Realistic Seed Script)**:
   - Tạo file `prisma/seed.ts` nạp một Case Study hoàn chỉnh: Hệ thống Thương mại điện tử (ít nhất 6 Requirements, 12 Test Cases, 4 Defects ở đủ các trạng thái và liên kết chéo).

---

### 2. Phía Frontend (React + TypeScript + Tailwind)
1. **Cấu trúc lại ứng dụng**:
   - Tách rời giao diện khỏi việc dồn toàn bộ state vào `App.tsx`.
   - Thiết lập Routing (`react-router-dom`) hoặc cấu trúc View module hóa rõ ràng.
   - Xây dựng tầng API Client (sử dụng `fetch` hoặc `axios`) với base URL cấu hình qua biến môi trường `VITE_API_BASE_URL`.
2. **Kết nối API thực tế**:
   - Thay thế dần các biến state mock bằng dữ liệu lấy từ API backend.
   - Thiết kế các trạng thái tương tác chuyên nghiệp: Loading skeletons, Error state có nút Retry, Empty states trực quan.

---

### 3. Tự kiểm thử chính dự án (Self-Testing / Dogfooding)
* Viết ít nhất **3-5 Unit Tests** cho Backend sử dụng Jest:
  - Test logic tính toán ma trận truy vết trong `TraceabilityService`.
  - Test logic tự động cắm cờ `needsReview` khi Requirement tăng phiên bản.
* Viết ít nhất **2-3 Tests** cho Frontend:
  - Kiểm tra hàm tính toán tỷ lệ bao phủ và phát hiện orphan requirements.

---

## IV. CHECKLIST CÔNG VIỆC CHO AGENT TIẾP THEO (ACTION PLAN)

| Thứ tự | Hạng mục | Chi tiết thực hiện | Ưu tiên |
| :---: | :--- | :--- | :---: |
| **Task 1** | **Refactor Schema CSDL** | Cập nhật `project/backend/prisma/schema.prisma`: Chuẩn hóa `TraceabilityLink` gắn với `RequirementVersion`, tách liên kết Defect từ `TestExecution`. | 🔴 P0 (Bắt buộc) |
| **Task 2** | **Kích hoạt Backend NestJS** | Cài dependencies, hoàn thiện các Controller & Service cho `requirements`, `tests`, `defects`, `traceability`. | 🔴 P0 (Bắt buộc) |
| **Task 3** | **Tạo Seed Data thực chiến** | Viết `prisma/seed.ts` chứa dữ liệu case study hoàn chỉnh để phục vụ demo và kiểm thử. | 🔴 P0 (Bắt buộc) |
| **Task 4** | **Kết nối API Frontend** | Tạo API services trên frontend, thay thế mock data cục bộ bằng dữ liệu từ backend NestJS. | 🟡 P1 (Quan trọng) |
| **Task 5** | **Logic Suspect Link & Retest** | Hiện thực hóa luồng: Đổi version yêu cầu $\rightarrow$ Test case bị cảnh báo $\rightarrow$ Thực thi test fail $\rightarrow$ Sinh lỗi $\rightarrow$ Re-test đóng lỗi. | 🟡 P1 (Quan trọng) |
| **Task 6** | **Bổ sung Unit Tests** | Viết các bài test tự động mẫu cho backend và frontend để đáp ứng tiêu chuẩn SQA của đồ án. | 🟢 P2 (Cần thiết) |

---

> **Lưu ý dành cho AI Agent tiếp quản**:
> Hãy bám sát tài liệu này để thực hiện từng bước. Sau khi hoàn thành việc tái cấu trúc mã nguồn và kiểm thử hệ thống, hãy bàn giao lại để tiến hành tổng hợp dữ liệu thực tế và soạn thảo Báo cáo Sprint 1 dưới định dạng `.docx` chuẩn mực theo phong cách Project Charter của UIT.
