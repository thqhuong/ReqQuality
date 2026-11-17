# KIẾN TRÚC FRONTEND & KẾ HOẠCH TÁCH MÃ NGUỒN (REFACTORING BLUEPRINT)

> **Cập nhật 22/09/2026:** Kế hoạch refactor này là snapshot cũ. [Kế hoạch hiện hành](../REQQUALITY_IMPLEMENTATION_PLAN.md) chuyển sang router/API client/TanStack Query và dữ liệu backend, thiết kế trực tiếp trong React. Mức kiểm chứng theo biên bản nghiệm thu.
## DỰ ÁN REQQUALITY — SE121 (NHÓM 05)

> **Môn học**: Đồ án 1 (SE121) — STT Đề tài: 119
> **Người thực hiện**: **Trần Hữu Quốc Hướng** (Trưởng nhóm - Phụ trách Frontend)
> **Người review**: **Nguyễn Lê Đức Huy** (Đồng phát triển)
> **Mục tiêu**: Chuẩn bị cấu trúc thư mục, phân tách module từ `App.tsx` (monolithic) thành kiến trúc hướng thành phần (Component-Driven Architecture) sẵn sàng kết nối API trong Sprint 3.

---

## 1. HIỆN TRẠNG & VẤN ĐỀ CỦA `App.tsx`

- **Tệp đơn khối (Monolithic File)**: Toàn bộ logic giao diện của 5 phân hệ (Ma trận truy vết, Quản lý yêu cầu, Quản lý kiểm thử, Quản lý lỗi, Dashboard), cùng các modal lịch sử phiên bản và thực thi test đều bị dồn vào một file duy nhất `App.tsx` (hơn 840 dòng code).
- **Trạng thái cục bộ (State bloat)**: Toàn bộ dữ liệu mock được giữ trong React State cục bộ (`useState`), chưa có tầng dịch vụ (Service Layer) hoặc Context để chia sẻ trạng thái giữa các màn hình.
- **Khả năng mở rộng**: Khi bước vào Sprint 3 (tích hợp JWT, Project Selector, Quản lý thành viên, Backlog), nếu tiếp tục viết vào `App.tsx` sẽ gây xung đột mã nguồn (merge conflicts) và không thể phân công công việc hiệu quả giữa Quốc Hướng và Đức Huy.

---

## 2. KIẾN TRÚC THƯ MỤC MỚI CHO SPRINT 3

Thư mục `project/frontend/src/` được quy hoạch lại theo cấu trúc module hóa phân tầng:

```
project/frontend/src/
├── assets/                    # Hình ảnh, biểu tượng SVG, tài nguyên tĩnh
├── components/
│   ├── common/                # UI Primitives tái sử dụng theo Design System
│   │   ├── Button.tsx         # Primary, Secondary, Danger, Ghost variants
│   │   ├── Badge.tsx          # Status badges (Solid, Subtle, Dot)
│   │   ├── Input.tsx          # Text, Number, Password inputs
│   │   ├── Select.tsx         # Dropdown select
│   │   ├── Modal.tsx          # Dialog xác nhận, popup form
│   │   ├── Drawer.tsx         # Side Drawer 3 tầng (Header, Body, Footer)
│   │   ├── Table.tsx          # Data Table kèm sticky column & pagination
│   │   └── Card.tsx           # Thẻ hiển thị KPI, thông tin dự án
│   └── layout/                # Khung giao diện ứng dụng (Shell Layout)
│       ├── AppLayout.tsx      # Bọc Sidebar + Topbar + Main Content
│       ├── Sidebar.tsx        # Menu điều hướng trái (Full 224px / Mini 68px)
│       ├── Topbar.tsx         # Header trên cùng, avatar, role badge
│       └── ProjectSelector.tsx# Dropdown chọn dự án toàn cục (Global context)
├── context/                   # React Context quản lý trạng thái toàn cục
│   ├── AuthContext.tsx        # Token JWT, User hiện tại, Login, Logout
│   └── ProjectContext.tsx     # Dự án đang chọn, Role của user trong dự án đó
├── pages/                     # Màn hình chính theo từng Route
│   ├── auth/
│   │   ├── LoginPage.tsx      # Đăng nhập hệ thống (Sprint 3)
│   │   └── RegisterPage.tsx   # Đăng ký tài khoản (Sprint 3)
│   ├── projects/
│   │   ├── ProjectsListPage.tsx   # Danh sách dự án & Modal tạo dự án (Sprint 3)
│   │   └── ProjectMembersPage.tsx # Quản lý thành viên & phân quyền RBAC (Sprint 3)
│   ├── backlog/
│   │   └── BacklogPage.tsx    # Product Backlog & User Stories (Sprint 3)
│   ├── requirements/
│   │   ├── RequirementsPage.tsx   # Danh sách yêu cầu (Kế thừa từ Frame 5:9)
│   │   └── RequirementDrawer.tsx  # Chi tiết yêu cầu (Kế thừa từ Frame 5:262)
│   ├── traceability/
│   │   └── TraceabilityMatrixPage.tsx # Ma trận truy vết (Kế thừa từ Frame 5:450)
│   ├── tests/
│   │   ├── TestPlansPage.tsx  # Quản lý kế hoạch kiểm thử (Sprint 4)
│   │   └── TestCasesPage.tsx  # Danh sách ca kiểm thử (Sprint 4)
│   ├── defects/
│   │   └── DefectsBoardPage.tsx # Bảng theo dõi lỗi (Sprint 5)
│   └── dashboard/
│       └── DashboardPage.tsx  # Báo cáo chất lượng & KPI dự án (Sprint 6)
├── services/                  # Tầng giao tiếp HTTP REST API (Axios / Fetch)
│   ├── apiClient.ts           # Cấu hình Axios Base URL, Interceptors gán Bearer Token
│   ├── authService.ts         # Gọi /api/v1/auth
│   ├── projectService.ts      # Gọi /api/v1/projects & /members
│   ├── requirementService.ts  # Gọi /api/v1/requirements
│   ├── testService.ts         # Gọi /api/v1/test-cases & /executions
│   └── defectService.ts       # Gọi /api/v1/defects
├── types/                     # Định nghĩa kiểu dữ liệu TypeScript (Domain Interfaces)
│   ├── auth.types.ts
│   ├── project.types.ts
│   ├── requirement.types.ts
│   ├── test.types.ts
│   ├── defect.types.ts
│   └── traceability.types.ts
├── App.tsx                    # Router điều hướng (React Router DOM)
├── main.tsx                   # Điểm khởi tạo ứng dụng React
└── index.css                  # Thiết lập Tailwind CSS & Design Tokens
```

---

## 3. LỘ TRÌNH THỰC HIỆN TÁCH MÃ NGUỒN TRONG SPRINT 3 (12/10 - 25/10)

| Bước | Nội dung triển khai | Phụ trách | Sản phẩm đầu ra |
| :---: | :--- | :---: | :--- |
| **B1** | Tạo thư mục `types/`, đồng bộ các interface TypeScript từ schema Prisma và mock data. | Quốc Hướng | Các file `.types.ts` chuẩn |
| **B2** | Tạo tầng `services/apiClient.ts` với interceptor tự động chèn JWT token vào header. | Đức Huy | Tầng API Client sẵn sàng gọi backend |
| **B3** | Tách các UI Primitives (`Button`, `Badge`, `Input`, `Drawer`, `Table`) sang `components/common/`. | Quốc Hướng | Thư viện component độc lập |
| **B4** | Tạo `AppLayout`, `Sidebar`, `Topbar` và `ProjectSelector` sang `components/layout/`. | Quốc Hướng | Khung layout chuẩn responsive 1440/1024px |
| **B5** | Triển khai màn hình `LoginPage` và `ProjectsListPage` gắn `AuthContext`. | Hướng & Huy | Luồng đăng nhập và chọn dự án hoạt động |
| **B6** | Triển khai `ProjectMembersPage` và `BacklogPage` kết nối API backend thật. | Hướng & Huy | Quản lý thành viên RBAC và backlog User Story |
| **B7** | Chuyển đổi mã hiện tại của `Requirements`, `TraceabilityMatrix` từ `App.tsx` vào thư mục `pages/`. | Quốc Hướng | `App.tsx` chỉ còn giữ nhiệm vụ cấu hình React Router |

---

## 4. KẾT QUẢ KIỂM CHỨNG KỸ THUẬT

1. **Lỗi `TS6133`**: Đã được khắc phục hoàn toàn trong `App.tsx`.
   - Đã loại bỏ import `React` dư thừa.
   - Đã dọn dẹp các icon `Plus`, `ArrowRight`, `ExternalLink`, `Search`, `Check` chưa sử dụng.
   - Đã dọn dẹp state `searchQuery`, `setSearchQuery` chưa dùng.
2. **Build Verification**: Quá trình `npm run build` chạy trên nền tảng Vite + TypeScript hoàn tất không phát sinh lỗi biên dịch.
