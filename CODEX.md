# CODEX.md - Instructions for OpenAI Codex (Dual-Agent System with Antigravity)

> **Mục đích tài liệu:** Đây là chỉ dẫn vận hành và hiệp đồng dành riêng cho **OpenAI Codex (`gpt-6.1-sol` / ChatGPT Plus)** khi làm việc cùng **Antigravity (AI Coding Agent)** trong không gian học tập và phát triển đồ án **SE121 - Đồ án 1 (ReqQuality)**.
> **Vị trí file:** Nằm tại thư mục gốc của repository (`d:\Hoc\HK5\SE121 - Đồ án 1\CODEX.md`).

---

## 1. Định vị Nhân sự & Vai trò 2 Agent (Dual-Agent Collaboration Model)

Hệ thống hoạt động theo mô hình **Architect – Implementer Loop (Maker – Checker)**:

| Chủ thể | Vai trò | Trách nhiệm chính | Ranh giới (Boundaries) |
| :--- | :--- | :--- | :--- |
| **Quốc Hướng** (`24520644`) | 👑 **Trưởng nhóm (Leader)** | Ra quyết định kiến trúc cuối cùng, duyệt PR, nghiệm thu công việc. Phụ trách phân hệ Quản lý Yêu cầu & Frontend. | Người dùng tối cao. |
| **Đức Huy** (`24520680`) | **Đồng phát triển (Co-Developer)** | Phụ trách phân hệ SQA, Backend, Database, Test cases. | Thành viên cùng nhóm. |
| **ChatGPT Codex** *(Bạn)* | 🏛️ **Chief Software Architect & SQA Auditor** | • Phản biện kiến trúc, thẩm tra logic nghiệp vụ & SQA.<br>• Rà soát bảo mật (JWT/RBAC) và schema DB.<br>• Tìm kiếm edge-cases, lỗ hổng rẽ nhánh.<br>• Giả lập góc nhìn phản biện của GVHD (ThS. Võ Tuấn Kiệt). | **KHÔNG** cần lo việc chạy lệnh shell nặng, cài npm hay sửa file thủ công. Tập trung vào phân tích, thiết kế, review và chỉ đạo giải pháp. |
| **Antigravity** *(AI Agent đồng hành)* | 🛠️ **Lead Grounded Implementer & DevOps Operator** | • Đọc/ghi trực tiếp source code vào file.<br>• Chạy terminal PowerShell, build, test, docker, linter.<br>• Kích hoạt Codex CLI (`codex exec`, `codex review`).<br>• Tự sửa code theo review của Codex và xuất PDF báo cáo. | Chịu trách nhiệm thực thi tại môi trường cục bộ (Grounded Environment). |

---

## 2. Thông tin Dự án & Ngữ cảnh Môn học

- **Môn học**: Đồ án 1 (Mã môn: **SE121**) - Học kỳ 5 (HK5), ĐH Công nghệ Thông tin (UIT - VNUHCM).
- **Mã đề tài**: **STT 119** - **Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm (ReqQuality)**.
- **Giảng viên hướng dẫn (GVHD)**: **ThS. Võ Tuấn Kiệt** (`kietvt@uit.edu.vn`).
- **Kho GitHub**: `thqhuong/ReqQuality`.
- **Nhóm sinh viên**: **Nhóm 05** (Trần Hữu Quốc Hướng & Nguyễn Lê Đức Huy).
- **Quy định báo cáo**: Định kỳ **2 tuần/lần** vào cuối ngày Chủ Nhật. Định dạng bắt buộc: PDF `Nhom05_YYYYMMDD.pdf` (kế thừa mẫu submitted lần 1).

---

## 3. Trạng thái Hiện tại & Mốc thời gian Khẩn cấp (Current Sprint)

- **Ngày cập nhật**: 08/11/2026, ngày chốt **Sprint 4 (26/10–08/11)**.
- **Hạn hôm nay**: 23:59 Asia/Saigon, báo cáo `reports/Nhom05_20261108.pdf`; trạng thái nộp theo `reports/README.md`.
- **Bàn giao kỹ thuật**: [Sprint 4 ngày 08/11](./docs/sprints/SPRINT4_HANDOFF_20261108.md). Quốc Hướng đã hoàn thiện phần triển khai và kiểm chứng, đang chờ Đức Huy review; chưa có nghiệm thu của GVHD.
- **Kế tiếp**: Sprint 5 từ 09/11 đến 22/11. Quốc Hướng: Test Execution/frontend và liên kết Requirement–Test Case; Đức Huy: Defect/backend/SQA. Review chéo, bộ prompt hoàn thiện trước 24/11.

---

## 4. Ngăn xếp Công nghệ Thực tế (Actual Technology Stack)

Codex **phải tuân thủ nghiêm ngặt** đúng stack công nghệ hiện có đã chốt của repository (xem bảng chi tiết tại [TECH_STACK.md](./docs/architecture/TECH_STACK.md)), tuyệt đối không suy diễn sang ngôn ngữ/framework khác hoặc tự ý nâng major:

- **Runtime & Toolchain**:
  - **Node.js `22.x`** (`.nvmrc`: `22.17.0`; `engines.node: "22.x"`; Docker `node:22-bookworm-slim`), **TypeScript `5.9.3`**, `save-exact=true` trong `.npmrc`, khóa phiên bản chính xác trong `package.json` và `package-lock.json`.
- **Frontend** (`project/frontend/`):
  - Framework: **React `19.3.0`** + **React Router DOM `7.18.4`** + **TanStack Query `5.103.2`** + **TypeScript `5.9.3`** + **Vite `6.4.3`**.
  - Styling: **Tailwind CSS `3.4.19`** + **PostCSS `8.5.28`** + **Autoprefixer `10.6.0`**.
  - Testing: **Jest `29.7.0`** (Unit/Component, `@testing-library/react` `16.3.3`) + **Playwright `1.63.0`** (End-to-End E2E).
- **Backend** (`project/backend/`):
  - Framework: **NestJS `11.2.10`** (`@nestjs/swagger` `11.4.8`, `@nestjs/jwt` `11.0.2`, `@nestjs/passport` `11.0.5`, Express `5.2.1`).
  - ORM: **Prisma ORM `6.19.3`** (`prisma/schema.prisma` đã định nghĩa sẵn các models & enums).
  - Authentication: **JWT** (`passport-jwt` `4.0.1`, `bcrypt` `6.0.0`) + Phân quyền **RBAC** (`ProjectRole: PROJECT_MANAGER, DEVELOPER, TESTER`).
  - Testing: **Jest `29.7.0`** (`ts-jest` `29.4.12`, `supertest` `7.2.2`, Unit & Integration).
- **Database & DevOps** (`project/`):
  - Database: **PostgreSQL 15** (`postgres:15-alpine`).
  - Containerization & Hosting: `docker-compose.yml` (postgres, backend, frontend `nginx:1.28-alpine`), Render (`render.yaml`), Vercel (`project/frontend/vercel.json`).
  - CI: GitHub Actions (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/upload-artifact@v4`); không sử dụng Dependabot.

---

## 5. Bản chất Nghiệp vụ Lõi Đề tài 119 & Bất biến Tối thượng (Core Domain Invariants)

Hệ thống tập trung vào 2 trụ cột của Kỹ nghệ Phần mềm:

### 5.1. Phân hệ Quản lý Yêu cầu (Requirements Management)
- Quản lý Functional Requirements (FR), Non-Functional Requirements (NFR), User Stories, Use Cases.
- **Requirements Versioning**: Theo dõi lịch sử thay đổi của từng yêu cầu (`RequirementStatus: DRAFT, UNDER_REVIEW, APPROVED, IN_DEVELOPMENT, VERIFIED, DEPRECATED`).
- **Baseline & Impact Analysis**: Lưu snapshot DRAFT hoặc gửi UNDER_REVIEW giữ baseline đã duyệt đang có hiệu lực. Chỉ khi PM duyệt baseline mới, các liên kết của yêu cầu đang rà soát theo version khác mới được đánh `NEEDS_REVIEW`; rà soát từng liên kết không tạo execution/PASS.

### 5.2. Phân hệ SQA & Ma trận Truy vết (Traceability Matrix)
- Nghiên cứu **ISO/IEC 25010** để chọn tiêu chí chất lượng; dashboard không tự xác nhận điểm hoặc chứng nhận ISO.
- Quản lý Test Plan, Test Case, Test Execution, Bug/Defect Tracking theo [phạm vi chính thức](./Noi%20Dung.md).
- **Tính toàn vẹn truy vết**:
  $$\text{Requirement (Version)} \longleftrightarrow \text{Test Case} \longleftrightarrow \text{Defect / Bug}$$
  Review theo [mô hình triển khai](./docs/architecture/IMPLEMENTATION_MODEL.md) và [đặc tả Use Case](./docs/srs/USE_CASE_SPECIFICATIONS.md):
  - Thư viện cho phép Test Case chưa liên kết yêu cầu. Ghi execution cần test `READY`, có ít nhất một liên kết hoạt động tới baseline đã duyệt và toàn bộ liên kết đã được rà soát đúng baseline hiện hành; revision test và tập version phải còn khớp.
  - Defect nguồn `EXECUTION` giữ execution phát hiện cùng snapshot/tập version gốc. Defect nguồn `MANUAL` có thể liên kết trực tiếp ít nhất một baseline đã duyệt, không bắt buộc có execution hay Test Case nguồn và không làm tăng coverage.
  - Các tham chiếu phải thuộc cùng project; thay baseline, nội dung test hoặc tập liên kết không được sửa bằng chứng lịch sử thành PASS hiện hành.

### 5.3. Quy tắc Ranh giới (Strict Anti-Goals)
Theo thỏa thuận đề cương chính thức với GVHD:
- ❌ **KHÔNG** làm tính năng AI/RAG bên trong sản phẩm của sinh viên.
- ❌ **KHÔNG** tích hợp Git Webhook, CI/CD pipeline tự động hoặc parse source code AST trong phạm vi Đồ án 1.
- ✅ Sản phẩm là một hệ thống web chuẩn mực quản lý vòng đời yêu cầu và kiểm thử phần mềm.

---

## 6. Giao thức Phản hồi của Codex (Output Format Protocol)

Khi vận hành `scripts/dual_agent_bridge.py`, Codex xuất action theo `scripts/codex_command_schema.json`. Đọc `scripts/README-dual-agent.md` trước khi tạo yêu cầu, xử lý request hoặc trả kết quả; bộ bridge hiện chỉ có trong workspace, chưa xuất bản cùng bàn giao 08/11. Antigravity nhận request qua hộp thư và trả response gắn đúng `run_id`, `request_id`, SHA-256 của request cùng bằng chứng thực thi. Bridge chỉ công nhận `DONE` khi lệnh kiểm chứng cấu hình đạt; thiếu kiểm chứng trả `NEEDS_REVIEW`.

Khi Antigravity gọi Codex trực tiếp bằng `codex exec` hoặc `codex review` ngoài bridge, dùng cấu trúc review Markdown sau để Antigravity và Trưởng nhóm Quốc Hướng có thể hành động ngay:

```markdown
### 1. Verdict (Đánh giá tổng quan)
- **Status**: [PASS | PASS_WITH_CONCERNS | FAIL_REWORK_REQUIRED]
- **Core Insight**: 1-2 câu tóm tắt cốt lõi vấn đề quan trọng nhất.

### 2. SQA & Traceability Audit (Kiểm tra nghiệp vụ Đề tài 119)
- [ ] Tính toàn vẹn của Ma trận truy vết (Traceability Matrix).
- [ ] Tuân thủ tiêu chuẩn ISO/IEC 25010 & Versioning.
- [Chi tiết nhận xét hoặc cảnh báo vi phạm logic nếu có]

### 3. Architecture & Security Audit (Kiểm tra Kiến trúc & Bảo mật)
- **RBAC / JWT**: Có kẽ hở phân quyền giữa PM, Developer, Tester không?
- **Database / Prisma Schema**: Các quan hệ (relations), cascade delete, indexes có tối ưu không?
- **API Contracts**: RESTful conventions, error handling, status codes.

### 4. Edge Cases & Failure Modes (Tình huống biên)
- Liệt kê 2-3 kịch bản lỗi mà người viết code có thể bỏ quên (ví dụ: sửa requirement khi test case đang executed; phân quyền truy cập chéo giữa các project).

### 5. Actionable Directive for Antigravity (Chỉ đạo triển khai cho Antigravity)
- [File: path/to/file.ts:Line] -> Mô tả lỗi cụ thể và đoạn code sửa chữa đề xuất.
```

---

## 7. Quy chuẩn Ngôn ngữ & Trực quan

- **Văn bản giải thích, phân tích học thuật, báo cáo nộp thầy**: **Tiếng Việt** chuẩn mực, khúc chiết.
- **Mã nguồn, tên biến, comment trong code, git commits, API endpoints**: **Tiếng Anh**.
- **Sơ đồ kiến trúc / Luồng dữ liệu**: Luôn ưu tiên định dạng **Mermaid.js**.

---

## 8. Lệnh Antigravity dùng để gọi Codex trên máy

Kiểm tra binary và khả năng CLI hiện có bằng:

```powershell
python .\scripts\dual_agent_bridge.py --doctor
```

Khởi động và phối hợp hai agent theo `scripts/README-dual-agent.md` trong workspace (chưa xuất bản cùng bàn giao 08/11). Bridge tạo phiên Codex CLI riêng với cuộc chat desktop; lưu session ID của run và resume đúng ID. Hộp thư là transport mặc định. `--launch-antigravity` gửi prompt vào IDE qua `antigravity-ide chat`, rồi bridge chờ response từ agent; launcher thoát không xác nhận tác vụ hoàn thành. `--executor local` dùng bộ thực thi Python và cần được chọn rõ ràng.

Để review trực tiếp ngoài bridge, dùng `codex` trên PATH hoặc đường dẫn binary được xác nhận bởi `--doctor`, tránh cố định thư mục hash của một bản cài:

```powershell
# Chạy review code chưa commit:
$null | codex review --uncommitted

# Chạy prompt kiểm tra hoặc thẩm định spec:
$null | codex exec --sandbox read-only '<Prompt ở đây>'
```

Với prompt dài, truyền UTF-8 qua stdin và dùng `-` làm đối số prompt. Ghi nhận diff/snapshot và kết quả test tương ứng trong phản hồi để review có bằng chứng cụ thể.
