# ReqQuality — Hướng dẫn chạy demo và triển khai

> Mã: `DOC-DEPLOY-01` · Cập nhật: 27/12/2026 · Chủ trì: Quốc Hướng; review: Đức Huy.
> Trạng thái: **Đã triển khai & kiểm chứng live** cho Issue `#45` trên **Vercel + Render + Supabase** (`07–13/12/2026`). Frontend: `https://req-quality.vercel.app` · Backend API: `https://reqquality-api.onrender.com/api/v1` (Health: `https://reqquality-api.onrender.com/api/v1/health`).

## 1. Local và Docker

Hướng dẫn đầy đủ ở [README](../README.md). Compose đặt trong `project/docker-compose.yml`: PostgreSQL 15 (5433), backend (4000), nginx/frontend (8080). PostgreSQL chỉ lắng nghe localhost trên host. Seed chạy thủ công qua profile `tools`, không đi cùng lần khởi động thông thường.

Backend Docker dùng Node 22, OpenSSL và Prisma 6; tạo Prisma Client và build trong image, bỏ devDependencies khỏi runtime. Prisma CLI nằm trong runtime để chạy `migrate deploy`. Nginx fallback về `index.html` cho deep link và chuyển `/api/` tới backend.

Quy trình kiểm chứng build/runtime, seed lặp, nginx, trình duyệt và cleanup tài nguyên riêng: [Issue #6 — Docker runtime](sqa/ISSUE_6_DOCKER_RUNTIME.md). Các ghi nhận local có ngày bên dưới giữ nguyên theo môi trường đã kiểm tra.

### Bản local đã kiểm chứng trên máy HK5

Do Docker Engine chưa chạy, phiên triển khai dùng PostgreSQL 15.19 tại `D:\Hoc\HK5\.local\reqquality`, lắng nghe `127.0.0.1:54329`. Dữ liệu đã khởi tạo ở `data`; kết nối và JWT secret nằm trong `.env` backend bị Git bỏ qua. Database `reqquality` dành cho demo, `reqquality_test` dành cho integration. Không ghi đè `.env` này bằng file mẫu khi tiếp tục dùng bản local.

Nếu các tiến trình dừng, mở ba terminal và chạy lần lượt:

```powershell
# Terminal 1: existing local database; no initialization/reset needed.
& 'D:\Hoc\HK5\.local\reqquality\pgsql\bin\postgres.exe' -D 'D:\Hoc\HK5\.local\reqquality\data' -h 127.0.0.1 -p 54329
```

```powershell
# Terminal 2: from the course directory, after a successful backend build.
Set-Location project/backend
node dist/main.js
```

```powershell
# Terminal 3: from the course directory.
Set-Location project/frontend
node node_modules/vite/bin/vite.js --host 127.0.0.1
```

Mở `http://127.0.0.1:5173`. Health API ở `http://127.0.0.1:4000/api/v1/health`. Các tiến trình chạy tới khi đóng terminal; không khởi động thêm bản thứ hai khi cổng đang được sử dụng. Máy khác dùng quy trình PostgreSQL/npm hoặc Docker trong README, không sao chép mật khẩu/secret local.

## 2. Supabase PostgreSQL

Tạo database demo riêng. ReqQuality dùng JWT/RBAC của backend, không dùng Supabase Auth. Chỉ backend có quyền truy cập database; frontend không nhận mật khẩu hoặc service role key.

Lấy chuỗi kết nối **session mode cổng 5432** trong Connect của Supabase; có thể dùng kết nối trực tiếp khi mạng hỗ trợ. Backend hiện dùng một `DATABASE_URL` cho runtime và migration, vì vậy không đặt transaction pooler 6543 vào biến này. [Hướng dẫn Supabase cho Prisma](https://supabase.com/docs/guides/database/prisma) mô tả session connection cho ứng dụng server và migration.

Ví dụ cấu trúc, phải thay bằng giá trị trong dashboard; không commit chuỗi thật:

```text
postgresql://USER.PROJECT_REF:PASSWORD@SESSION_HOST:5432/postgres?sslmode=require&schema=public
```

Nếu chỉ sử dụng Prisma, tắt Supabase Data API để không tạo đường truy cập bảng ngoài NestJS. Tùy chỉnh quyền database theo hướng dẫn Supabase; không mở quyền bảng ứng dụng cho `anon`/`authenticated`. Mật khẩu có ký tự đặc biệt phải URL-encode.

## 3. Render backend

Import repository môn học bằng Blueprint `render.yaml`. File giả định root Git là thư mục `SE121 - Đồ án 1`; nếu repository bao trùm HK5, điều chỉnh đường dẫn Dockerfile/context theo thư mục môn học.

| Biến | Giá trị |
| --- | --- |
| `DATABASE_URL` | Chuỗi Supabase session/direct như trên, lưu dưới dạng secret |
| `JWT_SECRET` | Secret ngẫu nhiên ít nhất 32 ký tự; Blueprint tạo giá trị |
| `CORS_ORIGIN` | Origin Vercel thật, ví dụ `https://APP.vercel.app`, không có dấu `/` cuối |
| `NODE_ENV` | `production` |
| `PORT` | `4000` |

Container chạy `prisma migrate deploy` trước `node dist/main.js`, nên migration thất bại chặn khởi động. Cách này dùng được với cấu hình demo free; lệnh pre-deploy của Render chỉ hỗ trợ dịch vụ trả phí theo [tài liệu deploy Render](https://render.com/docs/deploys). Cấu hình Docker/context/health theo [Blueprint reference](https://render.com/docs/blueprint-spec).

Kiểm tra `/api/v1/health` thành công và log migration. Seed không tự chạy. Demo public nên đăng ký tài khoản riêng; nếu cần dữ liệu mẫu, chạy seed từ máy phát triển với URL database demo đã chọn rõ ràng, sau đó thay thông tin đăng nhập demo hoặc giới hạn truy cập. Không dùng database dữ liệu thật để chạy seed.

## 4. Vercel frontend

Chọn Root Directory `project/frontend`, framework Vite, build `npm run build`, output `dist`, Node.js 22. Đặt `VITE_API_BASE_URL=https://API.onrender.com/api/v1` bằng domain thật. Biến đóng vào bundle khi build; đổi API URL cần redeploy frontend. [Tài liệu Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite).

`vercel.json` rewrite deep link về SPA. API gọi trực tiếp Render nên không dùng `/api/v1` tương đối trong bản Vercel; cấu hình tương đối dành cho nginx Docker. Đặt `CORS_ORIGIN` backend khớp domain; preview khác origin cần thêm origin backend trước khi kiểm tra.

## 5. Checklist sau triển khai (Đã kiểm chứng ngày 13/12/2026)

- [x] Migration hoàn tất (`2` migrations trên Supabase PostgreSQL Singapore, Session pooler cổng `5432`), health API `GET https://reqquality-api.onrender.com/api/v1/health` trả `HTTP 200` (`{"status":"ok"}`). *(Lưu ý gói Render Free có thể ngủ sau 15 phút không truy cập và mất ~20–30 giây cold-start ở request đầu tiên).*
- [x] Đăng nhập hoạt động với 3 tài khoản mẫu đã seed (`pm@reqquality.local`, `dev@reqquality.local`, `tester@reqquality.local`), JWT & CORS (`https://req-quality.vercel.app`) hoạt động bình thường (`0` lỗi console).
- [x] Mở trực tiếp URL `/register`, `/login` và `/projects/<id>/requirements` rồi tải lại trang (F5) đều trả `HTTP 200`, không bị 404.
- [x] Tạo/seed dữ liệu `ECOMM` (6 yêu cầu, 12 ca kiểm thử, 4 lỗi) và `PRIVATE` thành công; tải lại trang giữ nguyên dữ liệu trên Supabase.
- [x] Đổi ID sang dự án `PRIVATE` bằng tài khoản Developer (`dev@reqquality.local`) bị từ chối `HTTP 403` (`"Bạn không có quyền thực hiện thao tác trong dự án này."`), không rò rỉ dữ liệu.
- [x] Kiểm chứng thông báo thay đổi baseline (`ECOMM-REQ-001` v2), ma trận truy vết và danh sách lỗi của `ECOMM` trên tài khoản Tester & Developer.
- [x] Dashboard (`83.3%` coverage, `62.5%` pass rate, `3` open defects, `3` suspect links) và xuất báo cáo `CSV` (`text/csv; charset=utf-8` đọc đúng tiếng Việt) / `HTML` (`HTTP 200`) hoạt động đúng.
- [x] Đã ghi nhận URL live (`https://req-quality.vercel.app`, `https://reqquality-api.onrender.com`) và kết quả kiểm chứng vào `docs/DEPLOYMENT.md` & Issue `#45` (phần UAT mở rộng trên cloud tiếp tục trong Issue `#46`).

Khi lỗi: đối chiếu URL API/origin, health/log backend rồi database/migration. Không sửa migration bằng reset/xóa database có dữ liệu cần giữ. Database prototype cũ khác schema cần database phát triển mới; giữ bản cũ để đối chiếu.

## 6. Dữ liệu mẫu (Seed Data) mở rộng cho demo đa kịch bản (`#61`)

Script seed tại `project/backend/prisma/seed.ts` hỗ trợ khởi tạo an toàn và lặp lại (idempotent) 5 tài khoản mẫu cùng 4 dự án demo. Mỗi dự án mẫu đều gắn tiền tố `[ReqQuality demo v1]` (`DEMO_MARKER`) ở trường `description`. Nếu mã dự án (`ECOMM`, `PRIVATE`, `FINPAY`, `LEGACY`) đã tồn tại và **không** mang tiền tố này, script sẽ dừng và báo lỗi thay vì ghi đè dữ liệu không phải demo; nếu đã là dữ liệu mẫu thì script giữ nguyên bản ghi và mật khẩu hiện có.

### 6.1. Danh sách tài khoản mẫu

Tất cả tài khoản mẫu sử dụng mật khẩu từ biến môi trường `DEMO_PASSWORD` (mặc định `ReqQuality123!`).

| Email | Tên hiển thị | Vai trò chính | Dự án tham gia |
| --- | --- | --- | --- |
| `pm@reqquality.local` | Quốc Hướng · Project Manager | `PROJECT_MANAGER` | `ECOMM`, `PRIVATE`, `FINPAY`, `LEGACY` |
| `dev@reqquality.local` | Developer Demo | `DEVELOPER` | `ECOMM`, `FINPAY`, `LEGACY` |
| `tester@reqquality.local` | Đức Huy · Tester | `TESTER` | `ECOMM`, `FINPAY`, `LEGACY` |
| `dev2@reqquality.local` | Minh Khôi · Developer | `DEVELOPER` | `FINPAY` |
| `qa2@reqquality.local` | Lan Anh · Tester | `TESTER` | `FINPAY` |

### 6.2. Danh sách dự án mẫu

| Mã dự án | Trạng thái | Thành viên | Quy mô dữ liệu & kịch bản demo |
| --- | --- | --- | --- |
| `ECOMM` | `ACTIVE` | PM, Dev, Tester | **Bảo toàn dữ liệu chuẩn CI/E2E:** 6 yêu cầu (`5/6` có test liên kết, `ECOMM-REQ-003`), 1 kế hoạch, 12 ca kiểm thử, 4 lỗi, 1 thông báo thay đổi baseline `ECOMM-REQ-001` v2 cho Tester. |
| `PRIVATE` | `ACTIVE` | Chỉ PM | Dự án rỗng kiểm tra cô lập quyền RBAC (`HTTP 403` với Developer/Tester). |
| `FINPAY` | `ACTIVE` | PM, Dev, Dev2, Tester, QA2 | **Dự án demo đa kịch bản:** 24 yêu cầu (phân trang > 20 mục, đủ 3 loại, 3 ưu tiên, 6 trạng thái, 2 yêu cầu `UNDER_REVIEW`, 2 yêu cầu có bản nháp/chờ duyệt `v2` cho Version Diff, 1 yêu cầu duyệt baseline `v2` gây `NEEDS_REVIEW`), 4 kế hoạch kiểm thử (`COMPLETED`, `ACTIVE`, `PLANNING`, `ARCHIVED`), 24 ca kiểm thử (có ca orphan, multi-link, `DRAFT`, `DEPRECATED`, `revision = 2` kèm lịch sử thực thi rev 1 & rev 2), lịch sử thực thi đủ 4 kết quả, 10 lỗi đủ 5 mức nghiêm trọng / 3 ưu tiên / 8 trạng thái / 2 nguồn (có lỗi `RESOLVED` chưa gắn `verificationTestCaseId`, lỗi `REOPENED` và `REJECTED`, có `CLOSED` để tính MTTR), cùng thông báo đã đọc/chưa đọc cho cả 3 vai trò. |
| `LEGACY` | `ARCHIVED` | PM, Dev, Tester | **Dự án mẫu chỉ đọc:** 2 yêu cầu (`VERIFIED`, `DEPRECATED`), 1 kế hoạch `ARCHIVED`, 2 ca kiểm thử, 2 lượt thực thi `PASSED`, 1 lỗi `CLOSED`; dùng để demo banner chỉ đọc và khóa thao tác ghi trên giao diện lẫn API. |

### 6.3. Cách chạy seed an toàn

```powershell
Set-Location project/backend
npm run prisma:seed
```

- Chỉ chạy trên database demo hoặc test đã chọn rõ ràng (`DATABASE_URL`). Không chạy seed lên database dữ liệu thật.
- Có thể chạy lặp lại `npm run prisma:seed` nhiều lần: script dùng `upsert` với `update: {}` cho người dùng và bỏ qua dự án demo đã tồn tại, bảo đảm không tạo trùng bản ghi, không đổi mật khẩu hay `updatedAt`.
- Sau khi sửa mật khẩu demo bằng tay hoặc dùng môi trường demo công khai, hãy đặt `DEMO_PASSWORD` riêng trước khi seed hoặc giới hạn quyền truy cập.
