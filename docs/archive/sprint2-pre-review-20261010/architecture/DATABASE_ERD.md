# THIẾT KẾ CƠ SỞ DỮ LIỆU & BIỂU ĐỒ THỰC THỂ - MỐI QUAN HỆ (DATABASE ERD & DATA DICTIONARY)

> **Cập nhật 22/09/2026:** ERD v1 dưới đây là lịch sử thiết kế, không phải schema hiện hành. Xem [mô hình triển khai](IMPLEMENTATION_MODEL.md) và `project/backend/prisma/schema.prisma`; `RequirementTestCase` không chứa defect ID, execution lưu tập phiên bản yêu cầu.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Nguyễn Lê Đức Huy** (MSSV: `24520680` - Đồng phát triển)  
> **Sprint phụ trách**: Sprint 2 (28/09/2026 - 11/10/2026) · Trạng thái báo cáo: chưa nghiệm thu  
> **Mã tài liệu**: `DOC-ARCH-02` | Phiên bản: `v1.0`

---

## 1. Biểu đồ Quan hệ Thực thể (Entity Relationship Diagram - ERD)

Hệ thống cơ sở dữ liệu được thiết kế trên hệ quản trị **PostgreSQL** (lưu trữ trên dịch vụ Supabase Cloud), quản lý thông qua **Prisma ORM**:

```mermaid
erDiagram
    USERS ||--o{ PROJECT_MEMBERS : "joins"
    PROJECTS ||--|{ PROJECT_MEMBERS : "has"
    PROJECTS ||--o{ REQUIREMENTS : "contains"
    PROJECTS ||--o{ TEST_PLANS : "organizes"
    PROJECTS ||--o{ TEST_CASES : "contains"
    PROJECTS ||--o{ DEFECTS : "tracks"
    PROJECTS ||--o{ TRACEABILITY_LINKS : "scopes"

    REQUIREMENTS ||--|{ REQUIREMENT_VERSIONS : "snapshots"
    REQUIREMENTS ||--o{ TRACEABILITY_LINKS : "originates"

    TEST_PLANS ||--o{ TEST_CASES : "schedules"
    TEST_CASES ||--o{ TEST_EXECUTIONS : "runs"
    TEST_CASES ||--o{ TRACEABILITY_LINKS : "verifies"

    TEST_EXECUTIONS ||--o| DEFECTS : "triggers_on_fail"
    DEFECTS ||--o{ TRACEABILITY_LINKS : "impacts"

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar avatar_url
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    PROJECTS {
        uuid id PK
        varchar key UK
        varchar name
        text description
        varchar status
        date start_date
        date target_date
        uuid owner_id FK
        timestamp created_at
        timestamp updated_at
    }

    PROJECT_MEMBERS {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        varchar role
        timestamp joined_at
    }

    REQUIREMENTS {
        uuid id PK
        varchar req_code
        uuid project_id FK
        varchar title
        text description
        varchar type
        varchar priority
        varchar status
        varchar current_version
        int story_points
        uuid created_by_id FK
        uuid assigned_to_id FK
        timestamp created_at
        timestamp updated_at
    }

    REQUIREMENT_VERSIONS {
        uuid id PK
        uuid requirement_id FK
        varchar version_number
        varchar title
        text description
        varchar type
        varchar priority
        text change_reason
        uuid modified_by_id FK
        timestamp created_at
    }

    TEST_PLANS {
        uuid id PK
        varchar plan_code
        uuid project_id FK
        varchar title
        text description
        varchar status
        date start_date
        date end_date
        uuid lead_tester_id FK
        timestamp created_at
        timestamp updated_at
    }

    TEST_CASES {
        uuid id PK
        varchar test_code
        uuid project_id FK
        uuid test_plan_id FK
        varchar title
        text preconditions
        jsonb test_steps
        text expected_result
        varchar priority
        varchar status
        boolean needs_review
        uuid author_id FK
        timestamp created_at
        timestamp updated_at
    }

    TEST_EXECUTIONS {
        uuid id PK
        uuid test_case_id FK
        uuid executed_by_id FK
        varchar status
        text actual_result
        text execution_notes
        int duration_ms
        timestamp executed_at
    }

    DEFECTS {
        uuid id PK
        varchar defect_code
        uuid project_id FK
        uuid test_execution_id FK
        varchar title
        text description
        text steps_to_reproduce
        varchar severity
        varchar priority
        varchar status
        uuid reporter_id FK
        uuid assignee_id FK
        text resolution_notes
        timestamp created_at
        timestamp updated_at
        timestamp closed_at
    }

    TRACEABILITY_LINKS {
        uuid id PK
        uuid project_id FK
        uuid requirement_id FK
        uuid test_case_id FK
        uuid defect_id FK
        varchar link_type
        varchar status
        timestamp created_at
        timestamp updated_at
    }
```

---

## 2. Từ điển Dữ liệu Chi tiết (PostgreSQL Data Dictionary)

### 2.1. Bảng `users` (Quản lý Tài khoản Người dùng)
Lưu thông tin đăng nhập và danh tính của người dùng trong hệ thống.

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh người dùng duy nhất |
| `email` | `VARCHAR(255)` | `NOT NULL, UNIQUE` | - | Địa chỉ email đăng nhập |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | - | Chuỗi mật khẩu băm bằng bcrypt |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | - | Họ và tên đầy đủ |
| `avatar_url` | `VARCHAR(500)` | `NULL` | - | Đường dẫn ảnh đại diện |
| `is_active` | `BOOLEAN` | `NOT NULL` | `true` | Cờ trạng thái tài khoản |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm tạo tài khoản |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật gần nhất |

- **Chỉ mục (Indexes)**: `CREATE UNIQUE INDEX idx_users_email ON users(email);`

---

### 2.2. Bảng `projects` (Quản lý Không gian Dự án)
Lưu thông tin các dự án phần mềm do các nhóm khởi tạo.

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh dự án |
| `key` | `VARCHAR(10)` | `NOT NULL, UNIQUE` | - | Mã định danh dự án (Ví dụ: `REQ`, `ECOMM`) |
| `name` | `VARCHAR(255)` | `NOT NULL` | - | Tên dự án phần mềm |
| `description` | `TEXT` | `NULL` | - | Mô tả tổng quan mục tiêu dự án |
| `status` | `VARCHAR(20)` | `NOT NULL` | `'ACTIVE'` | Trạng thái (`PLANNING`, `ACTIVE`, `COMPLETED`, `ARCHIVED`) |
| `start_date` | `DATE` | `NULL` | - | Ngày bắt đầu dự án |
| `target_date` | `DATE` | `NULL` | - | Ngày dự kiến hoàn thành |
| `owner_id` | `UUID` | `NOT NULL, FK` | - | Trỏ đến `users(id)` của người tạo (PM) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm khởi tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật |

- **Chỉ mục (Indexes)**: `CREATE UNIQUE INDEX idx_projects_key ON projects(key);`

---

### 2.3. Bảng `project_members` (Phân quyền Thành viên theo Dự án - RBAC)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh bản ghi thành viên |
| `project_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `projects(id)` ON DELETE CASCADE |
| `user_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `users(id)` ON DELETE CASCADE |
| `role` | `VARCHAR(30)` | `NOT NULL` | - | Vai trò: `PROJECT_MANAGER`, `DEVELOPER`, `TESTER` |
| `joined_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm gia nhập dự án |

- **Ràng buộc duy nhất**: `UNIQUE (project_id, user_id)` (Mỗi user chỉ có 1 vai trò trong 1 dự án).

---

### 2.4. Bảng `requirements` (Quản lý Yêu cầu Phần mềm)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh yêu cầu |
| `req_code` | `VARCHAR(30)` | `NOT NULL` | - | Mã hiển thị, ví dụ: `REQ-001` (Duy nhất trong project) |
| `project_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `projects(id)` ON DELETE CASCADE |
| `title` | `VARCHAR(255)` | `NOT NULL` | - | Tiêu đề tóm tắt yêu cầu |
| `description` | `TEXT` | `NOT NULL` | - | Chi tiết đặc tả & Acceptance Criteria |
| `type` | `VARCHAR(30)` | `NOT NULL` | `'FUNCTIONAL'` | `FUNCTIONAL`, `NON_FUNCTIONAL`, `USER_STORY` |
| `priority` | `VARCHAR(20)` | `NOT NULL` | `'MEDIUM'` | `HIGH`, `MEDIUM`, `LOW` |
| `status` | `VARCHAR(30)` | `NOT NULL` | `'DRAFT'` | `DRAFT`, `UNDER_REVIEW`, `APPROVED`, `IN_DEVELOPMENT`, `VERIFIED`, `DEPRECATED` |
| `current_version` | `VARCHAR(10)` | `NOT NULL` | `'v1.0'` | Phiên bản hiện hành |
| `story_points` | `INTEGER` | `NULL` | `0` | Độ phức tạp theo Fibonacci |
| `created_by_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `users(id)` |
| `assigned_to_id` | `UUID` | `NULL, FK` | - | Khóa ngoại trỏ đến `users(id)` người phụ trách |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật |

- **Ràng buộc duy nhất**: `UNIQUE (project_id, req_code)`.
- **Chỉ mục**: `CREATE INDEX idx_requirements_project ON requirements(project_id, status);`

---

### 2.5. Bảng `requirement_versions` (Lịch sử Phiên bản Yêu cầu - Snapshots)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh snapshot |
| `requirement_id` | `UUID` | `NOT NULL, FK` | - | Trỏ đến `requirements(id)` ON DELETE CASCADE |
| `version_number` | `VARCHAR(10)` | `NOT NULL` | - | Phiên bản snapshot (Ví dụ: `v1.0`, `v1.1`) |
| `title` | `VARCHAR(255)` | `NOT NULL` | - | Tiêu đề tại thời điểm snapshot |
| `description` | `TEXT` | `NOT NULL` | - | Nội dung đặc tả tại thời điểm snapshot |
| `type` | `VARCHAR(30)` | `NOT NULL` | - | Phân loại tại thời điểm đó |
| `priority` | `VARCHAR(20)` | `NOT NULL` | - | Mức ưu tiên tại thời điểm đó |
| `change_reason` | `TEXT` | `NULL` | - | Lý do sửa đổi yêu cầu |
| `modified_by_id` | `UUID` | `NOT NULL, FK` | - | Người thực hiện sửa đổi trỏ đến `users(id)` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm lưu snapshot |

- **Ràng buộc duy nhất**: `UNIQUE (requirement_id, version_number)`.

---

### 2.6. Bảng `test_plans` (Kế hoạch Kiểm thử)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh kế hoạch kiểm thử |
| `plan_code` | `VARCHAR(30)` | `NOT NULL` | - | Mã kế hoạch, ví dụ: `TP-001` |
| `project_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `projects(id)` |
| `title` | `VARCHAR(255)` | `NOT NULL` | - | Tên kế hoạch kiểm thử (Ví dụ: Sprint 1 Test Plan) |
| `description` | `TEXT` | `NULL` | - | Mục tiêu, phạm vi và tiêu chí nghiệm thu đợt test |
| `status` | `VARCHAR(20)` | `NOT NULL` | `'ACTIVE'` | `ACTIVE`, `COMPLETED`, `ARCHIVED` |
| `start_date` | `DATE` | `NULL` | - | Ngày bắt đầu đợt kiểm thử |
| `end_date` | `DATE` | `NULL` | - | Ngày kết thúc đợt kiểm thử |
| `lead_tester_id` | `UUID` | `NOT NULL, FK` | - | Người chịu trách nhiệm chính trỏ đến `users(id)` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật |

---

### 2.7. Bảng `test_cases` (Thư viện Ca Kiểm thử)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh ca kiểm thử |
| `test_code` | `VARCHAR(30)` | `NOT NULL` | - | Mã ca kiểm thử, ví dụ: `TC-001` |
| `project_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `projects(id)` |
| `test_plan_id` | `UUID` | `NULL, FK` | - | Khóa ngoại trỏ đến `test_plans(id)` ON DELETE SET NULL |
| `title` | `VARCHAR(255)` | `NOT NULL` | - | Tiêu đề mục tiêu kiểm thử |
| `preconditions` | `TEXT` | `NULL` | - | Tiền điều kiện để chạy test case |
| `test_steps` | `JSONB` | `NOT NULL` | `'[]'::jsonb` | Mảng các bước kiểm thử tuần tự `[{step: 1, action: "...", data: "..."}]` |
| `expected_result`| `TEXT` | `NOT NULL` | - | Kết quả mong đợi của hệ thống |
| `priority` | `VARCHAR(20)` | `NOT NULL` | `'MEDIUM'` | `HIGH`, `MEDIUM`, `LOW` |
| `status` | `VARCHAR(20)` | `NOT NULL` | `'READY'` | `DRAFT`, `READY`, `DEPRECATED` |
| `needs_review` | `BOOLEAN` | `NOT NULL` | `false` | Cờ đánh dấu khi Requirement liên kết nâng version |
| `author_id` | `UUID` | `NOT NULL, FK` | - | Người viết test case trỏ đến `users(id)` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật |

- **Ràng buộc duy nhất**: `UNIQUE (project_id, test_code)`.

---

### 2.8. Bảng `test_executions` (Lịch sử Thực thi Ca Kiểm thử)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh lượt chạy kiểm thử |
| `test_case_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `test_cases(id)` ON DELETE CASCADE |
| `executed_by_id`| `UUID` | `NOT NULL, FK` | - | Người chạy test trỏ đến `users(id)` |
| `status` | `VARCHAR(20)` | `NOT NULL` | - | `PASSED`, `FAILED`, `BLOCKED`, `SKIPPED` |
| `actual_result` | `TEXT` | `NULL` | - | Kết quả thực tế quan sát được |
| `execution_notes`| `TEXT` | `NULL` | - | Ghi chú thêm của Tester |
| `duration_ms` | `INTEGER` | `NULL` | `0` | Thời gian thực thi (mili-giây) |
| `executed_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm thực hiện test |

---

### 2.9. Bảng `defects` (Theo dõi Lỗi Phần mềm - Bug Tracking)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh lỗi |
| `defect_code` | `VARCHAR(30)` | `NOT NULL` | - | Mã lỗi, ví dụ: `BUG-001` |
| `project_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `projects(id)` |
| `test_execution_id` | `UUID` | `NULL, FK` | - | Khóa ngoại trỏ đến `test_executions(id)` sinh ra lỗi này |
| `title` | `VARCHAR(255)` | `NOT NULL` | - | Tóm tắt hiện tượng lỗi |
| `description` | `TEXT` | `NOT NULL` | - | Mô tả chi tiết môi trường và lỗi |
| `steps_to_reproduce` | `TEXT` | `NOT NULL` | - | Các bước để tái hiện lỗi |
| `severity` | `VARCHAR(20)` | `NOT NULL` | `'MAJOR'` | `BLOCKER`, `CRITICAL`, `MAJOR`, `MINOR`, `TRIVIAL` |
| `priority` | `VARCHAR(20)` | `NOT NULL` | `'MEDIUM'` | `HIGH`, `MEDIUM`, `LOW` |
| `status` | `VARCHAR(20)` | `NOT NULL` | `'NEW'` | `NEW`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `RETEST`, `CLOSED`, `REOPENED`, `REJECTED` |
| `reporter_id` | `UUID` | `NOT NULL, FK` | - | Người báo lỗi trỏ đến `users(id)` |
| `assignee_id` | `UUID` | `NULL, FK` | - | Lập trình viên xử lý trỏ đến `users(id)` |
| `resolution_notes` | `TEXT` | `NULL` | - | Giải trình cách khắc phục lỗi |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật |
| `closed_at` | `TIMESTAMPTZ` | `NULL` | - | Thời điểm xác nhận đóng lỗi |

- **Ràng buộc duy nhất**: `UNIQUE (project_id, defect_code)`.

---

### 2.10. Bảng `traceability_links` (Ma trận Truy vết Hai chiều)

| Tên Cột | Kiểu Dữ Liệu | Ràng Buộc | Giá Trị Mặc Định | Ý Nghĩa / Ghi Chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY` | `gen_random_uuid()` | Định danh mối liên kết |
| `project_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `projects(id)` |
| `requirement_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `requirements(id)` ON DELETE CASCADE |
| `test_case_id` | `UUID` | `NOT NULL, FK` | - | Khóa ngoại trỏ đến `test_cases(id)` ON DELETE CASCADE |
| `defect_id` | `UUID` | `NULL, FK` | - | Khóa ngoại trỏ đến `defects(id)` ON DELETE SET NULL (nếu test case fail) |
| `link_type` | `VARCHAR(30)` | `NOT NULL` | `'COVERS'` | Loại liên kết (`COVERS`, `VERIFIES`, `DEFECT_OF`) |
| `status` | `VARCHAR(20)` | `NOT NULL` | `'VALID'` | `VALID`, `NEEDS_REVIEW`, `BROKEN` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm tạo liên kết |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | `CURRENT_TIMESTAMP` | Thời điểm cập nhật |

- **Ràng buộc duy nhất**: `UNIQUE (requirement_id, test_case_id, defect_id)`.
- **Chỉ mục tối ưu**:
  - `CREATE INDEX idx_trace_req ON traceability_links(requirement_id);`
  - `CREATE INDEX idx_trace_tc ON traceability_links(test_case_id);`
  - `CREATE INDEX idx_trace_bug ON traceability_links(defect_id);`
