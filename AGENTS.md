# SE121 - Đồ án 1 (Capstone Project 1)

> **Tài liệu ngữ cảnh và chỉ dẫn dành cho AI Agents (Context & Agent Instructions)**
> **Cập nhật Snapshot: 05/12/2026 (Asia/Ho_Chi_Minh).**

## Hiện trạng, Sản phẩm & Lịch trình (05/12/2026)

- **Sản phẩm & Kho chính thức:** Hệ thống **ReqQuality** ([`thqhuong/ReqQuality`](https://github.com/thqhuong/ReqQuality), nhánh `develop` & `main` đã đồng bộ cuối Sprint 6) — `React + TypeScript + Vite/Tailwind`, `NestJS REST API`, `PostgreSQL/Prisma`; demo dự kiến **Vercel + Render + Supabase**. *(Lưu ý cứng: không đưa RAG/AI, GitHub CI dashboard hay code coverage thành tính năng sản phẩm; xem [`Noi Dung.md`](./Noi%20Dung.md)).*
- **Các đầu ra đi kèm:** Bộ Prompt Engineering Sprint 1–6 (`docs/prompts/`, `#39` v2.1), Báo cáo tiến độ định kỳ 2 tuần/lần (`Nhom05_YYYYMMDD.pdf`), Báo cáo tổng kết Đồ án 1 (bản thảo `v1.2`), Slide & Video thuyết minh.
- **Tiến độ mã nguồn & Báo cáo:**
  - Đã hợp nhất lên `develop`: PR `#50` (`#16`), PR `#38` (`#9`), PR `#51` (UI/UX), PR `#52` (`#3`, `#39`, `#42`), PR `#53` (`#43` & review `#42`), PR `#54` (`#17` kiểm chứng Req–TC), PR `#55` (`#40` Dashboard/Notif/Export). Bộ kiểm thử CI: Backend `138/138` (`98,92%` lines), Frontend `147/147` (`93,77%` lines), Docker E2E PASS.
  - **Báo cáo định kỳ:** Đợt 1–5 (`27/09`, `11/10`, `25/10`, `08/11`, `22/11`) đã nộp; Đợt 6 (`Nhom05_20261206.md/.docx/.pdf`) đã hoàn tất theo chuẩn, sẵn sàng upload lên Google Drive GVHD trước 23:59 `06/12`.
  - **GitHub Issues còn mở (Sprint 6–8):** Sprint 6 (`8/10` Done, còn `#41` của Đức Huy và `#44` chờ chốt sau `#41` + upload Đợt 6) · Sprint 7 (`#45`, `#46`, `#47`) · Sprint 8 (`#48`, `#49`).

| Mốc hạn | Giai đoạn / Issue | Việc cần hoàn tất |
| :---: | :--- | :--- |
| **06/12** | Chốt Sprint 6 (`#41`, `#44`) | Đức Huy hoàn tất `#41` (E2E + bảng SQA), review chéo & nộp Báo cáo Đợt 6 (`Nhom05_20261206.pdf`) lên Drive `@uit.edu.vn`. |
| **08/12** | Sprint 7 (`#45`) | Triển khai môi trường demo live trên **Vercel + Render + Supabase** và chạy checklist sau triển khai. |
| **20/12** | Chốt Sprint 7 (`#46`, `#47`) | UAT/kịch bản dự phòng local, hoàn thiện Slide, Video, HDSD & nộp Báo cáo Đợt 7 (`Nhom05_20261220.pdf`). |
| **26/12** | Kết thúc Sprint 8 (`#48`, `#49`) | Tự rà soát traceability, test hệ thống cuối, hoàn thiện Báo cáo cuối kỳ, đóng gói & nộp Đợt 8 (`Nhom05_20261226.pdf`). |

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
>
> 🤖 **Hệ thống Dual-Agent (Antigravity & OpenAI Codex):** Chi tiết phân nhiệm và quy thức cộng tác giữa Antigravity (Local Implementer) và OpenAI Codex (`gpt-6.1-sol` SQA Auditor) được quy định tại [CODEX.md](./CODEX.md).

---

## 2. Lộ trình thực hiện & Mốc thời gian (Timeline & Milestones)

### 2.1. Mốc tiền dự án

Các mốc dưới đây ghi lịch sử chuẩn bị và thiết lập ngữ cảnh; không tự dùng chúng làm bằng chứng hoàn thành hoặc nghiệm thu công việc của sprint.

| Ngày | Mốc | Trạng thái |
| :---: | :--- | :---: |
| **29/08/2026** | Tiếp nhận đề tài 119, tìm hiểu phạm vi tổng quan và định hướng từ GVHD. | `Hoàn thành` |
| **05/09/2026** | Lập kế hoạch ban đầu, soạn Project Charter và xác định phạm vi/mục tiêu/rủi ro. | `Hoàn thành` |
| **12/09/2026** | Thiết lập AI Agent Assistant, context rules và cấu trúc thư mục hỗ trợ dự án. | `Hoàn thành` |

### 2.2. Kế hoạch thực hiện chính thức theo đề cương

> [!IMPORTANT]
> **Nguồn chính thức:** [`charter/De Cuong DA1 - Nhom05.docx`](./charter/De%20Cuong%20DA1%20-%20Nhom05.docx). Thời gian thực hiện là **07/09/2026 - 26/12/2026**, gồm 8 sprint. Ngày 29/12/2026 không thuộc kế hoạch chính thức.

> **Hiệu chỉnh timeline ngày 27/09/2026:** Báo cáo ngày 27/09 là báo cáo tiến độ **lần 1**, tương ứng Sprint 1. Trong Sprint 1, nhóm mới thực hiện tìm hiểu và định hướng, chưa ghi nhận các đầu ra phân tích - thiết kế hoặc triển khai là đã hoàn thành. Sprint 2 bắt đầu ngày 28/09/2026.

> **Chuẩn báo cáo hiện hành:** Người dùng xác nhận bản thực tế đã nộp lần 1 ngày 10/10. Dùng [DOCX nguồn đã nộp](./reports/submitted%20%28important%29/my_version_27-9.docx) để kế thừa hình thức; chỉ thay nội dung cho từng kỳ. Xem [chuẩn định dạng](./reports/REPORT_FORMAT_STANDARD.md) và [trạng thái báo cáo](./reports/README.md). Các bản `Nhom05_20260927` cũ nằm trong `reports/archive/pre-publication-20261011/` và không thay bản đã nộp.

> **Mốc lịch:** Sprint 1 diễn ra từ **14/09 - 27/09/2026** và tập trung vào tìm hiểu đề tài. Khoảng 07/09 - 13/09 được xem là giai đoạn chuẩn bị, hoàn thiện và xin duyệt đề cương. Ngày 14/10 đang thuộc lịch Sprint 3 (**12/10 - 25/10**); báo cáo kế tiếp ngày **25/10**. Vị trí trong lịch không tự xác nhận công việc đã hoàn thành.

| Sprint | Thời gian | Trần Hữu Quốc Hướng | Nguyễn Lê Đức Huy |
| :---: | :---: | :--- | :--- |
| **1** | **14/09 - 27/09** | Nghiên cứu Requirements Engineering; xác định bài toán, mục tiêu, phạm vi; soạn đề cương và backlog sơ bộ. | Nghiên cứu SQA, ISO/IEC 25010, Test Plan/Test Case/Defect; đề xuất tiêu chí chất lượng. |
| **2** | **28/09 - 11/10** | Xây dựng User Story, Use Case và domain model cho Project, Requirement, Version. | Xây dựng ERD, luồng Test Plan/Test Case/Test Execution/Defect; rà soát truy vết. |
| **3** | **12/10 - 25/10** | Thiết kế frontend, quản lý project/thành viên/backlog; giao diện Project Manager. | Thiết kế backend/database, JWT/RBAC và API nền tảng cho project/thành viên. |
| **4** | **26/10 - 08/11** | Phát triển FR/NFR, User Story, Requirement Versioning và liên kết Requirement - Test Case. | Phát triển Test Plan/Test Case; chuẩn bị dữ liệu, kịch bản và quy tắc kiểm thử. |
| **5** | **09/11 - 22/11** | Phát triển Test Plan, Test Case và Test Execution; rà soát liên kết Requirement - Test Case. | Phát triển Defect/Bug Tracking và liên kết Test Case - Bug; chuẩn bị dữ liệu kiểm thử. |
| **6** | **23/11 - 06/12** | Hoàn thiện tích hợp luồng lõi, bộ prompt trước **24/11**, dashboard, thông báo, export và bản thảo trước **01/12**. | Kiểm thử tích hợp, tổng hợp chỉ số chất lượng và chuẩn bị nội dung báo cáo. |
| **7** | **07/12 - 20/12** | Triển khai demo trước **08/12**; hoàn thiện slide, video và tài liệu hướng dẫn. | UAT, xử lý lỗi và chuẩn bị kịch bản demo/dự phòng local. |
| **8** | **21/12 - 26/12** | Tự rà soát phạm vi/traceability, hoàn thiện báo cáo cuối kỳ và đóng gói sản phẩm. | Kiểm thử hệ thống cuối, xử lý defect còn lại và đối chiếu checklist nghiệm thu. |

> [!NOTE]
> Sprint 8 là sprint ngắn dành cho nghiệm thu cuối và dự phòng, kết thúc cùng mốc học phần ngày **26/12/2026**. Mỗi sprint kết thúc bằng việc tổng hợp tiến độ theo quy định báo cáo định kỳ.

---

## 3. Quy định Báo cáo Tiến độ Định kỳ (Bi-weekly Progress Reports)

Theo thông báo và quy định làm việc chính thức từ **ThS. Võ Tuấn Kiệt**:

- **Tần suất & Thời hạn**: Cứ mỗi **hai tuần**, vào **cuối ngày Chủ nhật**, các nhóm gửi báo cáo cho thầy theo mẫu đính kèm. Riêng hạn cuối **26/12/2026 (Thứ Bảy)** đã được người dùng xác nhận ngày 14/10; giữ mốc này cho Sprint 8.
- **Nội dung báo cáo** (ngắn gọn, súc tích theo mẫu [`reports/MAU_BAO_CAO_TIEN_DO.md`](./reports/MAU_BAO_CAO_TIEN_DO.md) và hướng dẫn tại [`reports/README.md`](./reports/README.md)):
  1. *Những gì đã làm trong 2 tuần qua*: Tổng kết ngắn gọn tiến độ, tài liệu, tính năng, kiến trúc đã hoàn thành.
  2. *Dự định làm trong 2 tuần kế tiếp*: Các mục tiêu cụ thể sẽ triển khai.
  3. *Khó khăn, vướng mắc (nếu có)*: Báo cáo luôn để GVHD kịp thời định hướng và tháo gỡ.
- **Định dạng & Quy ước đặt tên file bắt buộc**:
  - File báo cáo chuyển thành định dạng **PDF**.
  - Đặt tên theo format chuẩn: `Nhom<Số Nhóm>_<Ngày Báo Cáo>.pdf` (Ví dụ báo cáo của nhóm 2 vào ngày 13/09/2026 sẽ đặt tên là `Nhom02_20260913.pdf`; với **Nhóm 05** đặt tên là `Nhom05_<YYYYMMDD>.pdf`).
    *Ví dụ: Báo cáo lần 1 của Sprint 1 nộp ngày 27/09/2026 được đặt tên là `Nhom05_20260927.pdf`*.
- **Thư mục Upload Báo cáo (Google Drive)**:
  - Link nộp bài: [Google Drive SE121 - Thư mục Báo cáo Tiến độ](https://drive.google.com/drive/folders/1bczCzY-9eyE_PovDRjLZi7I5uljXtgx4?usp=sharing)
  - *(Bắt buộc đăng nhập bằng tài khoản email sinh viên trường `@uit.edu.vn`)*.

> **Trạng thái theo ghi nhận hiện hành:** Đề cương đã được GVHD duyệt theo hồ sơ nội bộ. Báo cáo lần 1 đã nộp theo xác nhận ngày 10/10; báo cáo lần 2 đã nộp đúng bản đang lưu theo xác nhận ngày 14/10. Trạng thái nộp không thay thế xác nhận review của hai thành viên hoặc nghiệm thu của GVHD.

---

## 4. Bản chất nghiệp vụ Đề tài 119

Hệ thống tập trung vào 2 trụ cột cốt lõi của Kỹ thuật Phần mềm. Phạm vi chính thức theo [Noi Dung.md](./Noi%20Dung.md); sản phẩm Đồ án 1 không có AI/RAG, tích hợp Git/CI/CD hoặc truy vết mã nguồn.

### 4.1. Phân hệ Quản lý Yêu cầu (Requirements Management)
- **Thu thập & Phân loại yêu cầu**: Quản lý Functional Requirements (FR), Non-Functional Requirements (NFR), User Stories, Use Cases.
- **Ma trận truy vết yêu cầu (Traceability Matrix)**: Liên kết `Requirement → Test Case → Bug`; execution giữ bằng chứng của phiên bản yêu cầu đã kiểm thử.
- **Quản lý phiên bản yêu cầu (Requirements Versioning)**: Theo dõi lịch sử thay đổi của từng yêu cầu.
- **Rà soát tác động thay đổi**: Khi baseline yêu cầu mới được duyệt, đánh dấu các liên kết Test Case cần rà soát; bản nháp không thay baseline đang có hiệu lực.

### 4.2. Phân hệ Quản lý Chất lượng (Quality Assurance & Control)
- **Quản lý Test Case & Test Execution**: Tạo kịch bản kiểm thử, ghi nhận kết quả test (Pass/Fail/Blocked), tính độ bao phủ (Test Coverage).
- **Theo dõi lỗi (Bug / Defect Tracking)**: Quản lý nguồn phát hiện, phân công, xử lý, retest và đóng/mở lại lỗi theo quyền Project Manager, Developer, Tester; phân cấp Severity/Priority.
- **Dashboard chất lượng và tiến độ**: Hiển thị coverage liên kết, kết quả execution và lỗi; nghiên cứu ISO/IEC 25010 phục vụ lựa chọn tiêu chí, không tự coi dashboard là điểm hoặc chứng nhận ISO.

---

## 5. Chuẩn mực tài liệu hóa (Học hỏi từ Project Charter mẫu)

Dựa trên file tham khảo [`UIT.SE.66 - Project Charter (from another project).md`](./UIT.SE.66%20-%20Project%20Charter%20%28from%20another%20project%29.md), đồ án này sẽ tuân thủ:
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

> **Bàn giao 20/09/2026:** Khi làm việc trong workspace HK5, tham khảo `../ToDo20-9.md` nếu có. Đây là tài liệu ngoài Git repo SE121, chứa checklist, giới hạn kiểm chứng, định hướng UI, prompt Figma và bàn giao có ngày; checkout riêng repo không có file này. Đối chiếu trạng thái mới và dùng `Noi Dung.md` làm nguồn phạm vi chính thức.

1. **Tuân thủ lịch trình**: Luôn kiểm tra ngày hiện tại và mốc deadline gần nhất trong bảng Timeline để ưu tiên giải quyết công việc phù hợp.
2. **Kỷ luật phân chia công việc**: Mọi kế hoạch hoặc chia module công việc phải phân công rõ ràng cho 2 thành viên **Quốc Hướng** và **Đức Huy**.
3. **Chủ động lưu vết Prompt**: Bất cứ khi nào AI hỗ trợ sinh prompt phân tích yêu cầu, sinh test case, hoặc viết code, hãy tự động định dạng và nhắc nhở lưu vào thư mục [`docs/prompts/`](./docs/prompts/) để phục vụ báo cáo ngày 24/11.
4. **Hỗ trợ Báo cáo tiến độ định kỳ (2 tuần/lần)**:
   - Vào cuối mỗi chu kỳ 2 tuần (Chủ nhật), chủ động hỗ trợ người dùng tổng hợp nhanh các công việc đã hoàn thành, kế hoạch 2 tuần tiếp theo và các khó khăn vào mẫu [`reports/MAU_BAO_CAO_TIEN_DO.md`](./reports/MAU_BAO_CAO_TIEN_DO.md).
   - Nhắc nhở người dùng xuất file **PDF** theo định dạng `Nhom<Số Nhóm>_<YYYYMMDD>.pdf` và upload lên [thư mục Google Drive của GVHD](https://drive.google.com/drive/folders/1bczCzY-9eyE_PovDRjLZi7I5uljXtgx4?usp=sharing).
5. **Vẽ sơ đồ**: Mọi sơ đồ phân tích yêu cầu, sơ đồ quan hệ, ma trận truy vết phải sử dụng cú pháp **Mermaid.js**.
6. **Ngôn ngữ**: Tài liệu học thuật, báo cáo, giải thích: **Tiếng Việt**. Code, comment, commit: **Tiếng Anh**. Báo cáo và mô tả tiến độ viết từ góc nhìn nhóm hoặc thành viên phụ trách ("nhóm đã thực hiện", "Quốc Hướng đã hoàn thiện"), không nêu công cụ hỗ trợ làm chủ thể. Giữ đúng số liệu và trạng thái review/nộp; nhật ký prompt ghi riêng theo mục 3.
7. **Nguồn tóm tắt đề cương**: Trước khi lập kế hoạch, phân tích phạm vi hoặc phân công sprint, đọc [`Noi Dung.md`](./Noi%20Dung.md). File này ghi nhận phạm vi và lịch đã chốt trong đề cương: không có RAG/AI trong Đồ án 1; demo dùng Vercel (frontend), Render (backend) và Supabase (PostgreSQL); lịch thực hiện 07/09/2026 - 26/12/2026.
