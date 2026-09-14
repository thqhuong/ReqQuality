# SE121 - Đồ án 1: Hệ Thống Quản Lý Yêu Cầu & Chất Lượng Dự Án Phần Mềm (ReqQuality)

[![Course](https://img.shields.io/badge/Course-SE121%20Đồ%20án%201-blue.svg)](https://se.uit.edu.vn)
[![Institution](https://img.shields.io/badge/Institution-UIT--VNUHCM-red.svg)](https://www.uit.edu.vn)
[![Group](https://img.shields.io/badge/Group-Nhóm%2005-orange.svg)](#thông-tin-dự-án)
[![Node.js](https://img.shields.io/badge/Node.js-v22+-green.svg)](https://nodejs.org/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript-61dafb.svg)](https://react.dev)
[![Backend](https://img.shields.io/badge/Backend-NestJS%20%7C%20TypeScript-ea2845.svg)](https://nestjs.com)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%7C%20Supabase-336791.svg)](https://supabase.com)

---

## 1. Giới thiệu tổng quan (Introduction)

Trong quy trình kỹ thuật phần mềm, việc quản lý yêu cầu (Requirements Management) và đảm bảo chất lượng (Software Quality Assurance - SQA) thường bị phân mảnh qua nhiều công cụ và tài liệu rời rạc (Google Docs, Excel, Jira, Trello, Bugzilla,...). Khi yêu cầu thay đổi, nhóm dự án rất khó xác định các ca kiểm thử (Test Cases) nào cần cập nhật và các lỗi (Defects/Bugs) phát sinh liên quan trực tiếp đến yêu cầu nào.

Dự án **ReqQuality** (Đề tài STT 119 - Đồ án 1) tập trung giải quyết bài toán cốt lõi:
- **Tập trung hóa hiện vật**: Quản lý tập trung Dự án, Thành viên, Product Backlog, User Story, Yêu cầu chức năng (FR), Yêu cầu phi chức năng (NFR), và Phiên bản yêu cầu (Requirement Versioning).
- **Chu trình đảm bảo chất lượng**: Lập Test Plan, thiết kế Test Case, ghi nhận Test Execution, và quản lý vòng đời Defect/Bug Tracking.
- **Truy vết hai chiều (Bi-directional Traceability)**: Xây dựng mối liên kết ma trận truy vết khép kín:
  $$\text{Requirement} \longleftrightarrow \text{Test Case} \longleftrightarrow \text{Bug/Defect}$$
- **Kiểm soát tác động & báo cáo**: Giúp Project Manager, Developer và Tester phát hiện kịp thời các yêu cầu mồ côi (chưa có test case), test case thất bại, và tỷ lệ lỗi trên từng phân hệ.

---

## 2. Thông tin đề tài & Nhân sự (Project Info)

- **Môn học**: Đồ án 1 (Mã môn: **SE121**)
- **Khoa / Trường**: Khoa Kỹ thuật Phần mềm - Trường Đại học Công nghệ Thông tin (UIT - VNUHCM)
- **Mã đề tài**: **STT 119**
- **Nhóm thực hiện**: **Nhóm 05**
- **Giảng viên hướng dẫn (GVHD)**: **ThS. Võ Tuấn Kiệt** (Email: `kietvt@uit.edu.vn`)

### Danh sách thành viên:

| STT | MSSV | Họ và tên | Vai trò | Trách nhiệm chính |
| :---: | :---: | :--- | :---: | :--- |
| 1 | `24520644` | **Trần Hữu Quốc Hướng** | **Trưởng nhóm (Leader)** | Quản lý tiến độ, kiến trúc hệ thống, phân hệ Quản lý Yêu cầu (Requirements Engineering) & Backlog |
| 2 | `24520680` | **Nguyễn Lê Đức Huy** | **Đồng phát triển (Co-Developer)** | Thiết kế CSDL, phân hệ Quản lý Chất lượng (SQA), Test Management & Defect Tracking |

---

## 3. Kiến trúc hệ thống (System Architecture)

Hệ thống được thiết kế theo mô hình client-server 3 tầng hiện đại, tối ưu cho khả năng mở rộng, bảo trì và triển khai độc lập:

```mermaid
graph TD
    subgraph Client Layer ["Tầng Trình Diễn (Frontend)"]
        UI["React 19 + TypeScript + Vite<br/>TailwindCSS / Lucide Icons<br/>(Triển khai: Vercel)"]
    end

    subgraph API Layer ["Tầng Dịch Vụ & Xử Lý (Backend)"]
        API["NestJS REST API (TypeScript)<br/>JWT Auth + RBAC Guard<br/>Swagger / OpenAPI Specs<br/>(Triển khai: Render)"]
    end

    subgraph Data Layer ["Tầng Dữ Liệu & Lưu Trữ (Database)"]
        DB[("PostgreSQL Database<br/>Prisma ORM<br/>(Lưu trữ: Supabase)")]
    end

    UI -->|"HTTPS / RESTful API (JSON)"| API
    API -->|"Prisma Client / Connection Pool"| DB
```

### Luồng nghiệp vụ truy vết cốt lõi (Traceability Chain):

```mermaid
flowchart LR
    REQ["Requirement<br/>(FR / NFR / User Story)"] -->|"1 : N (Covers)"| TC["Test Case<br/>(Preconditions, Steps, Expected)"]
    TC -->|"1 : N (Executes)"| TE["Test Execution<br/>(Pass / Fail / Blocked)"]
    TE -->|"1 : N (Reports on Fail)"| BUG["Defect / Bug<br/>(Severity, Priority, Status)"]
    BUG -.->|"Traces Back"| REQ
```

---

## 4. Cấu trúc thư mục (Directory Structure)

```text
SE121-DoAn1-Nhom05/
├── .github/                 # GitHub Workflows & Issue / PR Templates
├── charter/                 # Project Charter & Đề cương chi tiết đã duyệt
├── docs/                    # Tài liệu đặc tả kỹ thuật & học thuật
│   ├── srs/                 # Đặc tả yêu cầu phần mềm (SRS, User Stories, Use Cases)
│   ├── architecture/        # Thiết kế kiến trúc, Domain Model, ERD, Traceability Matrix
│   ├── sqa/                 # Kế hoạch & tiêu chí chất lượng ISO/IEC 25010, Test Plan
│   └── prompts/             # Nhật ký Prompt Engineering phục vụ nghiên cứu & phát triển
├── project/                 # Mã nguồn toàn bộ hệ thống
│   ├── backend/             # NestJS API, Modules (auth, projects, requirements, tests, defects)
│   ├── frontend/            # React + TypeScript Web App
│   └── database/            # Prisma Schema, Migrations, Seeds
├── reports/                 # Báo cáo tiến độ định kỳ 2 tuần/lần (Bi-weekly Reports)
└── presentations/           # Slide báo cáo & tài liệu bảo vệ
```

---

## 5. Lộ trình 8 Sprint thực hiện (Project Roadmap)

| Sprint | Giai đoạn | Nhiệm vụ Quốc Hướng (Leader) | Nhiệm vụ Đức Huy (Co-Dev) | Trạng thái |
| :---: | :---: | :--- | :--- | :---: |
| **1** | **07/09 - 20/09** | Nghiên cứu RE; phân tích bài toán, mục tiêu, phạm vi; đề cương & backlog sơ bộ. | Nghiên cứu SQA, ISO/IEC 25010; quy trình Test Plan/Case/Defect; tiêu chí chất lượng. | **Hoàn thành** |
| **2** | **21/09 - 04/10** | Xây dựng User Story chi tiết, Use Case Specifications & Domain Model. | Thiết kế ERD CSDL PostgreSQL, quy trình kiểm thử, Defect state machine, ma trận truy vết. | **Hoàn thành** |
| **3** | **05/10 - 18/10** | Thiết kế UI/UX Frontend, module Project & Backlog Management. | Thiết kế Backend NestJS, JWT Auth, RBAC, API cơ sở. | Chuẩn bị |
| **4** | **19/10 - 01/11** | Phát triển module FR/NFR, Requirement Versioning & liên kết Requirement - Test Case. | Phát triển Test Plan, Test Case module, kịch bản & quy tắc kiểm thử. | Kế hoạch |
| **5** | **02/11 - 15/11** | Phát triển Test Execution, đồng bộ ma trận truy vết. | Phát triển Defect Tracking & liên kết Test Case - Bug. | Kế hoạch |
| **6** | **16/11 - 29/11** | Tích hợp luồng lõi, Dashboard chỉ số, thông báo & Export báo cáo. | Kiểm thử tích hợp hệ thống, đo lường chất lượng, bản thảo báo cáo. | Kế hoạch |
| **7** | **30/11 - 13/12** | Hoàn thiện tài liệu báo cáo, triển khai demo (Vercel/Render), chuẩn bị slide/video. | Kiểm thử nghiệm thu (UAT), xử lý bug tồn đọng, kịch bản demo. | Kế hoạch |
| **8** | **14/12 - 26/12** | Tự rà soát phạm vi/truy vết, đóng gói sản phẩm & nghiệm thu cuối kỳ. | Kiểm thử lần cuối, đối chiếu checklist nghiệm thu, dự phòng buffer. | Kế hoạch |

---

## 6. Hướng dẫn cài đặt & Khởi chạy (Getting Started)

### Yêu cầu môi trường:
- Node.js >= v20.0.0
- npm >= v10.0.0 hoặc pnpm >= v9.0.0
- PostgreSQL >= v15 (hoặc Supabase account)

### Khởi chạy Backend:
```bash
cd project/backend
npm install
# Cấu hình file .env từ .env.example
npx prisma generate
npx prisma db push
npm run start:dev
```

### Khởi chạy Frontend:
```bash
cd project/frontend
npm install
npm run dev
```

---

## 7. Giấy phép & Bản quyền (License)

Đồ án được thực hiện phục vụ học phần **SE121 - Đồ án 1** tại Trường Đại học Công nghệ Thông tin - ĐHQG-HCM. Bản quyền thuộc về Nhóm 05 (Trần Hữu Quốc Hướng & Nguyễn Lê Đức Huy).
