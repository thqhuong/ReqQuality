# ĐẶC TẢ CÁC NHIỆM VỤ SPRINT 2 DÀNH CHO AGENT KHÁC (GOALS 1, 2, 4)

> **Ghi chú khi chuẩn bị xuất bản ngày 11/10/2026:** Nội dung bàn giao bên dưới giữ bối cảnh và đề xuất cũ. Ngày, checklist, ví dụ schema/API và các tuyên bố nghiệm thu không xác nhận trạng thái học phần hiện hành. Chỉ dùng quy tắc hiện hành ở [phụ lục SRS](srs/IMPLEMENTATION_AMENDMENT.md), [hợp đồng API](architecture/IMPLEMENTED_API.md) và [kế hoạch sprint](REQQUALITY_SPRINT_PLAN.md) khi tiếp tục công việc. Các đường dẫn dưới đây được chuẩn hóa để đọc từ checkout riêng.

> **Cập nhật 22/09/2026:** Đây là bàn giao lịch sử. Khi tiếp tục, dùng [kế hoạch triển khai hiện hành](REQQUALITY_IMPLEMENTATION_PLAN.md) và đối chiếu mã/test; không lấy checklist cũ làm bằng chứng hoàn thành.
## DỰ ÁN REQQUALITY — SE121 (NHÓM 05)

> **Tài liệu bàn giao công việc**: Dành riêng cho AI Agent tiếp nhận nhiệm vụ phân tích SRS, mô hình hóa dữ liệu (Domain/ERD/Prisma) và thiết kế API Contracts/Wireframes Sprint 3.
> **Dự án**: ReqQuality (Đề tài 119 - SE121, ĐH Công nghệ Thông tin - UIT).
> **Nhân sự phụ trách môn học**:
> - **Trần Hữu Quốc Hướng** (`24520644`) — Trưởng nhóm (Phụ trách Yêu cầu & Frontend).
> - **Nguyễn Lê Đức Huy** (`24520680`) — Đồng phát triển (Phụ trách Dữ liệu, Backend & SQA).
> **Ngày lập**: 21/09/2026.

---

## 1. TỔNG QUAN PHÂN CHIA NHIỆM VỤ

Hệ thống đã phân tách 5 mục tiêu cốt lõi của Sprint 2:
- **Mục tiêu 3 & 5** (Hoàn thiện đặc tả 3 màn hình Figma và Sửa build TS6133 frontend / chuẩn bị refactor): **Đã được hoàn thành và nghiệm thu.**
- **Mục tiêu 1, 2, 4**: Được đặc tả chi tiết trong tài liệu này để **Agent tiếp theo triển khai vào codebase và các file tài liệu tương ứng**.

Agent tiếp nhận cần đọc kỹ hướng dẫn dưới đây và cập nhật chính xác vào các file mã nguồn / tài liệu được chỉ định.

---

## 2. NHIỆM VỤ GOAL 1: THỰC HIỆN TASK S2-01 — ĐỐI CHIẾU 3 FRAME FIGMA VỚI USER STORY & USE CASE

### 2.1. File mục tiêu cần cập nhật:
- [`docs/srs/USER_STORIES_DETAILED.md`](srs/USER_STORIES_DETAILED.md)
- [`docs/srs/USE_CASE_SPECIFICATIONS.md`](srs/USE_CASE_SPECIFICATIONS.md)

### 2.2. Nội dung cần cập nhật vào tài liệu:

Chèn bảng đối chiếu chi tiết giữa 3 màn hình Figma đã thẩm định với User Story / Use Case vào phần mở đầu hoặc phụ lục của SRS:

| Frame Figma | Tên Màn hình / Component | User Story / Use Case liên kết | Thực thể dữ liệu chính | Hành động người dùng (Actions) | Phân quyền vai trò (RBAC) | Endpoint API tương ứng |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **5:9** | **Danh sách Yêu cầu (Requirements List)** | `US-05`, `US-07`, `US-20`<br/>`UC-02`, `UC-07` | `Requirement`, `RequirementVersion`, `TraceabilityLink`, `TestCase` | - Xem danh sách kèm phân trang<br/>- Tìm kiếm theo mã (`REQ-xxx`) hoặc tiêu đề<br/>- Lọc đa tiêu chí: Type (FR/NFR/Story), Priority (High/Medium/Low), Status, Assignee, Coverage status<br/>- Click vào hàng để mở panel chi tiết bên phải<br/>- Nhấn nút "Tạo Yêu Cầu Mới" | - **PM, Dev, Tester**: Xem danh sách & tìm kiếm<br/>- **PM, Dev**: Tạo mới yêu cầu<br/>- **Tester**: Xem để chuẩn bị liên kết test | `GET /api/v1/projects/:projectId/requirements`<br/>`POST /api/v1/projects/:projectId/requirements` |
| **5:262** | **Panel Chi tiết Yêu cầu (Requirement Drawer)** | `US-06`, `US-08`, `US-09`, `US-19`<br/>`UC-02`, `UC-03` | `Requirement`, `RequirementVersion`, `TraceabilityLink`, `TestCase`, `Defect` | - Xem chi tiết: Description, Acceptance Criteria riêng biệt, Lịch sử phiên bản (Timeline)<br/>- Xem danh sách Test Cases & Defects liên kết<br/>- Chỉnh sửa nội dung & nâng version (`Minor`/`Major`)<br/>- Phê duyệt yêu cầu (`Approve`)<br/>- Chuyển trạng thái yêu cầu (`IN_DEVELOPMENT`, `VERIFIED`) | - **PM**: Toàn quyền phê duyệt (`Approve`), tạo phiên bản mới (`Major`/`Minor`)<br/>- **Dev**: Cập nhật tiến độ (`IN_DEVELOPMENT`), sửa nháp khi ở `DRAFT`<br/>- **Tester**: Xem nội dung và AC để thiết kế Test Case | `GET /api/v1/requirements/:id`<br/>`PATCH /api/v1/requirements/:id`<br/>`POST /api/v1/requirements/:id/versions`<br/>`POST /api/v1/requirements/:id/approve` |
| **5:450** | **Ma trận Truy vết (Traceability Matrix)** | `US-19`, `US-20`<br/>`UC-07` | `Requirement`, `TestCase`, `TestExecution`, `Defect`, `TraceabilityLink` | - Xem bảng truy vết 2 chiều: `Req → Test → Defect`<br/>- Lọc theo: "Chưa có test" (Orphan), "Cần rà soát" (Needs Review), "Có lỗi đang mở"<br/>- Cố định cột mã yêu cầu khi cuộn ngang<br/>- Click vào mã Req/Test/Defect để mở chi tiết mà vẫn giữ bộ lọc | - **PM, Dev, Tester**: Toàn quyền xem ma trận và sử dụng bộ lọc<br/>- **Tester**: Nhận diện test cần rà soát hoặc req chưa có test để bổ sung kịch bản | `GET /api/v1/projects/:projectId/traceability/matrix`<br/>`GET /api/v1/projects/:projectId/traceability/orphans` |

---

## 3. NHIỆM VỤ GOAL 2: THỰC HIỆN TASKS S2-02, S2-03, S2-04 — CHỐT ĐẶC TẢ MIỀN, ERD VÀ PRISMA SCHEMA

### 3.1. Các file mục tiêu cần cập nhật:
- [`docs/architecture/DOMAIN_MODEL.md`](architecture/DOMAIN_MODEL.md)
- [`docs/architecture/DATABASE_ERD.md`](architecture/DATABASE_ERD.md)
- [`docs/architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md`](architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md)
- [`project/backend/prisma/schema.prisma`](../project/backend/prisma/schema.prisma)

### 3.2. Nội dung chi tiết các quyết định cần thể hiện:

#### Quyết định 1: Tách riêng Acceptance Criteria (AC) và cơ chế Snapshot phiên bản
- **Vấn đề**: Hiện tại `Requirement` và `RequirementVersion` chỉ có cột `description`. Nhưng bản thiết kế Figma và chuẩn nghiệp vụ SE121 yêu cầu tách biệt giữa Mô tả nghiệp vụ tổng quan và Tiêu chí nghiệm thu (AC dạng Bullet hoặc Gherkin).
- **Yêu cầu cập nhật**:
  - Bổ sung trường `acceptanceCriteria String? @map("acceptance_criteria") @db.Text` vào cả `Requirement` và `RequirementVersion`.
  - Bổ sung trường `storyPoints Int? @default(0) @map("story_points")` vào `RequirementVersion` để lưu lại mức độ phức tạp của phiên bản đó.
  - Khi nâng cấp phiên bản (UC-02), bản snapshot trong `RequirementVersion` phải lưu trọn vẹn: `versionNumber`, `title`, `description`, `acceptanceCriteria`, `type`, `priority`, `storyPoints`, `changeReason`, `modifiedById`.

#### Quyết định 2: Quan hệ Nhiều - Nhiều (N-N) và Version Traceability
- **Vấn đề**: Một Requirement có thể được kiểm thử bởi nhiều Test Case, và một Test Case tổng hợp có thể kiểm thử nhiều Requirement. Khi Requirement nâng phiên bản từ `v1.0` lên `v1.1`, các lượt chạy kiểm thử cũ vẫn phải giữ nguyên chứng cứ lịch sử.
- **Yêu cầu cập nhật**:
  - Bảng trung gian `TraceabilityLink` thể hiện quan hệ N-N giữa `Requirement` và `TestCase`:
    - `requirementId` (FK)
    - `testCaseId` (FK)
    - `targetVersion String? @map("target_version")`: Lưu phiên bản Requirement mà Test Case này đang cam kết bao phủ (ví dụ `v1.0`).
    - `status LinkStatus`: Mặc định `VALID`. Khi Requirement đổi version từ `v1.0` lên `v1.1`, hệ thống quét các link có `targetVersion != currentVersion` và đổi sang `NEEDS_REVIEW`.
    - `defectId String?`: Tùy chọn, liên kết Defect phát sinh từ sự cố của liên kết này.
  - Bảng `TestExecution`: Bổ sung trường `testedRequirementVersion String? @map("tested_requirement_version")` để ghi nhận bằng chứng bất biến xác nhận lần test đó đã chạy trên phiên bản nào của yêu cầu.

#### Quyết định 3: Phân biệt bản chất Requirement Coverage vs Test Pass Rate
- **Requirement Coverage (%)**:
  $$\text{Requirement Coverage} = \frac{\text{Số yêu cầu có ít nhất 1 Test Case hợp lệ liên kết}}{\text{Tổng số yêu cầu hoạt động (trừ DEPRECATED)}} \times 100\%$$
- **Test Pass Rate (%)**:
  $$\text{Test Pass Rate} = \frac{\text{Số Test Case có kết quả chạy gần nhất là PASSED}}{\text{Tổng số Test Case đã thực thi (PASSED + FAILED + BLOCKED)}} \times 100\%$$
- **Quy tắc mẫu số 0**:
  - Khi Tổng yêu cầu = 0: Hiển thị `N/A` kèm nhãn *"Dự án chưa có yêu cầu hoạt động"*.
  - Khi Tổng test đã chạy = 0: Hiển thị `0% (0/0 đã chạy)` kèm nhãn *"Chưa có lượt chạy kiểm thử nào"*.
- **Quy tắc Not Run, Blocked, Skipped**:
  - `NOT RUN` (Chưa chạy): Không tính vào mẫu số của Pass Rate; được thống kê ở chỉ số `Execution Rate = Đã chạy / Tổng test`.
  - `BLOCKED`: Tính vào mẫu số test đã chạy và coi là chưa đạt (làm giảm Pass Rate).
  - `SKIPPED`: Bỏ qua, không tính vào mẫu số của đợt test.
- **Nhiều lần chạy (Multiple Runs)**: Kết quả test trên ma trận truy vết và danh sách yêu cầu luôn lấy theo **Lượt thực thi mới nhất (Latest Execution)** của Test Case đó.
- **Trực quan hóa hàng Requirement trong bảng**: Không dùng thanh 50% đơn lẻ. Thay bằng: `2 tests` (Số test liên kết) và `1/2 test đạt (50% pass)` kèm badge trạng thái.

#### Quyết định 4: Phân biệt "Rà soát kiểm thử (Impact Review)" vs "Chạy lại kiểm thử (Retest)"
- **Rà soát kiểm thử (Review Test)**: Kích hoạt khi Requirement nâng version mới. Cờ `needsReview = true` được gắn trên Test Case và `LinkStatus = 'NEEDS_REVIEW'`. Tester đọc diff của Requirement, cập nhật lại Test Steps / Expected Result của Test Case cho khớp với phiên bản mới, rồi nhấn "Xác nhận Rà soát (Clear Needs Review)". Thao tác này **gỡ bỏ cờ cảnh báo**, KHÔNG sinh ra kết quả chạy test.
- **Chạy lại kiểm thử (Retest)**: Xảy ra sau khi Developer khắc phục lỗi hoặc deploy build mới. Tester chạy các bước test và ghi nhận kết quả `PASSED` / `FAILED` vào `TestExecution`. Việc chạy pass không tự động gỡ cờ `NEEDS_REVIEW` nếu Tester chưa đối chiếu kịch bản với Requirement mới!

#### Quyết định 5: Phân quyền theo Project (Project-scoped RBAC)
- Quyền hạn PM / Developer / Tester nằm trong bảng `project_members(project_id, user_id, role)`.
- Backend RolesGuard bắt buộc kiểm tra `(projectId, userId)` trong Database / Request context, không dùng role tĩnh trên JWT payload.
- Ma trận phân quyền:
  - **PM**: Toàn quyền cài đặt dự án, mời thành viên, duyệt Requirement (`Approve`), nâng phiên bản.
  - **Developer**: Tạo/sửa nháp Requirement, chuyển trạng thái `IN_DEVELOPMENT`, tiếp nhận sửa lỗi (`IN_PROGRESS → RESOLVED`).
  - **Tester**: Tạo Test Plan, tạo Test Case, liên kết Requirement–Test Case, chạy Test Execution, mở Defect, xác nhận rà soát test (`Clear Needs Review`), Retest và đóng Defect (`CLOSED`).

### 3.3. Đoạn mã mẫu cần cập nhật vào `schema.prisma`:

```prisma
model Requirement {
  id                 String              @id @default(uuid())
  reqCode            String              @map("req_code")
  projectId          String              @map("project_id")
  title              String
  description        String              @db.Text
  acceptanceCriteria String?             @map("acceptance_criteria") @db.Text  // <-- BỔ SUNG
  type               RequirementType     @default(FUNCTIONAL)
  priority           RequirementPriority @default(MEDIUM)
  status             RequirementStatus   @default(DRAFT)
  currentVersion     String              @default("v1.0") @map("current_version")
  storyPoints        Int?                @default(0) @map("story_points")
  createdById        String              @map("created_by_id")
  assignedToId       String?             @map("assigned_to_id")
  createdAt          DateTime            @default(now()) @map("created_at")
  updatedAt          DateTime            @updatedAt @map("updated_at")

  // Relations...
}

model RequirementVersion {
  id                 String              @id @default(uuid())
  requirementId      String              @map("requirement_id")
  versionNumber      String              @map("version_number")
  title              String
  description        String              @db.Text
  acceptanceCriteria String?             @map("acceptance_criteria") @db.Text  // <-- BỔ SUNG
  type               RequirementType
  priority           RequirementPriority
  storyPoints        Int?                @default(0) @map("story_points")       // <-- BỔ SUNG
  changeReason       String?             @map("change_reason") @db.Text
  modifiedById       String              @map("modified_by_id")
  createdAt          DateTime            @default(now()) @map("created_at")

  // Relations...
}

model TraceabilityLink {
  id            String     @id @default(uuid())
  projectId     String     @map("project_id")
  requirementId String     @map("requirement_id")
  testCaseId    String     @map("test_case_id")
  defectId      String?    @map("defect_id")
  targetVersion String?    @map("target_version")                               // <-- BỔ SUNG
  linkType      LinkType   @default(COVERS) @map("link_type")
  status        LinkStatus @default(VALID)
  createdAt     DateTime   @default(now()) @map("created_at")
  updatedAt     DateTime   @updatedAt @map("updated_at")

  // Relations...
}

model TestExecution {
  id                       String          @id @default(uuid())
  testCaseId               String          @map("test_case_id")
  executedById             String          @map("executed_by_id")
  status                   ExecutionStatus
  actualResult             String?         @map("actual_result") @db.Text
  executionNotes           String?         @map("execution_notes") @db.Text
  testedRequirementVersion String?         @map("tested_requirement_version")   // <-- BỔ SUNG
  durationMs               Int?            @default(0) @map("duration_ms")
  executedAt               DateTime        @default(now()) @map("executed_at")

  // Relations...
}
```

---

## 4. NHIỆM VỤ GOAL 4: WIREFRAMES & API CONTRACTS NỀN TẢNG CHO SPRINT 3

### 4.1. File mục tiêu cần tạo mới:
- `docs/architecture/SPRINT3_API_CONTRACTS.md` — tên đầu ra dự kiến trong bàn giao cũ, chưa có file này trong repo.
- `docs/architecture/SPRINT3_WIREFRAMES.md` — tên đầu ra dự kiến trong bàn giao cũ, chưa có file này trong repo.

### 4.2. Nội dung cần đặc tả:

#### A. 5 Wireframes cơ bản:
1. **WF-01: Đăng nhập & Đăng ký (`/login`, `/register`)**:
   - Giao diện căn giữa, logo ReqQuality, input Email & Password, nút submit, thông báo lỗi inline.
2. **WF-02: Danh sách Dự án (`/projects`)**:
   - Card grid các dự án: Tên, Key, Role của user trong dự án, số thành viên, số requirement.
   - Nút "+ Tạo Dự Án Mới" mở Modal (Key, Name, Description, Dates).
3. **WF-03: Bộ chọn Dự án Toàn cục (Global Project Selector)**:
   - Nằm trên Topbar / Header để chuyển đổi qua lại giữa các dự án.
4. **WF-04: Quản lý Thành viên Dự án (`/projects/:id/members`)**:
   - Form mời/thêm thành viên theo email và chọn Role (`DEVELOPER`, `TESTER`, `PROJECT_MANAGER`).
   - Bảng danh sách thành viên: Tên, Email, Role (Dropdown đổi role), Ngày tham gia, Nút xóa.
5. **WF-05: Product Backlog Cơ bản (`/projects/:id/backlog`)**:
   - Danh sách các User Stories ban đầu: Mã, Tiêu đề, Story points, Độ ưu tiên, Trạng thái.
   - Chức năng tạo nhanh User Story phục vụ khởi tạo backlog.

#### B. API Contracts Sprint 3 (RESTful Specification):
Đặc tả chi tiết Request / Response JSON Schema, HTTP Status (200, 201, 400, 401, 403, 404, 409) cho 4 nhóm endpoints:
1. **Auth API**:
   - `POST /api/v1/auth/register`
   - `POST /api/v1/auth/login`
   - `GET /api/v1/auth/me`
2. **Projects API**:
   - `GET /api/v1/projects`
   - `POST /api/v1/projects`
   - `GET /api/v1/projects/:projectId`
   - `PATCH /api/v1/projects/:projectId`
3. **Members & RBAC API**:
   - `GET /api/v1/projects/:projectId/members`
   - `POST /api/v1/projects/:projectId/members`
   - `PATCH /api/v1/projects/:projectId/members/:memberId`
   - `DELETE /api/v1/projects/:projectId/members/:memberId`
4. **Basic Backlog API**:
   - `GET /api/v1/projects/:projectId/requirements?type=USER_STORY`
   - `POST /api/v1/projects/:projectId/requirements`

---

## 5. HƯỚNG DẪN KIỂM CHỨNG CHO AGENT TIẾP THEO

Sau khi cập nhật xong các file theo đặc tả trên:
1. Chạy lệnh kiểm tra schema:
   ```powershell
   Set-Location project/backend
   npx prisma validate
   ```
   Kỳ vọng: Kết quả `The spec is valid`.
2. Kiểm tra tính đồng bộ thuật ngữ enum giữa các file markdown tài liệu và `schema.prisma`.
3. Bàn giao kết quả vào `docs/REQQUALITY_SPRINT_PLAN.md`.
