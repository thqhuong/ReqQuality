# Kiểm chứng Docker runtime và demo dự phòng — Issue #6

| Kiểm soát tài liệu | Giá trị |
| --- | --- |
| Document ID | SQA-DOCKER-006 |
| Document Owner | Nguyễn Lê Đức Huy |
| Version | 1.0 — 12/11/2026 |
| Review chéo | Trần Hữu Quốc Hướng — chờ review |
| Trạng thái | Chuẩn bị kiểm chứng runtime; kết quả chỉ được xác nhận khi có log chạy |

## Phạm vi và môi trường

Kiểm tra Compose hiện hành trên `develop`: PostgreSQL 15, NestJS/Prisma trong image Node.js 22 và frontend tĩnh qua nginx. Docker Engine trên máy Windows hiện chưa được cài; workflow `Docker runtime verification` dùng Engine của runner Ubuntu 24.04 để kiểm chứng container thật. Đây là môi trường kiểm thử tạm thời, không xuất bản dịch vụ demo lên Internet. Kết quả trên Linux không xác nhận Docker Desktop đã hoạt động trên Windows.

Đức Huy phụ trách kiểm chứng backend, migration, seed và dữ liệu; Quốc Hướng review luồng frontend, deep link và phương án demo. Trạng thái review cần được xác nhận riêng.

## Chạy lại bộ kiểm chứng

Cần Docker Engine đang chạy với Linux containers, Docker Compose v2 có `up --wait`, Node.js 22 trở lên và Chromium của Playwright. Từ thư mục gốc repository:

```powershell
docker version
docker compose version
npm --prefix project/frontend ci
npm --prefix project/frontend exec -- playwright install --only-shell chromium
node project/scripts/verify-docker-runtime.mjs
```

Trên Ubuntu, cài thư viện trình duyệt bằng `cd project/frontend && npx playwright install --with-deps --only-shell chromium`. Trên GitHub, workflow chạy khi PR thay đổi mã nguồn hoặc có thể chạy thủ công sau khi workflow nằm trên nhánh mặc định. Bộ kiểm chứng đặt `E2E_SAME_ORIGIN=true` để buộc API của trình duyệt đi qua nginx; test deep link vẫn dùng được với cấu hình API riêng khi chạy local.

Script tự chọn ba cổng localhost còn trống, sinh mật khẩu/secret riêng và project name `reqquality-verify-<timestamp>-<random>`. Không đọc `.env` demo vào Compose. Trước migration, script kiểm tra database rỗng, tên database/user và volume đúng project của phiên kiểm chứng. Tài nguyên có nhãn project này phải chưa tồn tại trước khi chạy.

## Các bước và tiêu chí đạt

1. Docker client kết nối được Engine; build cả image backend runtime, frontend nginx và seed.
2. PostgreSQL healthy; kiểm tra database/volume trước khi backend tự chạy `prisma migrate deploy`. Danh sách migration đã hoàn tất phải khớp thư mục migration của commit đang kiểm tra.
3. Backend chạy dưới user `node`; API trực tiếp và health qua nginx trả thành công. `/api/v1/projects` không có JWT trả JSON 401; API không tồn tại trả JSON 404 thay vì HTML của SPA.
4. Seed lần đầu tạo dữ liệu mẫu. Sửa có chủ đích một tài khoản, một execution và một requirement version trong database kiểm thử; seed lần hai phải giữ toàn bộ 16 bảng, bao gồm số lượng, ID và SHA-256 của từng hàng đầy đủ. Không xuất dữ liệu tài khoản hay mật khẩu ra bằng chứng.
5. Playwright chạy qua cùng origin nginx: đăng nhập, điều hướng dữ liệu mẫu, CSV, mở trực tiếp deep link và refresh; ba vai trò thực hiện yêu cầu → baseline → test case → FAIL → defect → resolve → retest → đóng lỗi. Luồng còn kiểm tra thay baseline làm mất hiệu lực kết quả hiện hành.
6. Restart PostgreSQL/backend/frontend, chờ readiness rồi đối chiếu toàn bộ dữ liệu trước/sau restart.
7. Lưu log và kết quả; `compose down --volumes` chỉ áp dụng project vừa tạo. Xác nhận container, network và volume có nhãn project đó đã được xóa. Không dùng `docker system prune` hoặc dọn project demo.

Kết quả ở `.local/docker-runtime/<project>/summary.json`, log `.txt` và `SHA256SUMS.json`; báo cáo/traces trình duyệt ở `project/frontend/playwright-report` và `test-results`. Workflow lưu artifact trong 7 ngày, kể cả khi thất bại. `summary.json` ghi commit, thời gian UTC, phiên bản client/server/Compose, cổng, migration, kiểm tra và digest dữ liệu. Cần đọc `status` và kết quả cleanup, không suy từ việc build thành công.

## Chạy demo có giữ dữ liệu

Bộ kiểm chứng ở trên tự xóa dữ liệu kiểm thử. Để chạy demo lâu dài, tạo file môi trường riêng từ `project/.env.example`, thay password/secret và chọn cổng chưa dùng; kiểm tra giá trị trong file trước khi chạy:

```powershell
docker compose --project-name reqquality-demo --env-file project/.env --file project/docker-compose.yml config --quiet
docker compose --project-name reqquality-demo --env-file project/.env --file project/docker-compose.yml up --build --wait
docker compose --project-name reqquality-demo --env-file project/.env --file project/docker-compose.yml --profile tools run --rm seed
```

Mở origin tương ứng `WEB_PORT` (mặc định `http://localhost:8080`); `CORS_ORIGIN` phải khớp origin. Backend tự migration, seed chạy riêng. Tài khoản mẫu: `pm@reqquality.local`, `dev@reqquality.local`, `tester@reqquality.local`; mật khẩu mẫu trong README chỉ dành cho dữ liệu demo cục bộ. Khi dừng, dùng `down` cùng project/env/file **không thêm `--volumes`** để giữ database. Đổi mật khẩu PostgreSQL trong file môi trường không tự đổi mật khẩu của volume đã tồn tại.

Nếu build/start thất bại: xem log image, `compose ps` và `compose logs backend postgres frontend` với đúng project/env/file. Khi `/api/v1/health` thất bại, kiểm tra database và migration trước; không reset database có dữ liệu cần giữ. Deep link trả 404 cần kiểm tra `try_files`; API trả HTML cần kiểm tra location `/api/` và bundle `VITE_API_BASE_URL=/api/v1`.

## Kết quả thực tế

Chưa có kết quả runtime cho nhánh này. Bằng chứng sẽ ghi riêng theo thời điểm chạy, không thay đổi các ghi nhận `NOT RUN` trước đây.

## Thuật ngữ và tham chiếu

- SPA: Single Page Application; API: Application Programming Interface; JWT: JSON Web Token.
- [Issue #6](https://github.com/thqhuong/ReqQuality/issues/6).
- [Docker Compose up](https://docs.docker.com/reference/cli/docker/compose/up/) và [down](https://docs.docker.com/reference/cli/docker/compose/down/).
- [Hướng dẫn triển khai](../DEPLOYMENT.md).
