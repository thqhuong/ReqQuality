# THIẾT KẾ MÔ HÌNH MIỀN NGHIỆP VỤ (DOMAIN MODEL DESIGN)

> **Cập nhật 22/09/2026:** Thiết kế v1 được giữ để đối chiếu. Quan hệ và quy tắc đã được thay bằng [mô hình triển khai hiện hành](IMPLEMENTATION_MODEL.md): baseline tách bản nháp, link nhiều–nhiều, execution snapshot và retest mới. Đối chiếu schema/API khi triển khai.

> **Môn học**: Đồ án 1 (SE121) - Khoa Kỹ thuật Phần mềm, UIT - VNUHCM  
> **Đề tài**: Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)  
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (MSSV: `24520644` - Trưởng nhóm)  
> **Sprint phụ trách**: Sprint 2 (28/09/2026 - 11/10/2026) · Trạng thái báo cáo: chưa nghiệm thu  
> **Mã tài liệu**: `DOC-ARCH-01` | Phiên bản: `v1.0`

---

## 1. Triết lý Thiết kế Domain-Driven Design (DDD)

Để đáp ứng trọng tâm học thuật của Đồ án 1 được GVHD ThS. Võ Tuấn Kiệt nhấn mạnh: *"Điểm quan trọng ở ĐA1 là sinh viên phải thiết kế tốt domain model và traceability"*, hệ thống **ReqQuality** được mô hình hóa theo nguyên lý **Domain-Driven Design (DDD)** với các khái niệm cốt lõi:
- **Bounded Contexts (Ngữ cảnh giới hạn)**:
  1. `ProjectContext`: Quản lý danh tính, dự án, thành viên và phân quyền RBAC.
  2. `RequirementContext`: Quản lý thực thể yêu cầu phần mềm, phân loại, phiên bản và lịch sử thay đổi.
  3. `TestContext`: Quản lý chiến lược kiểm thử, thư viện ca kiểm thử và lịch sử các lượt thực thi.
  4. `DefectContext`: Quản lý vòng đời lỗi phần mềm và mối liên kết sửa chữa.
  5. `TraceabilityContext`: Không gian hợp nhất chuỗi liên kết hai chiều và phân tích tác động đa chiều.
- **Aggregates & Aggregate Roots (Cụm thực thể và Gốc cụm)**:
  - Mỗi cụm thực thể đảm bảo tính toàn vẹn (Invariants) của dữ liệu bên trong biên giới của nó.

```mermaid
graph TD
    subgraph Bounded_Contexts ["Kiến Trúc Các Bounded Contexts Trong ReqQuality"]
        BC_PRJ["Project Context<br/>(Project, Member, Role)"]
        BC_REQ["Requirement Context<br/>(Requirement, Version, Snapshots)"]
        BC_TEST["Test Context<br/>(TestPlan, TestCase, Execution)"]
        BC_DEFECT["Defect Context<br/>(Defect, Comment, History)"]
        BC_TRACE["Traceability Context<br/>(TraceabilityLink, ImpactEngine)"]

        BC_PRJ -->|"Cung cấp bối cảnh phân quyền"| BC_REQ
        BC_PRJ -->|"Cung cấp bối cảnh phân quyền"| BC_TEST
        BC_PRJ -->|"Cung cấp bối cảnh phân quyền"| BC_DEFECT
        BC_REQ -->|"Định hướng phạm vi kiểm thử"| BC_TEST
        BC_TEST -->|"Phát hiện thất bại sinh lỗi"| BC_DEFECT
        BC_TRACE -.->|"Hợp nhất chuỗi truy vết"| BC_REQ
        BC_TRACE -.->|"Hợp nhất chuỗi truy vết"| BC_TEST
        BC_TRACE -.->|"Hợp nhất chuỗi truy vết"| BC_DEFECT
    end
```

---

## 2. Biểu đồ Mô hình Miền (Domain Model Class Diagram)

Biểu đồ lớp nghiệp vụ thể hiện cấu trúc thuộc tính, phương thức và các mối quan hệ sở hữu/kết hợp trong hệ thống:

```mermaid
classDiagram
    direction TB

    class User {
        +UUID id
        +String email
        +String passwordHash
        +String fullName
        +String avatarUrl
        +Boolean isActive
        +DateTime createdAt
        +DateTime updatedAt
        +register()
        +login()
        +changePassword()
    }

    class Project {
        +UUID id
        +String key
        +String name
        +String description
        +DateTime startDate
        +DateTime targetDate
        +ProjectStatus status
        +UUID ownerId
        +DateTime createdAt
        +addMember(user, role)
        +removeMember(user)
        +updateStatus(status)
    }

    class ProjectMember {
        +UUID id
        +UUID projectId
        +UUID userId
        +ProjectRole role
        +DateTime joinedAt
        +hasPermission(action) Boolean
    }

    class Requirement {
        +UUID id
        +String reqCode
        +UUID projectId
        +String title
        +String description
        +RequirementType type
        +RequirementPriority priority
        +RequirementStatus status
        +String currentVersion
        +Int storyPoints
        +UUID createdById
        +UUID assignedToId
        +DateTime createdAt
        +DateTime updatedAt
        +submitForReview()
        +approve(approverId)
        +createNextVersion(newContent, changeType, reason)
        +deprecate()
    }

    class RequirementVersion {
        +UUID id
        +UUID requirementId
        +String versionNumber
        +String title
        +String description
        +RequirementType type
        +RequirementPriority priority
        +String changeReason
        +UUID modifiedById
        +DateTime createdAt
        +getDiff(previousVersion)
    }

    class TestPlan {
        +UUID id
        +String planCode
        +UUID projectId
        +String title
        +String description
        +DateTime startDate
        +DateTime endDate
        +TestPlanStatus status
        +UUID leadTesterId
        +addTestCase(testCase)
        +closePlan()
    }

    class TestCase {
        +UUID id
        +String testCode
        +UUID testPlanId
        +UUID projectId
        +String title
        +String preconditions
        +JSON testSteps
        +String expectedResult
        +TestPriority priority
        +TestCaseStatus status
        +Boolean needsReview
        +UUID authorId
        +DateTime createdAt
        +markNeedsReview()
        +clearNeedsReview()
        +execute(status, actualResult, testerId)
    }

    class TestExecution {
        +UUID id
        +UUID testCaseId
        +UUID executedById
        +ExecutionStatus status
        +String actualResult
        +String executionNotes
        +Int durationMs
        +DateTime executedAt
        +isFailed() Boolean
    }

    class Defect {
        +UUID id
        +String defectCode
        +UUID projectId
        +UUID testExecutionId
        +String title
        +String description
        +String stepsToReproduce
        +DefectSeverity severity
        +DefectPriority priority
        +DefectStatus status
        +UUID reporterId
        +UUID assigneeId
        +String resolutionNotes
        +DateTime createdAt
        +DateTime closedAt
        +assign(developerId)
        +startProgress()
        +resolve(resolutionNotes)
        +retest(isSuccess)
        +close()
    }

    class TraceabilityLink {
        +UUID id
        +UUID projectId
        +UUID requirementId
        +UUID testCaseId
        +UUID defectId
        +LinkType linkType
        +LinkStatus status
        +DateTime createdAt
        +DateTime updatedAt
        +isOrphan() Boolean
        +hasOpenDefect() Boolean
    }

    User "1" -- "0..*" ProjectMember : holds
    Project "1" *-- "1..*" ProjectMember : contains
    Project "1" *-- "0..*" Requirement : owns
    Project "1" *-- "0..*" TestPlan : owns
    Project "1" *-- "0..*" Defect : contains
    
    Requirement "1" *-- "1..*" RequirementVersion : snapshots
    TestPlan "1" o-- "0..*" TestCase : organizes
    TestCase "1" *-- "0..*" TestExecution : records
    TestExecution "1" --> "0..1" Defect : triggers
    
    Requirement "1" <..> "0..*" TraceabilityLink : traces
    TestCase "1" <..> "0..*" TraceabilityLink : verifies
    Defect "0..1" <..> "0..*" TraceabilityLink : impacts
```

---

## 3. Các Enumeration (Value Objects & Enums)

Các kiểu liệt kê chuẩn hóa miền nghiệp vụ:

```typescript
// Vai trò trong dự án
enum ProjectRole {
  PROJECT_MANAGER = "PROJECT_MANAGER",
  DEVELOPER = "DEVELOPER",
  TESTER = "TESTER"
}

// Phân loại yêu cầu
enum RequirementType {
  FUNCTIONAL = "FUNCTIONAL",          // Yêu cầu chức năng
  NON_FUNCTIONAL = "NON_FUNCTIONAL",  // Yêu cầu phi chức năng
  USER_STORY = "USER_STORY"           // User Story Agile
}

// Mức độ ưu tiên yêu cầu
enum RequirementPriority {
  HIGH = "HIGH",
  MEDIUM = "MEDIUM",
  LOW = "LOW"
}

// Trạng thái vòng đời yêu cầu
enum RequirementStatus {
  DRAFT = "DRAFT",                    // Soạn nháp
  UNDER_REVIEW = "UNDER_REVIEW",      // Chờ duyệt
  APPROVED = "APPROVED",              // Đã duyệt, sẵn sàng phát triển
  IN_DEVELOPMENT = "IN_DEVELOPMENT",  // Đang lập trình
  VERIFIED = "VERIFIED",              // Đã kiểm thử đạt
  DEPRECATED = "DEPRECATED"           // Đã hủy bỏ
}

// Trạng thái thực thi kiểm thử
enum ExecutionStatus {
  PASSED = "PASSED",                  // Thành công
  FAILED = "FAILED",                  // Thất bại
  BLOCKED = "BLOCKED",                // Bị nghẽn
  SKIPPED = "SKIPPED"                 // Bỏ qua
}

// Mức độ nghiêm trọng của lỗi (SQA)
enum DefectSeverity {
  BLOCKER = "BLOCKER",                // Sập hệ thống / Chặn luồng
  CRITICAL = "CRITICAL",              // Hỏng tính năng cốt lõi
  MAJOR = "MAJOR",                    // Sai logic nghiệp vụ
  MINOR = "MINOR",                    // Lỗi giao diện / thông báo
  TRIVIAL = "TRIVIAL"                 // Lỗi chính tả / căn lề
}

// Vòng đời xử lý lỗi
enum DefectStatus {
  NEW = "NEW",                        // Mới mở
  ASSIGNED = "ASSIGNED",              // Đã phân công Dev
  IN_PROGRESS = "IN_PROGRESS",        // Dev đang sửa
  RESOLVED = "RESOLVED",              // Dev đã sửa xong
  RETEST = "RETEST",                  // Tester đang kiểm thử lại
  CLOSED = "CLOSED",                  // Đã đóng thành công
  REOPENED = "REOPENED",              // Mở lại do vẫn còn lỗi
  REJECTED = "REJECTED"               // Bị từ chối
}

// Trạng thái mối liên kết truy vết
enum LinkStatus {
  VALID = "VALID",                    // Liên kết hợp lệ, đang đồng bộ
  NEEDS_REVIEW = "NEEDS_REVIEW",      // Yêu cầu đổi version, test case cần rà soát
  BROKEN = "BROKEN"                   // Yêu cầu hoặc test case bị xóa
}
```

---

## 4. Các Ràng buộc Bất biến Nghiệp vụ (Business Invariants)

Để bảo đảm mô hình hoạt động nhất quán, các ràng buộc sau đây bắt buộc phải được duy trì ở tầng Domain Logic:

1. **Tính bất biến của mã định danh (Code Immutability)**:
   - Các mã `reqCode` (ví dụ `REQ-001`), `testCode` (`TC-001`), và `defectCode` (`BUG-001`) được sinh ra tự động, duy nhất trong nội bộ một `Project` và không bao giờ được phép thay đổi hoặc tái sử dụng cho thực thể khác ngay cả khi thực thể cũ bị xóa mềm.
2. **Quy tắc phiên bản hóa yêu cầu (Requirement Versioning Rule)**:
   - Một yêu cầu chỉ được phép sửa đổi nội dung và sinh phiên bản mới khi nó đang ở trạng thái `APPROVED` hoặc `VERIFIED`. Nếu đang ở `DRAFT`, người tạo được phép chỉnh sửa trực tiếp mà không tăng số hiệu phiên bản.
   - Khi tăng phiên bản, một bản ghi `RequirementVersion` mới bắt buộc phải được tạo trong cùng một Database Transaction.
3. **Quy tắc truy vết khép kín (Traceability Closure Rule)**:
   - Khi một `TestCase` có trạng thái thực thi gần nhất là `FAILED` và người dùng tạo một `Defect`, bản ghi `TraceabilityLink` tương ứng bắt buộc phải ghi nhận đủ bộ ba:
     $$(RequirementId, TestCaseId, DefectId)$$
4. **Quy tắc toàn vẹn xóa (Cascade Soft-delete Invariant)**:
   - Xóa một `Requirement` không được phép xóa cứng `TestCase` hay `Defect` đã tạo trước đó. Thay vào đó, hệ thống gắn cờ xóa mềm (`isDeleted = true`) và đánh dấu trạng thái liên kết truy vết thành `BROKEN`.
