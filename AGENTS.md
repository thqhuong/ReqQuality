# SE121 - Đồ án 1 (Capstone Project 1)

> **Tài liệu ngữ cảnh và chỉ dẫn dành cho AI Agents (Context & Agent Instructions)**  
> *Được cập nhật tự động để bất kỳ AI Agent nào khi làm việc trong thư mục này đều nắm bắt chính xác tiến độ, vai trò và yêu cầu kỹ thuật của Đồ án 1.*

---

## 1. Thông tin chung & Nhân sự nhóm

- **Môn học**: Đồ án 1 (Mã môn: **SE121**)
- **Mã đề tài**: **STT 119**
- **Số thứ tự nhóm chính thức**: 🏷️ **Nhóm 05 (Group 05)**
- **Tên đề tài**: **Xây dựng hệ thống quản lý yêu cầu và chất lượng dự án phần mềm**
- **Giảng viên hướng dẫn (GVHD)**: **ThS. Võ Tuấn Kiệt** (Email: `kietvt@uit.edu.vn`)
- **Khoa / Trường**: Khoa Kỹ thuật Phần mềm - ĐH Công nghệ Thông tin (UIT - VNUHCM)
- **Danh sách thành viên thực hiện (Nhóm 2 sinh viên)**:

| STT | MSSV | Họ và tên | Vai trò | Phụ trách chính |
| :---: | :---: | :--- | :---: | :--- |
| 1 | `24520644` | **Trần Hữu Quốc Hướng** | 👑 **Trưởng nhóm (Leader)** | Quản lý tiến độ, kiến trúc hệ thống, phân hệ Quản lý Yêu cầu & Prompt Engineering |
| 2 | `24520680` | **Nguyễn Lê Đức Huy** | **Đồng phát triển (Co-Developer)** | Phát triển tính năng, phân hệ Quản lý Chất lượng (SQA), kiểm thử & tài liệu |

> [!NOTE]
> Mọi đề xuất phân công công việc từ AI Agent phải chia đều và phối hợp chặt chẽ giữa 2 thành viên: **Quốc Hướng** và **Đức Huy** thuộc **Nhóm 05**.

---

## 2. Lộ trình thực hiện & Mốc thời gian (Timeline & Milestones)

### 2.1. Mốc tiền dự án

Các mốc dưới đây là lịch sử chuẩn bị trước khi thời gian thực hiện chính thức bắt đầu; chúng không thuộc sprint.

| Ngày | Mốc | Trạng thái |
| :---: | :--- | :---: |
| **29/08/2026** | Tiếp nhận đề tài 119, tìm hiểu phạm vi tổng quan và định hướng từ GVHD. | `Hoàn thành` |
| **05/09/2026** | Lập kế hoạch ban đầu, soạn Project Charter và xác định phạm vi/mục tiêu/rủi ro. | `Hoàn thành` |
| **12/09/2026** | Thiết lập AI Agent Assistant, context rules và cấu trúc thư mục hỗ trợ dự án. | `Hoàn thành` |

### 2.2. Kế hoạch thực hiện chính thức theo đề cương

> [!IMPORTANT]
> **Nguồn chính thức:** [`charter/De Cuong DA1 - Nhom05.docx`](./charter/De%20Cuong%20DA1%20-%20Nhom05.docx). Thời gian thực hiện là **07/09/2026 - 26/12/2026**, gồm 8 sprint. Ngày 29/12/2026 không thuộc kế hoạch chính thức.

> **Trạng thái tại 15/09/2026:** Nhóm đang trong **Sprint 1 (07/09 - 20/09)**.

| Sprint | Thời gian | Trần Hữu Quốc Hướng | Nguyễn Lê Đức Huy |
| :---: | :---: | :--- | :--- |
| **1** | **07/09 - 20/09** | Nghiên cứu Requirements Engineering; xác định bài toán, mục tiêu, phạm vi; soạn đề cương và backlog sơ bộ. | Nghiên cứu SQA, ISO/IEC 25010, Test Plan/Test Case/Defect; đề xuất tiêu chí chất lượng. |
| **2** | **21/09 - 04/10** | Xây dựng User Story, Use Case và domain model cho Project, Requirement, Version. | Xây dựng ERD, luồng Test Plan/Test Case/Test Execution/Defect; rà soát truy vết. |
| **3** | **05/10 - 18/10** | Thiết kế frontend, quản lý project/thành viên/backlog; giao diện Project Manager. | Thiết kế backend/database, JWT/RBAC và API nền tảng cho project/thành viên. |
| **4** | **19/10 - 01/11** | Phát triển FR/NFR, User Story, Requirement Versioning và liên kết Requirement - Test Case. | Phát triển Test Plan/Test Case; chuẩn bị dữ liệu, kịch bản và quy tắc kiểm thử. |
| **5** | **02/11 - 15/11** | Phát triển Test Plan, Test Case và Test Execution; rà soát liên kết Requirement - Test Case. | Phát triển Defect/Bug Tracking và liên kết Test Case - Bug; chuẩn bị dữ liệu kiểm thử. |
| **6** | **16/11 - 29/11** | Hoàn thành tích hợp luồng lõi trước **21/11**; dashboard, thông báo, export báo cáo và bộ prompt trước **24/11**. | Kiểm thử tích hợp luồng lõi, tổng hợp chỉ số chất lượng và chuẩn bị bản thảo báo cáo. |
| **7** | **30/11 - 13/12** | Hoàn thiện bản thảo báo cáo trước **01/12**; triển khai demo, chuẩn bị slide và video trước **08/12**. | Kiểm thử tích hợp, xử lý lỗi và chuẩn bị kịch bản UAT/demo. |
| **8** | **14/12 - 26/12** | Tự rà soát phạm vi/traceability, hoàn thiện báo cáo cuối kỳ và dùng thời gian dự phòng. | Kiểm thử hệ thống cuối, xử lý defect còn lại và đối chiếu checklist nghiệm thu. |

> [!NOTE]
> Mốc tự rà soát, UAT và buffer nằm trong Sprint 8; hoàn tất công việc vào ngày **26/12/2026**. Mỗi sprint kết thúc bằng việc tổng hợp tiến độ theo quy định báo cáo hai tuần một lần.

---

## 3. Quy định Báo cáo Tiến độ Định kỳ (Bi-weekly Progress Reports)

Theo thông báo và quy định làm việc chính thức từ **ThS. Võ Tuấn Kiệt**:

- **Tần suất & Thời hạn**: Cứ mỗi **2 tuần**, vào **cuối ngày Chủ nhật**, nhóm phải gửi báo cáo tiến độ cho thầy.
- **Nội dung báo cáo** (ngắn gọn, súc tích theo mẫu [`reports/MAU_BAO_CAO_TIEN_DO.md`](./reports/MAU_BAO_CAO_TIEN_DO.md)):
  1. *Những gì đã làm trong 2 tuần qua*: Tóm tắt tiến độ, tài liệu, tính năng, kiến trúc đã hoàn thành.
  2. *Dự định làm trong 2 tuần kế tiếp*: Các mục tiêu cụ thể sẽ triển khai.
  3. *Khó khăn, vướng mắc (nếu có)*: Nêu rõ để GVHD kịp thời định hướng và tháo gỡ.
- **Định dạng & Quy ước đặt tên file bắt buộc**:
  - Chuyển file báo cáo sang định dạng **PDF**.
  - Tên file chuẩn của nhóm: `Nhom05_<Ngày Báo Cáo>.pdf` (Định dạng ngày `YYYYMMDD`).  
    *Ví dụ: Báo cáo nộp vào ngày 13/09/2026 sẽ đặt tên là `Nhom05_20260913.pdf`*.
- **Thư mục Upload Báo cáo (Google Drive)**:
  - Link nộp bài: [Google Drive SE121 - Thư mục Báo cáo Tiến độ](https://drive.google.com/drive/folders/1bczCzY-9eyE_PovDRjLZi7I5uljXtgx4?usp=sharing)
  - *(Bắt buộc đăng nhập bằng tài khoản email sinh viên trường `@uit.edu.vn`)*.

> [!WARNING]
> **HÀNH ĐỘNG KHẨN CẤP**: Thầy Kiệt thông báo **Nhóm 05** là một trong các nhóm (cùng nhóm 6 và 11) **chưa gửi đề cương** cho thầy. Nhóm cần ưu tiên hoàn thiện đề cương / Project Charter để gửi thầy duyệt sớm nhất có thể.

---

## 4. Bản chất nghiệp vụ Đề tài 119

Hệ thống tập trung vào 2 trụ cột cốt lõi của Kỹ thuật Phần mềm:

### 4.1. Phân hệ Quản lý Yêu cầu (Requirements Management)
- **Thu thập & Phân loại yêu cầu**: Quản lý Functional Requirements (FR), Non-Functional Requirements (NFR), User Stories, Use Cases.
- **Ma trận truy vết yêu cầu (Traceability Matrix)**: Liên kết yêu cầu $\leftrightarrow$ Thiết kế kiến trúc $\leftrightarrow$ Mã nguồn $\leftrightarrow$ Test Cases để kiểm soát phạm vi và tránh sót tính năng.
- **Quản lý phiên bản yêu cầu (Requirements Versioning)**: Theo dõi lịch sử thay đổi của từng yêu cầu.
- **Phân tích tác động thay đổi (Impact Analysis)**: Khi một yêu cầu thay đổi, cảnh báo các module/test case bị ảnh hưởng.
- **Trợ lý AI hỗ trợ yêu cầu (AI-Assisted)**: Phân tích độ mơ hồ (Ambiguity detection), phát hiện xung đột yêu cầu, gợi ý bổ sung yêu cầu thiếu.

### 4.2. Phân hệ Quản lý Chất lượng (Quality Assurance & Control)
- **Quản lý Test Case & Test Execution**: Tạo kịch bản kiểm thử, ghi nhận kết quả test (Pass/Fail/Blocked), tính độ bao phủ (Test Coverage).
- **Theo dõi lỗi (Bug / Defect Tracking)**: Vòng đời xử lý lỗi (Open $\rightarrow$ Assigned $\rightarrow$ In Progress $\rightarrow$ Resolved $\rightarrow$ Closed), phân cấp độ nghiêm trọng (Severity/Priority).
- **Đo lường chất lượng theo chuẩn (ISO/IEC 25010)**: Đánh giá các tiêu chí độ tin cậy (Reliability), hiệu năng (Performance), bảo mật (Security), khả năng bảo trì (Maintainability).
- **Trợ lý AI hỗ trợ QA**: Tự động sinh Test Case từ User Story / SRS, gợi ý kịch bản biên (Edge cases).

---

## 5. Chuẩn mực tài liệu hóa (Học hỏi từ Project Charter mẫu)

Dựa trên file tham khảo [`UIT.SE.66 - Project Charter (from another project).md`](./UIT.SE.66%20-%20Project%20Charter%20(from%20another%20project).md), đồ án này sẽ tuân thủ:
1. **Document Control**: Mỗi tài liệu chính thức đều có Document ID, Document Owner, Version History, Approvals và Acronyms List.
2. **Quản lý chất lượng & Kiểm thử**:
   - Unit Test cho Backend/Frontend với độ bao phủ (Coverage) $\ge 70\%$.
   - Tối đa 2 lỗi nhỏ khi nghiệm thu; không có lỗi crash hệ thống.
3. **Quy trình Git**: Git-Flow chuẩn (main $\rightarrow$ develop $\rightarrow$ feature/bugfix branches), commit message rõ ràng bằng tiếng Anh.
4. **Bộ Prompt Engineering**: Phải được ghi chép có hệ thống từ đầu (mục tiêu prompt, input, system prompt, output kết quả) để phục vụ mốc ngày 24/11/2026.

---

## 6. Cấu trúc thư mục (Directory Layout)

```
d:\Hoc\HK5\SE121 - Đồ án 1/
├── AGENTS.md                                                <-- File này (AI Context Hub)
├── UIT.SE.66 - Project Charter (from another project).md   <-- Charter mẫu tham khảo
├── charter/                                                 <-- Project Charter chính thức đề tài 119
├── reports/                                                 <-- Báo cáo tiến độ 2 tuần/lần (PDF & Markdown)
│   └── MAU_BAO_CAO_TIEN_DO.md                              <-- Mẫu báo cáo chuẩn của thầy Kiệt
├── project/                                                 <-- Toàn bộ mã nguồn sản phẩm
│   ├── backend/
│   ├── frontend/
│   └── database/
├── docs/                                                    <-- Báo cáo, SRS, Tài liệu kiến trúc
│   ├── srs/                                                 <-- Đặc tả yêu cầu phần mềm
│   ├── architecture/                                        <-- Thiết kế kiến trúc & CSDL
│   └── prompts/                                             <-- Bộ sưu tập Prompt Engineering đã dùng
└── presentations/                                           <-- Slide báo cáo & Video thuyết minh
```

---

## 7. Chỉ thị dành cho AI Agents khi làm việc trong SE121

1. **Tuân thủ lịch trình**: Luôn kiểm tra ngày hiện tại và mốc deadline gần nhất trong bảng Timeline để ưu tiên giải quyết công việc phù hợp.
2. **Kỷ luật phân chia công việc**: Mọi kế hoạch hoặc chia module công việc phải phân công rõ ràng cho 2 thành viên **Quốc Hướng** và **Đức Huy**.
3. **Chủ động lưu vết Prompt**: Bất cứ khi nào AI hỗ trợ sinh prompt phân tích yêu cầu, sinh test case, hoặc viết code, hãy tự động định dạng và nhắc nhở lưu vào thư mục [`docs/prompts/`](./docs/prompts/) để phục vụ báo cáo ngày 24/11.
4. **Hỗ trợ Báo cáo tiến độ định kỳ (2 tuần/lần)**:
   - Vào cuối mỗi chu kỳ 2 tuần (Chủ nhật), chủ động hỗ trợ người dùng tổng hợp nhanh các công việc đã hoàn thành, kế hoạch 2 tuần tiếp theo và các khó khăn vào mẫu [`reports/MAU_BAO_CAO_TIEN_DO.md`](./reports/MAU_BAO_CAO_TIEN_DO.md).
   - Nhắc nhở người dùng xuất file **PDF** theo định dạng `Nhom<Số Nhóm>_<YYYYMMDD>.pdf` và upload lên [thư mục Google Drive của GVHD](https://drive.google.com/drive/folders/1bczCzY-9eyE_PovDRjLZi7I5uljXtgx4?usp=sharing).
5. **Vẽ sơ đồ**: Mọi sơ đồ phân tích yêu cầu, sơ đồ quan hệ, ma trận truy vết phải sử dụng cú pháp **Mermaid.js**.
6. **Ngôn ngữ**: Tài liệu học thuật, báo cáo, giải thích: **Tiếng Việt**. Code, comment, commit: **Tiếng Anh**.
7. **Nguồn tóm tắt đề cương**: Trước khi lập kế hoạch, phân tích phạm vi hoặc phân công sprint, đọc [`Noi Dung.md`](./Noi%20Dung.md). File này ghi nhận phạm vi và lịch đã chốt trong đề cương: không có RAG/AI trong Đồ án 1; demo dùng Vercel (frontend), Render (backend) và Supabase (PostgreSQL); lịch thực hiện 07/09/2026 - 26/12/2026.
