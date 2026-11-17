# Kiểm chứng cập nhật dependency production backend — Issue #7

**Document ID:** SE121-SQA-ISSUE07-20261116 · **Version:** 1.0 · **Ngày:** 16/11/2026 (Asia/Saigon).

**Trạng thái:** Kiểm chứng kỹ thuật local PASS (`npm audit --omit=dev`: **0 vulnerabilities**); chờ review chéo của Quốc Hướng / Đức Huy và CI trên GitHub trước khi merge vào `develop`. Không tự xác nhận nghiệm thu thay thành viên hoặc GVHD. Giữ nguyên assignee Nguyễn Lê Đức Huy (`@dhuyy-06`) và reviewer Trần Hữu Quốc Hướng (`@thqhuong`) theo [Issue #7](https://github.com/thqhuong/ReqQuality/issues/7).

---

## 1. Phạm vi, revision và bối cảnh

- **Nhánh làm việc:** `fix/issue-7-backend-dependencies`, tách từ `origin/develop` tại commit `63bdcb6123cffa66419607de133e8ee6575c1641`.
- **Thay đổi mã/cấu hình:** Chỉ cập nhật [project/backend/package.json](../../project/backend/package.json) (gỡ override `multer: 2.3.0` đã lỗi thời; giữ `@prisma/config → deepmerge-ts: 8.0.2`), [project/backend/package-lock.json](../../project/backend/package-lock.json) và tài liệu/bằng chứng SQA. Không thay mã nghiệp vụ, schema Prisma, migration, hợp đồng API hoặc phạm vi/ngưỡng Jest coverage.
- **Biến động so với baseline 11/10/2026:** Tại thời điểm mở issue (11/10/2026), backend production có 4 cảnh báo `moderate`, 0 `high/critical`. Khi chạy lại `npm audit --omit=dev --json` ngày 16/11/2026 trên `origin/develop`, số cảnh báo production đã tăng lên **6 cảnh báo (4 moderate, 2 high)** do có thêm advisory mới cho `multer` và `body-parser`. Frontend `npm audit --omit=dev` giữ nguyên **0 cảnh báo**.

---

## 2. Triage chi tiết các cảnh báo production (`npm audit --omit=dev`)

Nguồn: [audit-before-prod](evidence/issue-7/20261116/00-audit-before-prod.json) và [audit-after-prod](evidence/issue-7/20261116/00-audit-after-prod.json).

| Gói bị cảnh báo (Trước) | Mức độ | Advisory (GHSA) | Đường phụ thuộc & khả năng ảnh hưởng | Biện pháp xử lý tương thích |
| --- | --- | --- | --- | --- |
| `multer@2.3.0` | **High** (1 high, 1 moderate) | `GHSA-3pph-fpjx-jg34`, `GHSA-q7qp-rjg7-q26m` | Bị ghim cứng bởi `overrides["@nestjs/platform-express"].multer`; ứng dụng hiện không có endpoint upload multipart | Gỡ override `multer`; nâng `@nestjs/platform-express` `11.2.5 → 11.2.10` (kéo trực tiếp `multer@2.5.0`) |
| `@nestjs/platform-express@11.2.5` | **Moderate** | Gián tiếp qua `multer` | Adapter HTTP mặc định của NestJS (`src/main.ts`) | Đồng bộ bộ NestJS 11 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/testing` lên `11.2.10`) |
| `body-parser@2.3.0` | **High** | `GHSA-27r3-jxmh-p828` | Gián tiếp qua `express@5.2.1`; xử lý JSON/urlencoded request body của toàn bộ API | Nâng trong lockfile lên `body-parser@2.4.0` (thỏa range `^2.2.1` của `express@5.2.1`) |
| `js-yaml@5.3.0` / `@nestjs/swagger@11.4.7` | **Moderate** | `GHSA-r3ph-w7gj-g6xm` | `@nestjs/swagger` phục vụ tài liệu OpenAPI tại `/api/docs`; `js-yaml` là phụ thuộc trực tiếp của `@nestjs/swagger` | Nâng `@nestjs/swagger` `11.4.7 → 11.4.8` (kéo `js-yaml@5.5.0`, `swagger-ui-dist@5.34.1`, `@microsoft/tsdoc@0.17.1`) |
| `qs@6.16.0` | **Moderate** | `GHSA-6pq8-jhm2-2vcw` | Gián tiếp qua `express@5.2.1` và `body-parser`; phân tích query string các endpoint lọc/phân trang | Nâng trong lockfile lên `qs@6.17.1` (thỏa range `^6.14.0` của `express@5.2.1`) |

### Tách biệt cảnh báo devDependencies (`npm audit` đầy đủ)

- Trước cập nhật: `19 vulnerabilities` (`8 low, 8 moderate, 2 high, 1 critical`).
- Sau cập nhật: `13 vulnerabilities` (`8 low, 4 moderate, 1 critical`) — **0 cảnh báo production** (`--omit=dev`).
- Các mục còn lại chỉ nằm trong `devDependencies` (`@nestjs/cli@11.0.24` → `glob`/`minimatch`/`fork-ts-checker-webpack-plugin`/`fast-uri`; `jest@29.7.0` / `ts-jest@29.4.12` → `deepmerge`/`handlebars`). Không chạy `npm audit fix --force` vì sẽ tự động đẩy `@nestjs/cli` lên major `12.0.13` và hạ `jest` về `25.1.0`, phá vỡ chuỗi công cụ hiện hành. Ảnh runtime production trong [Dockerfile](../../project/backend/Dockerfile) thực hiện `npm prune --omit=dev`, nên không mang theo các gói dev này. Chi tiết lưu tại [bảng so sánh dev/prod](evidence/issue-7/20261116/00-audit-all-comparison.json).

---

## 3. Diff dependency và lockfile

- **Diff [package.json](../../project/backend/package.json):** Chỉ xóa 3 dòng override `"@nestjs/platform-express": { "multer": "2.3.0" }`; giữ nguyên `"@prisma/config": { "deepmerge-ts": "8.0.2" }` vì `prisma@6.19.3` vẫn đang sử dụng.
- **Diff [package-lock.json](../../project/backend/package-lock.json):** Gồm **14 mục** thay đổi phiên bản (bản đầy đủ ở [00-lockfile-version-diff.json](evidence/issue-7/20261116/00-lockfile-version-diff.json)):
  - `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/testing`: `11.2.5 → 11.2.10`
  - `@nestjs/swagger`: `11.4.7 → 11.4.8`
  - `@microsoft/tsdoc`: `0.16.0 → 0.17.1`
  - `swagger-ui-dist`: `5.32.13 → 5.34.1`
  - `multer`: `2.3.0 → 2.5.0` (gỡ `concat-stream@2.0.0` và `typedarray@0.0.6` không còn dùng)
  - `body-parser`: `2.3.0 → 2.4.0`
  - `qs`: `6.16.0 → 6.17.1`
  - `js-yaml`: `5.3.0 → 5.5.0` (thêm phụ thuộc con `argparse@3.0.4`)

---

## 4. Kết quả kiểm chứng sau cập nhật

Môi trường chạy: Windows, Node `v24.22.1`, PostgreSQL `15.19` cục bộ tại `localhost:5433`, database kiểm thử tách biệt `reqquality_issue7_20261116_mwjev31e_test` (không tác động database demo hoặc `.env`).

| Hạng mục kiểm tra | Kết quả | Bằng chứng |
| --- | --- | --- |
| `npm audit --omit=dev` (Backend sau sửa) | **0 vulnerabilities** (`info/low/moderate/high/critical = 0`) | [00-audit-after-prod.json](evidence/issue-7/20261116/00-audit-after-prod.json), [tree & audit](evidence/issue-7/20261116/00-dependency-tree-and-audit-after.txt) |
| `npm audit --omit=dev` (Frontend) | **0 vulnerabilities** | Kiểm tra trực tiếp trước chỉnh sửa lockfile backend |
| `npm ci` (Backend theo lockfile mới) | PASS (652 packages) | Đã cài sạch trong worktree trước khi validate/build/test |
| `npx prisma validate` & `migrate deploy` / `status` | PASS (2 migrations: `202609220001_core`, `202609220002_integrity`) | [validate](evidence/issue-7/20261116/01-prisma-validate.txt), [deploy](evidence/issue-7/20261116/02-migrate-deploy.txt), [status](evidence/issue-7/20261116/03-migrate-status.txt) |
| `npm run build` (`prisma generate && nest build`) | PASS (exit 0) | [build](evidence/issue-7/20261116/04-backend-build.txt) |
| `npm run test:cov` (Unit + Integration thật) | **100/100 test, 5/5 suite, 0 failed, 0 skipped** (gồm **22 integration test PostgreSQL**: `app.integration` 13, `domain-edge.integration` 9; 78 unit test) | [test log](evidence/issue-7/20261116/05-backend-test-cov.txt), [summary JSON](evidence/issue-7/20261116/05-test-coverage-summary.json) |
| Jest coverage (giữ nguyên scope & ngưỡng 70%) | Lines **98,1%** (882/899) · Statements **97,37%** (1000/1027) · Functions **98,25%** (225/229) · Branches **90,34%** (365/404) | [summary JSON](evidence/issue-7/20261116/05-test-coverage-summary.json) |
| Runtime smoke trên `dist/main.js` | PASS: `/api/v1/health` (200), `/api/docs-json` (200, OpenAPI 3.0.0, 39 paths), `/api/docs` (200), `/api/v1/projects?page=1&limit=10` (401 JSON), `POST /api/v1/auth/login` payload sai (400 ValidationPipe) | [runtime smoke](evidence/issue-7/20261116/06-runtime-smoke.json) |

### Đánh giá đối chiếu điều kiện hoàn thành Issue #7

- [x] `npm audit --omit=dev --json` chạy lại, triage đủ `@nestjs/platform-express`, `@nestjs/swagger`, `js-yaml`, `multer` cùng các gói phát sinh `body-parser`, `qs`.
- [x] Nâng phiên bản tương thích qua `package.json`/`package-lock.json`, không dùng `npm audit fix --force`.
- [x] Đạt `npm ci`, `prisma validate`, `build`, đủ unit + 22 PostgreSQL integration tests (0 skipped), coverage giữ nguyên scope/ngưỡng 70%; Swagger và Express runtime đạt smoke test. Không chạy lại Playwright E2E vì không có thay đổi hợp đồng API, DTO hay mã frontend (`frontend-ci` sẽ chạy thêm trên PR).
- [x] Production audit về **0 vulnerabilities** (không cần ngoại lệ production); có diff và snapshot audit trước/sau kèm revision `63bdcb6` và ngày thực tế `16/11/2026`.
- [ ] **Chờ xử lý:** Review chéo của Quốc Hướng/Đức Huy và kết quả CI trên PR vào `develop` trước khi đóng Issue #7.

---

## 5. Cách tái tạo kiểm tra

Từ thư mục gốc nhánh `fix/issue-7-backend-dependencies`:

```powershell
Set-Location project/backend
npm ci
npm audit --omit=dev
$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@localhost:5433/reqquality_issue7_repro_test?schema=public'
$env:DATABASE_URL = $env:TEST_DATABASE_URL
npx prisma validate
npx prisma migrate deploy
npm run build
npm run test:cov
```

> [!NOTE]
> Tham chiếu nguồn: [DEPENDENCY_NOTES.md](../architecture/DEPENDENCY_NOTES.md) · [VERIFICATION.md](../publication/VERIFICATION.md) · [Manifest SHA-256 bằng chứng](evidence/issue-7/20261116/SHA256SUMS.json).
