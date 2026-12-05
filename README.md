# ReqQuality — Quản lý yêu cầu và chất lượng dự án phần mềm

[![CI](https://github.com/thqhuong/ReqQuality/actions/workflows/ci.yml/badge.svg)](https://github.com/thqhuong/ReqQuality/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/Node.js-22.x-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.x-ea2849.svg)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-19.x-61dafb.svg)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748.svg)](https://www.prisma.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**SE121 · Đồ án 1 · Đề tài 119 · Nhóm 05 · UIT–VNUHCM**

GVHD: ThS. Võ Tuấn Kiệt · Thời gian chính thức: **07/09–26/12/2026**.

> **Timeline hiệu chỉnh 27/09/2026:** Báo cáo ngày 27/09 là báo cáo lần 1 của Sprint 1 (14/09-27/09), chỉ phản ánh giai đoạn tìm hiểu. Sprint 2 bắt đầu 28/09. Sprint 8 diễn ra 21/12-26/12 để nghiệm thu và dự phòng.

> **Trạng thái hiện hành ngày 14/10/2026:** Lần 1 đã nộp theo xác nhận ngày 10/10; [bản submitted](reports/submitted%20%28important%29/my_version_27-9.pdf) là nguồn đã báo cáo. Người dùng xác nhận ngày 14/10 đã nộp [báo cáo lần 2 ngày 11/10](reports/Nhom05_20261011.pdf) đúng bộ bản đang lưu; giữ nguyên MD/DOCX/PDF. Ngày xác nhận không phải ngày thực nộp và việc đã nộp không xác nhận nghiệm thu kỹ thuật. Xem [trạng thái và lịch báo cáo](reports/README.md).

ReqQuality tập trung yêu cầu, baseline, ca kiểm thử, lượt thực thi và lỗi của nhóm phát triển phần mềm. Khi baseline thay đổi, các liên kết cần rà soát được hiển thị riêng với kết quả kiểm thử lịch sử. Dữ liệu được lưu qua REST API và PostgreSQL.

| Thành viên | Vai trò và trách nhiệm |
| --- | --- |
| **Trần Hữu Quốc Hướng — 24520644** | **Trưởng nhóm**; kiến trúc, tiến độ, quản lý yêu cầu/backlog, frontend, prompt engineering |
| **Nguyễn Lê Đức Huy — 24520680** | Đồng phát triển; dữ liệu, SQA, kiểm thử/lỗi, kiểm thử tích hợp và tài liệu |

Hai thành viên review chéo. Phạm vi/lịch chính thức ở [Noi Dung.md](Noi%20Dung.md). Trạng thái triển khai và nghiệm thu được theo dõi tại [kế hoạch cải tổ](docs/REQQUALITY_IMPLEMENTATION_PLAN.md); không suy ra trạng thái nộp báo cáo từ file có sẵn.

## Cách thức làm việc và Báo cáo tiến độ định kỳ

Theo quy định làm việc chính thức từ GVHD ThS. Võ Tuấn Kiệt:

- **Tần suất & Thời hạn**: Cứ mỗi **hai tuần**, vào **cuối ngày Chủ nhật**, nhóm nộp báo cáo tiến độ cho thầy theo mẫu đính kèm. Hạn cuối riêng **26/12/2026 (Thứ Bảy)** đã được người dùng xác nhận ngày 14/10; báo cáo kế tiếp theo lịch là **25/10/2026**.
- **Nội dung báo cáo**: Tổng kết ngắn gọn những gì đã làm trong 2 tuần qua và dự định làm trong 2 tuần kế tiếp. Nếu có khó khăn/vướng mắc gì thì cũng báo cáo luôn.
- **Định dạng & Đặt tên file**: Chuyển file báo cáo thành định dạng **PDF**, đặt tên theo format `Nhom<Số Nhóm>_<Ngày Báo Cáo>.pdf` (với nhóm là `Nhom05_YYYYMMDD.pdf`, ví dụ: `Nhom05_20260913.pdf`).
- **Thư mục upload báo cáo**: Upload vào [Google Drive SE121 - Báo cáo Tiến độ](https://drive.google.com/drive/folders/1bczCzY-9eyE_PovDRjLZi7I5uljXtgx4?usp=sharing) (sử dụng tài khoản email sinh viên của trường `@uit.edu.vn`).
- **Tài liệu & Mẫu báo cáo**: Dùng [DOCX submitted lần 1](reports/submitted%20%28important%29/my_version_27-9.docx) làm chuẩn hình thức; [mẫu Markdown](reports/MAU_BAO_CAO_TIEN_DO.md) hỗ trợ soạn nội dung. Xem [chuẩn định dạng](reports/REPORT_FORMAT_STANDARD.md) và [hướng dẫn báo cáo](reports/README.md).

## Kiến trúc và luồng chính

```mermaid
flowchart LR
    UI["React + TypeScript<br/>Vite / React Router / TanStack Query"] -->|JWT + REST| API["NestJS API<br/>Quyền theo membership của project"]
    API -->|Prisma 6| DB[(PostgreSQL 15)]
    R["Requirement + baseline"] --> L["Liên kết cần rà soát"]
    L --> T["Test Case"]
    T --> E["Test Execution + snapshots"]
    E --> D["Defect"]
    D --> RT["Execution retest mới"]
```

- Project/thành viên, FR/NFR/User Story, phiên bản và duyệt baseline.
- Test Plan/Test Case, quan hệ nhiều–nhiều với yêu cầu, rà soát và thực thi.
- Lỗi phát hiện từ test hoặc thủ công; phân công, resolve, retest và lịch sử.
- Truy vết, dashboard, thông báo trong ứng dụng, CSV và chế độ in báo cáo.
- Không có AI/RAG, tích hợp Git/CI/CD, coverage dashboard hay Quality Gate trong sản phẩm Đồ án 1. Coverage bên dưới dùng để kiểm thử chính mã nguồn ReqQuality.

## Chạy local bằng npm

Cần **Node.js 22** (`.nvmrc` đặt `22.17.0`, `engines.node: "22.x"`), npm và **PostgreSQL 15**. Chạy các lệnh từ thư mục môn học. Tạo database trống dành riêng cho ReqQuality; không dùng database chứa dữ liệu cần giữ của hệ thống khác. Bảng phiên bản đã chốt xem tại [TECH_STACK.md](docs/architecture/TECH_STACK.md).

Backend, terminal thứ nhất:

```powershell
Set-Location project/backend
npm ci
Copy-Item .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET, CORS_ORIGIN, PORT.
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
npm run start:dev
```

`.env` backend cần `DATABASE_URL` trỏ đúng database, `JWT_SECRET` ít nhất 32 ký tự, `CORS_ORIGIN=http://localhost:5173`, `PORT=4000`. `migrate deploy` áp dụng migration đã lưu trong Git; không dùng `db push` thay thế lịch sử migration. Seed dành cho dữ liệu mẫu phát triển, không tự chạy trên dịch vụ public.

Frontend, terminal thứ hai từ thư mục môn học:

```powershell
Set-Location project/frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Mở [ứng dụng local](http://localhost:5173); API tại [health endpoint](http://localhost:4000/api/v1/health). Frontend đọc `VITE_API_BASE_URL=http://localhost:4000/api/v1` khi khởi động/build. Đổi cổng API cần sửa biến và khởi động lại Vite.

Có thể chỉ chạy PostgreSQL bằng `docker compose up -d postgres` trong `project`, rồi dùng npm cho hai ứng dụng. Backend local khi đó dùng `postgresql://reqquality:reqquality_local_only@localhost:5433/reqquality?schema=public` theo cấu hình mặc định. Đây là thông tin local mẫu.

## Chạy toàn bộ bằng Docker

Cần Docker Engine/Docker Desktop đang hoạt động. Từ thư mục môn học:

```powershell
Set-Location project
docker compose config --quiet
docker compose up --build -d
docker compose --profile tools run --rm seed
docker compose ps
```

Mở [ứng dụng Docker](http://localhost:8080). Nginx phục vụ SPA và chuyển `/api/` tới backend. Database dùng volume `postgres_data`; dừng/chạy lại container không xóa dữ liệu. Backend chạy migration trước khi phục vụ; nếu lỗi, kiểm tra `docker compose logs backend`.

| Thành phần | Local npm | Docker Compose |
| --- | --- | --- |
| Frontend | `http://localhost:5173` | `http://localhost:8080` |
| API | `http://localhost:4000/api/v1` | `http://localhost:4000/api/v1` hoặc `/api/v1` qua nginx |
| PostgreSQL | Theo `DATABASE_URL` | `localhost:5433`; nội bộ Docker `postgres:5432` |

Có thể sao chép `project/.env.example` thành `project/.env` để đổi cổng. Chỉ chạy một backend trên cổng 4000 tại một thời điểm. `docker compose down` dừng dịch vụ và giữ volume.

## Tài khoản và kịch bản demo

Sau seed database phát triển, mật khẩu chung là **`ReqQuality123!`**:

| Email | Vai trò trong dự án thương mại điện tử |
| --- | --- |
| `pm@reqquality.local` | Project Manager |
| `dev@reqquality.local` | Developer |
| `tester@reqquality.local` | Tester |

Seed có yêu cầu, test, lỗi và project thứ hai để kiểm tra cách ly quyền. Dùng từng tài khoản đăng nhập; UI không có bộ đổi vai trò giả lập.

1. PM tạo yêu cầu, gửi duyệt rồi duyệt baseline.
2. Tester tạo/chọn test, liên kết yêu cầu và xác nhận rà soát.
3. PM lưu nháp phiên bản mới: baseline vẫn giữ nguyên. Sau khi PM duyệt mới, liên kết cần rà soát.
4. Tester rà soát, chạy FAIL và tạo lỗi với severity/priority thích hợp.
5. PM phân công Developer; Developer bắt đầu xử lý rồi chuyển RESOLVED.
6. Tester bắt đầu retest, tạo lượt thực thi mới: PASS đóng lỗi, FAIL mở lại, BLOCKED/SKIPPED giữ RETEST.
7. Kiểm tra ma trận, dashboard, lịch sử; refresh để xác minh dữ liệu tồn tại.

## Kiểm thử và mức kiểm chứng

Trong mỗi thư mục ứng dụng:

```powershell
# Backend (local unit-only khi chưa khởi động PostgreSQL kiểm thử)
npm run test:unit

# Backend (đầy đủ unit + PostgreSQL integration + coverage)
$env:TEST_DATABASE_URL = "postgresql://USER:PASSWORD@localhost:5433/reqquality_local_test?schema=public"
$env:DATABASE_URL = $env:TEST_DATABASE_URL
$env:REQUIRE_INTEGRATION_DB = "true"
npm run prisma:migrate
npm run build
npm run test:cov

# Frontend (build + coverage)
npm run build
npm run test:coverage
```

Kiểm thử tích hợp backend cần `TEST_DATABASE_URL` trỏ database riêng có tên kết thúc `_test`; xem lệnh migration/chạy trong [biên bản nghiệm thu](docs/sqa/IMPLEMENTATION_ACCEPTANCE.md). Khi chạy trên CI (`CI=true`) hoặc đặt `REQUIRE_INTEGRATION_DB=true`, việc thiếu hoặc không kết nối được `TEST_DATABASE_URL` sẽ làm quá trình kiểm thử **thất bại rõ ràng** thay vì tự động skip các suite tích hợp; chỉ chạy unit cục bộ dùng `npm run test:unit`. Kiểm tra đích database trước migration và không trỏ test vào database phát triển/demo. Gate coverage khi xuất bản là **≥70% lines, branches, statements và functions** theo cấu hình Jest; phải đối chiếu báo cáo thực tế.

[Biên bản công bố Git ngày 11/10/2026](docs/publication/VERIFICATION.md) ghi lần kiểm chứng mới trên clone sạch: 100 backend tests, 103 frontend tests và 2 kịch bản Chromium; Docker runtime NOT RUN, chưa có UAT hoặc nghiệm thu cloud. Các số liệu ngày 24/09 dưới đây giữ nguyên tư cách lịch sử.

**Đã kiểm chứng ngày 24/09/2026:**

| Phần | Kết quả | Coverage lines / branches |
| --- | --- | --- |
| Backend | 100/100 test: 78 unit + 22 API với PostgreSQL thực | 98,10% / 90,34% |
| Frontend | 103/103 test với Jest/React Testing Library | 94,74% / 88,03% |
| Trình duyệt Chromium | 2/2 kịch bản xuyên suốt qua API thật | Không cộng vào coverage unit |

Build frontend/backend thành công. Browser đã kiểm tra dữ liệu tồn tại sau refresh, luồng ba vai trò, thay baseline làm mất hiệu lực PASS cũ, CSV đúng bộ lọc, dialog/menu bằng bàn phím và màn hình 1440/1024/390px.

Chạy E2E trong `project/frontend` khi API, Vite và database kiểm thử riêng đã khởi động:

```powershell
npx playwright install chromium
npm run test:e2e
```

Mặc định E2E dùng `http://127.0.0.1:5173`, API `http://127.0.0.1:4000/api/v1` và tài khoản demo đã seed. Có thể đặt `E2E_BASE_URL`, `E2E_API_URL`, `E2E_DEMO_PASSWORD`. Khi kiểm tra xuất bản, dùng database mới riêng cho browser, migrate rồi seed hai lần để đối chiếu tính lặp an toàn; không dùng database demo hiện có. Luồng workflow tạo tài khoản/project thử nghiệm riêng và giữ dữ liệu để đối chiếu.

Tại lần cập nhật cấu hình 22/09/2026, `docker compose config --quiet` đã hợp lệ; chưa xác nhận build/run Docker hoặc triển khai cloud. Kết quả kiểm thử ứng dụng được cập nhật trong biên bản nghiệm thu theo log thực tế.

Số liệu 22–24/09 trên đây là bằng chứng lịch sử. Kiểm tra trước khi xuất bản phải chạy trên checkout sạch của cây commit; ghi kết quả mới với ngày và môi trường thực tế, không ghi đè ngày hoặc số liệu cũ.

## Demo cloud và tài liệu

Đã chuẩn bị [Render blueprint](render.yaml), [Vercel SPA config](project/frontend/vercel.json) và [hướng dẫn triển khai](docs/DEPLOYMENT.md). Đây là cấu hình để triển khai Vercel/Render/Supabase, không phải xác nhận dịch vụ đã đưa lên cloud.

| Tài liệu | Vai trò |
| --- | --- |
| [Kế hoạch cải tổ](docs/REQQUALITY_IMPLEMENTATION_PLAN.md) | Quyết định, checklist, phân công |
| [Chốt phiên bản Tech Stack](docs/architecture/TECH_STACK.md) | Phiên bản runtime, thư viện và container đã khóa |
| [API đã triển khai](docs/architecture/IMPLEMENTED_API.md) | Endpoint và hợp đồng frontend/backend |
| [Mô hình hiện hành](docs/architecture/IMPLEMENTATION_MODEL.md) | Domain, versioning, truy vết |
| [Nghiệm thu và SQA](docs/sqa/IMPLEMENTATION_ACCEPTANCE.md) | Tình huống, số liệu, bằng chứng kiểm thử |
| [Nhật ký prompt](docs/prompts/2026-09-22-implementation.md) | Mục tiêu, input, output, giới hạn kiểm chứng |

Cấu trúc chính: `project/frontend`, `project/backend` (schema/migration/seed ở `prisma`), `docs`, `charter`, `reports`, `presentations`. Các bản báo cáo nháp cũ được giữ tại `reports/archive/pre-publication-20261011/`; bản phân tích trước rà soát ở `docs/archive/sprint2-pre-review-20261010/`. Đây là các bản lưu có nguồn, không tự coi là snapshot Git theo ngày ghi trong nội dung; đọc ghi chú trước khi dùng thiết kế cũ.

Đồ án phục vụ học phần SE121 tại UIT–VNUHCM. Bản quyền thuộc Nhóm 05 (Trần Hữu Quốc Hướng và Nguyễn Lê Đức Huy).
