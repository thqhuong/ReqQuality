<h1 align="center"><img src="project/frontend/public/favicon.svg" width="30" alt=""> ReqQuality</h1>

<p align="center">
  <strong>Quản lý yêu cầu và chất lượng dự án phần mềm</strong><br>
  Theo dõi từng yêu cầu từ phiên bản được duyệt đến ca kiểm thử, kết quả và lỗi liên quan.
</p>

<p align="center">
  <a href="https://req-quality.vercel.app/login"><strong>Mở bản demo ↗</strong></a> ·
  <a href="#demo-finpay">Thử với FINPAY</a> ·
  <a href="#docker">Chạy bằng Docker</a> ·
  <a href="https://reqquality-api.onrender.com/api/docs">Swagger API</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/overview-dark.png">
  <img src="docs/readme/overview-light.png" width="100%" alt="Tổng quan FINPAY với độ bao phủ yêu cầu, tỷ lệ kiểm thử đạt, lỗi đang xử lý và hai liên kết cần rà soát">
</picture>

**SE121 · Nhóm 05** · Bản demo đã chốt tính năng tại [`se121-freeze`](https://github.com/thqhuong/ReqQuality/tree/se121-freeze) ([`59a74ec`](https://github.com/thqhuong/ReqQuality/commit/59a74eca2c5d187e9cdd4aa319d7e566b5f5630e)). [Kết quả kiểm thử](#kiểm-thử) · [Tài liệu](#tài-liệu)

## Demo FINPAY

**Khi hạn mức chuyển tiền giảm từ 20 xuống 15 triệu đồng mỗi ngày, những ca kiểm thử nào cần chạy lại?**

1. [Đăng nhập](https://req-quality.vercel.app/login) bằng `tester@reqquality.local` với mật khẩu mẫu `ReqQuality123!`. Chọn **FINPAY**.
2. Mở **Ma trận truy vết**, tìm `FINPAY-REQ-003`. Phiên bản v2 đã được duyệt. Cả `FINPAY-TC-003` và `FINPAY-TC-004` đều hiện **Cần rà soát**.
3. Mở `FINPAY-TC-004`. Mục **Lịch sử thực thi** vẫn ghi **Đạt** ở v1 vì khi đó khách hàng được chuyển đúng 20 triệu đồng. Với hạn mức mới, ma trận hiển thị **Chưa chạy** cho v2.
4. Quay lại ma trận và tìm `FINPAY-REQ-002`. Ở đây v2 còn là bản nháp nên v1 vẫn là phiên bản có hiệu lực (baseline).

<details>
<summary>Xem ảnh ma trận khi lọc theo FINPAY-REQ-003</summary>

![Hai ca kiểm thử cần rà soát sau khi hạn mức thay đổi](docs/readme/matrix.png)

</details>

> [!TIP]
> Lần đăng nhập đầu có thể mất vài chục giây khi Render khởi động lại. Có thể [kiểm tra API](https://reqquality-api.onrender.com/api/v1/health) trước buổi demo. Dữ liệu trên bản web được dùng chung. Hãy dùng [Docker](#docker) nếu muốn sửa yêu cầu hoặc thử đóng và mở lại lỗi.

## Ba vai trò trong dự án

| Vai trò | Tài khoản mẫu | Thao tác chính |
| --- | --- | --- |
| Quản lý dự án | `pm@reqquality.local` | Quản lý thành viên, duyệt phiên bản yêu cầu, phân công xử lý lỗi. |
| Lập trình viên | `dev@reqquality.local` | Soạn và gửi duyệt yêu cầu, nhận lỗi được giao, ghi lại cách sửa. |
| Kiểm thử viên | `tester@reqquality.local` | Lập kế hoạch, liên kết ca kiểm thử, ghi kết quả, báo lỗi và kiểm thử lại. |

Cả ba tài khoản dùng mật khẩu mẫu ở trên. Quyền truy cập phụ thuộc vào dự án. Ngoài **FINPAY**, [bộ dữ liệu mẫu](docs/DEPLOYMENT.md) còn có **ECOMM** để thử luồng mua hàng, **LEGACY** để xem dự án đã lưu trữ và **PRIVATE** chỉ dành cho quản lý dự án.

Khi lập trình viên báo đã sửa lỗi, kiểm thử viên chọn ca kiểm thử phù hợp với baseline hiện hành và chạy lại. Kết quả **Đạt** đóng lỗi, **Không đạt** mở lại lỗi. Nếu bị chặn hoặc bỏ qua, lỗi vẫn chờ kiểm thử lại.

## Docker

Cần Git và Docker Desktop hoặc Docker Engine kèm Compose. Các lệnh dưới đây tải đúng mã nguồn đã chốt và khởi tạo dữ liệu mẫu.

```sh
git clone --branch se121-freeze --depth 1 https://github.com/thqhuong/ReqQuality.git
cd ReqQuality/project
docker compose up --build -d
docker compose --profile tools run --rm seed
```

Mở [ứng dụng tại localhost:8080](http://localhost:8080) và đăng nhập bằng tài khoản mẫu. Backend tự áp dụng migration trước khi nhận yêu cầu. Lệnh `seed` tạo dữ liệu mẫu lần đầu và giữ nguyên dự án mẫu đã có.

- Kiểm tra dịch vụ bằng `docker compose ps`, [API health](http://localhost:4000/api/v1/health) và [Swagger](http://localhost:4000/api/docs).
- Dừng bằng `docker compose down`. Dữ liệu PostgreSQL vẫn nằm trong volume. Dùng `docker compose up -d` để chạy lại.

<details>
<summary><strong>Chạy bằng Node.js 22 và PostgreSQL 15</strong></summary>

Dùng phiên bản Node.js trong [`.nvmrc`](.nvmrc). Mở hai terminal tại thư mục gốc của repo. Nếu chỉ cần PostgreSQL từ Docker, chạy `docker compose -f project/docker-compose.yml up -d postgres` để dùng cổng `5433`. Nếu đã chạy toàn bộ ứng dụng bằng Docker, hãy dừng các dịch vụ đó trước để giải phóng cổng `4000` rồi chỉ khởi động PostgreSQL.

**Backend** · Tạo `project/backend/.env` từ [mẫu backend](project/backend/.env.example) nếu chưa có. Đặt `DATABASE_URL` trỏ tới database phát triển riêng, `JWT_SECRET` là chuỗi ngẫu nhiên ít nhất 32 ký tự, `CORS_ORIGIN=http://localhost:5173` và `PORT=4000`.

```sh
cd project/backend
npm ci
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

**Frontend** · Kiểm tra `VITE_API_BASE_URL=http://localhost:4000/api/v1` theo [mẫu frontend](project/frontend/.env.example).

```sh
cd project/frontend
npm ci
npm run dev
```

Mở [localhost:5173](http://localhost:5173). Chỉ chạy seed trên cơ sở dữ liệu dành cho demo hoặc phát triển.

</details>

## Kiến trúc

```mermaid
flowchart LR
    web["React · TypeScript · Vite<br/>Vercel"] -->|REST + JWT| api["NestJS<br/>Render"]
    api -->|Prisma| db[("PostgreSQL<br/>Supabase")]
```

[Frontend](project/frontend) quản lý backlog gồm yêu cầu chức năng, yêu cầu phi chức năng và user story, đồng thời hiển thị ma trận truy vết và thông báo. [Backend](project/backend) kiểm tra quyền theo dự án và lưu phiên bản yêu cầu cùng từng lượt thực thi. Từ **Báo cáo**, người dùng có thể xuất CSV, tải HTML hoặc in thành PDF qua trình duyệt.

## Kiểm thử

| Phạm vi | Kết quả tại mốc chốt tính năng |
| --- | --- |
| [Backend và PostgreSQL](https://github.com/thqhuong/ReqQuality/actions/runs/52295880885/job/161730446640) | 141/141 bài kiểm thử đạt |
| [Frontend](https://github.com/thqhuong/ReqQuality/actions/runs/52295880885/job/161730446315) | 152/152 bài kiểm thử đạt |
| [Docker và Playwright](https://github.com/thqhuong/ReqQuality/actions/runs/52295146310) | Đạt trên [PR #65](https://github.com/thqhuong/ReqQuality/pull/65) trước khi hợp nhất vào `main` |

<details>
<summary>Chạy lại các bộ kiểm thử</summary>

Sau khi cài các gói npm và tạo Prisma Client như hướng dẫn trên, chạy từ thư mục gốc của repo.

```sh
npm --prefix project/backend run test:unit
npm --prefix project/frontend run test:coverage
```

Kiểm thử tích hợp cần PostgreSQL riêng với tên database kết thúc bằng `_test`. Trong một terminal mới, đặt `TEST_DATABASE_URL` cho database này, rồi chạy bằng PowerShell.

```powershell
Set-Location project/backend
$env:DATABASE_URL = $env:TEST_DATABASE_URL
$env:REQUIRE_INTEGRATION_DB = "true"
node scripts/ci-db-preflight.cjs --pre-migrate
if ($LASTEXITCODE -ne 0) { throw "Invalid test database" }
npm run prisma:migrate
if ($LASTEXITCODE -ne 0) { throw "Migration failed" }
node scripts/ci-db-preflight.cjs --post-migrate
if ($LASTEXITCODE -ne 0) { throw "Test database check failed" }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Backend build failed" }
npm run test:cov
```

Để kiểm tra từ đầu đến cuối với Docker và Chromium, dùng [quy trình Playwright](.github/workflows/docker-runtime.yml). [Script kiểm tra](project/scripts/verify-docker-runtime.mjs) tạo môi trường Compose riêng, khởi tạo dữ liệu mẫu và kiểm tra luồng đi qua Nginx.

</details>

## Tài liệu

| Nội dung | Tài liệu tham khảo |
| --- | --- |
| Nghiệp vụ | [Phạm vi đề tài](Noi%20Dung.md) · [Mô hình dữ liệu](docs/architecture/IMPLEMENTATION_MODEL.md) · [Truy vết và kiểm thử](docs/architecture/TRACEABILITY_MATRIX_AND_TEST_FLOW.md) |
| Kỹ thuật | [Công nghệ](docs/architecture/TECH_STACK.md) · [REST API](docs/architecture/IMPLEMENTED_API.md) · [Schema Prisma](project/backend/prisma/schema.prisma) · [Triển khai](docs/DEPLOYMENT.md) |
| Hồ sơ đồ án | [Báo cáo tiến độ](reports/README.md) · [Bộ prompt](docs/prompts/PROMPT_COLLECTION.md) · [Kiểm thử hệ thống cuối kỳ](https://github.com/thqhuong/ReqQuality/issues/49) |

## Nhóm thực hiện

**SE121 · Đồ án 1 · Đề tài 119 · Nhóm 05**<br>
Khoa Kỹ thuật Phần mềm, Trường Đại học Công nghệ Thông tin, ĐHQG-HCM<br>
Giảng viên hướng dẫn **ThS. Võ Tuấn Kiệt** · 07/09/2026 – 26/12/2026

| Thành viên | MSSV | Phụ trách |
| --- | --- | --- |
| Trần Hữu Quốc Hướng | `24520644` | Trưởng nhóm, kiến trúc, quản lý yêu cầu và giao diện |
| Nguyễn Lê Đức Huy | `24520680` | Dữ liệu, quản lý chất lượng, kiểm thử và tài liệu |

[Giấy phép MIT](LICENSE)
