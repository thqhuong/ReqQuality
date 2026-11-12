# Kiểm chứng Docker runtime và demo dự phòng — Issue #6

| Kiểm soát tài liệu | Giá trị |
| --- | --- |
| Document ID | SQA-DOCKER-006 |
| Document Owner | Nguyễn Lê Đức Huy |
| Version | 1.0 — 12/11/2026 |
| Review chéo | Trần Hữu Quốc Hướng — chờ review |
| Trạng thái | Runtime PASS trên runner Linux ngày 12/11/2026; chờ review chéo |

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

**PASS** tại [workflow 43147316198](https://github.com/thqhuong/ReqQuality/actions/runs/43147316198), chạy từ **10:19:28 đến 10:22:21 ngày 12/11/2026 (Asia/Saigon)**. Đây là kết quả xử lý issue tồn từ Sprint 3 trong Sprint 5; các bằng chứng `NOT RUN` trước đây giữ nguyên.

| Thông tin | Kết quả |
| --- | --- |
| Nhánh / head commit | `test/issue-6-docker-runtime` / `c80733b0675a09994524502c9535923e3e6b2740` |
| Commit checkout của PR | `0d71361c126a1c018933dfd35daa32eb039fb0c0` — merge kiểm thử với `develop` |
| Môi trường | Ubuntu 24.04 x64; Node host `22.23.4`; Docker client/server `28.0.4`; Compose `2.38.2` |
| Dịch vụ | PostgreSQL `15.19`, nginx `1.28.3`, backend runtime user `node` |
| Database | Rỗng trước migration; đúng volume của project kiểm chứng; hai migration hoàn tất |
| Seed lặp | Cả 16 bảng khớp số lượng, ID/khóa ghép và hash hàng đầy đủ sau lần hai; giữ các thay đổi tài khoản/execution/version |
| Browser E2E | **3/3 PASS**, 0 skip, 26,9 giây; toàn bộ request API đi qua nginx |
| Restart | Cả 16 bảng khớp hoàn toàn trước/sau restart ba dịch vụ; API/nginx trở lại ready |
| Cleanup | Đã xóa container, network và volume đúng project; kiểm tra cả container đã dừng |
| Ràng buộc bằng chứng | Đã xác minh checksum của log và **124 hash tệp nguồn** khớp head commit |

Số bản ghi không đổi giữa hai lần seed và không đổi qua restart. Luồng E2E tạo thêm dữ liệu riêng trước restart:

| Bảng | Sau seed | Sau E2E và restart |
| --- | ---: | ---: |
| `users` | 3 | 6 |
| `projects` | 2 | 3 |
| `requirements` | 6 | 7 |
| `requirement_versions` | 7 | 9 |
| `test_cases` | 12 | 13 |
| `test_executions` | 13 | 15 |
| `defects` | 4 | 5 |
| `defect_status_history` | 12 | 18 |

Bằng chứng lưu trong Git:

- [Tổng kết runtime PASS](evidence/issue-6/20261112/run-6/summary.json), [log Playwright](evidence/issue-6/20261112/run-6/71-node.txt), [log dịch vụ](evidence/issue-6/20261112/run-6/110-docker.txt).
- [Manifest SHA-256](evidence/issue-6/20261112/SHA256SUMS.json) và [danh sách workflow](evidence/issue-6/20261112/workflow-runs.json).
- [Lần 1](evidence/issue-6/20261112/run-1/summary.json) dừng ở kiểm tra số dự án: script kỳ vọng 1 trong khi seed có `ECOMM` và `PRIVATE`; đã sửa thành 2.
- [Lần 3](evidence/issue-6/20261112/run-3/summary.json) đạt seed/proxy và 2/3 E2E, phát hiện menu mobile bị CSS ẩn ở viewport 390px. Đã bổ sung hiển thị nút menu, sidebar mở, backdrop và bố trí topbar; giữ nguyên các assertion menu/focus/keyboard của E2E demo, lần 6 đạt cả 3 bài.
- Các phiên 2, 4, 5 bị hủy để thay bằng commit mới, không tính là PASS. Runner có timeout mirror HTTP; workflow chuyển danh sách mirror và URI trực tiếp sang Ubuntu HTTPS, giới hạn retry/timeout APT và chỉ tải Chromium headless shell.

Kiểm tra bổ sung trên máy phát triển: backend/frontend build PASS; frontend **103/103** unit/component test PASS; backend **78** unit test PASS, **22** integration test không chạy trong lệnh unit vì chưa đặt `TEST_DATABASE_URL`. [CI của head commit](https://github.com/thqhuong/ReqQuality/actions/runs/43147316110) đạt cả backend và frontend.

Docker Desktop/Engine trên máy Windows vẫn chưa có kết quả runtime. Review chéo của Quốc Hướng và nghiệm thu của nhóm/GVHD chưa được ghi nhận.

## Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung | Phê duyệt |
| --- | --- | --- | --- |
| 1.0 | 12/11/2026 | Bổ sung bộ kiểm chứng, sửa menu mobile, runbook demo và bằng chứng runtime | Chờ review chéo |

## Thuật ngữ và tham chiếu

- SPA: Single Page Application; API: Application Programming Interface; JWT: JSON Web Token.
- [Issue #6](https://github.com/thqhuong/ReqQuality/issues/6).
- [Docker Compose up](https://docs.docker.com/reference/cli/docker/compose/up/) và [down](https://docs.docker.com/reference/cli/docker/compose/down/).
- [Cấu hình mirror của GitHub runner](https://github.com/actions/runner-images/blob/main/images/ubuntu/scripts/build/configure-apt-sources.sh).
- [Hướng dẫn triển khai](../DEPLOYMENT.md).
