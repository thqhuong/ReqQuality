# Kiểm chứng cổng CI PostgreSQL Integration & Coverage — Issue #16

**Document ID:** SE121-SQA-ISSUE16-20261124 · **Version:** 1.0 · **Ngày:** 24/11/2026 (Asia/Saigon).

**Trạng thái:** Đã hoàn thiện cấu hình CI, preflight PostgreSQL, kiểm soát zero-skip/coverage và kiểm chứng cục bộ (đủ 5 lượt âm tính có chủ ý + 2 lượt dương tính BE/FE đạt). Chờ chạy live trên GitHub Actions PR vào `develop` và review chéo của Quốc Hướng (`@thqhuong`) trước khi đóng [Issue #16](https://github.com/thqhuong/ReqQuality/issues/16). Không tự xác nhận nghiệm thu thay thành viên hoặc GVHD. Giữ nguyên assignee Nguyễn Lê Đức Huy (`@dhuyy-06`) và reviewer Trần Hữu Quốc Hướng (`@thqhuong`).

---

## 1. Phạm vi, revision và bối cảnh

- **Nhánh làm việc:** `ci/issue-16-postgres-integration-coverage`, tách từ `origin/develop` tại commit `8349a47816a5f62c2ae0e546992cabe5aa503822` (PR #36).
- **Bản chất phạm vi:** Nâng cao chất lượng kiểm chứng repository (không thêm tính năng CI/CD hoặc code coverage vào sản phẩm Đồ án 1 theo [Noi Dung.md](../../Noi%20Dung.md)). Không thay đổi mã nghiệp vụ, schema Prisma, migrations, dependency/lockfile hay phạm vi/ngưỡng Jest coverage (`>= 70%`).
- **Khoảng trống trước sửa:** [ci.yml](../../.github/workflows/ci.yml) cũ chỉ chạy `npm test` không có PostgreSQL service/migration/`TEST_DATABASE_URL`, nên các suite integration bị skip âm thầm (ví dụ run `42460892319`: 78 pass, 31 skipped nhưng vẫn xanh), chưa đo `test:cov`/`test:coverage` và tên job `Backend — Lint, Build & Test` không khớp thao tác thực tế (không có bước lint).

---

## 2. Thay đổi đã triển khai

1. **Workflow CI ([.github/workflows/ci.yml](../../.github/workflows/ci.yml)):**
   - Đổi tên job khớp thao tác thực tế:
     - `backend-ci`: `Backend — Build, PostgreSQL Integration & Coverage`
     - `frontend-ci`: `Frontend — Typecheck, Build & Coverage`
   - Bổ sung dịch vụ `postgres:15-alpine` (khớp [TECH_STACK.md](../architecture/TECH_STACK.md)) kèm `pg_isready` health check, database cô lập `reqquality_ci_test` và thông tin đăng nhập tạm thời chỉ dùng trong phiên CI.
   - Đặt `REQUIRE_INTEGRATION_DB: "true"`, chạy `prisma validate`, `prisma:generate`, `ci-db-preflight.cjs --pre-migrate`, `prisma:migrate`, `prisma migrate status`, `ci-db-preflight.cjs --post-migrate`, `npm run build`, `npm run test:cov` (BE) / `npm run test:coverage` (FE), cổng `verify-ci-results.cjs` và upload artifact (`actions/upload-artifact@v4`, giữ 7 ngày) kèm bảng tóm tắt vào `GITHUB_STEP_SUMMARY`.
2. **Preflight PostgreSQL ([project/backend/scripts/ci-db-preflight.cjs](../../project/backend/scripts/ci-db-preflight.cjs)):**
   - Kiểm tra bắt buộc có `TEST_DATABASE_URL`, đúng scheme `postgres(ql)://`, tên database kết thúc bằng `_test` (chặn ghi nhầm DB demo/dev), khớp với `DATABASE_URL` nếu cùng khai báo, kết nối thực tế tới PostgreSQL (`SELECT current_database()`, `SHOW server_version`) và kiểm tra đủ migrations ở chế độ `--post-migrate`.
   - Che toàn bộ URL/mật khẩu khi ghi lỗi, thoát mã lỗi `1` ngay khi thiếu/sai DB.
3. **Chặn silently skip ngay trong Jest ([project/backend/test/integration-db.ts](../../project/backend/test/integration-db.ts)):**
   - Cập nhật toàn bộ 4 suite integration (`app.integration.spec.ts`, `domain-edge.integration.spec.ts`, `foundation.integration.spec.ts`, `sprint4.integration.spec.ts`) dùng `resolveIntegrationSuite()`: khi `CI=true` hoặc `REQUIRE_INTEGRATION_DB=true` mà thiếu `TEST_DATABASE_URL`, Jest **ném lỗi fail ngay** thay vì gọi `describe.skip`.
   - Bổ sung script cục bộ rõ ràng `npm run test:unit` trong [project/backend/package.json](../../project/backend/package.json) cho nhu cầu chạy nhanh unit-only trên máy phát triển (có ghi rõ không thay thế CI gate trong [README.md](../../README.md) và [CONTRIBUTING.md](../../CONTRIBUTING.md)).
4. **Cổng kiểm soát Zero-Skip & Coverage ([project/scripts/verify-ci-results.cjs](../../project/scripts/verify-ci-results.cjs)):**
   - Đọc `jest-results.json` và `coverage-summary.json`, bắt buộc: `success=true`, `failed=0`, `skipped/pending=0`, toàn bộ file `*.integration.spec.ts` hiện có trong `project/backend/test/` (tự phát hiện động, không cố định con số lịch sử) đều đã chạy và PASS, cả 4 chỉ số `statements`/`branches`/`functions`/`lines` đều `>= 70%`.

---

## 3. Bằng chứng kiểm chứng cục bộ (24/11/2026)

Môi trường chạy: Windows, Node `v24.22.1`, PostgreSQL `15.19` trên `localhost:5433`, database cô lập `reqquality_issue16_20261124_mwu46xlt_test` (không chạm database demo hay `.env`). YAML của `.github/workflows/ci.yml` đã xác thực hợp lệ bằng `js-yaml`.

### 3.1. Các lượt kiểm chứng âm tính có chủ ý (AC #2 — bắt buộc thất bại rõ ràng)

| Trường hợp âm tính | Kỳ vọng | Kết quả thực tế | Bằng chứng |
| --- | --- | --- | --- |
| Thiếu `TEST_DATABASE_URL` (`ci-db-preflight.cjs`) | Exit `1` | **FAIL rõ ràng (exit `1`)**: báo thiếu `TEST_DATABASE_URL` | [01-negative-missing-db-url.txt](evidence/issue-16/20261124/01-negative-missing-db-url.txt) |
| Trỏ DB không kết thúc `_test` (`reqquality`) | Exit `1` | **FAIL rõ ràng (exit `1`)**: từ chối tên DB không kết thúc `_test` | [02-negative-non-test-db.txt](evidence/issue-16/20261124/02-negative-non-test-db.txt) |
| PostgreSQL không kết nối được (`127.0.0.1:59999`) | Exit `1` | **FAIL rõ ràng (exit `1`)**: báo không kết nối được máy chủ DB, không lộ mật khẩu | [03-negative-unreachable-db.txt](evidence/issue-16/20261124/03-negative-unreachable-db.txt) |
| Chạy thẳng `npm test` với `CI=true`, `REQUIRE_INTEGRATION_DB=true` không có DB | Exit `1`, không skip | **FAIL rõ ràng (exit `1`)**: cả 4 suite integration fail (`4 failed, 3 passed, 7 total`), không skip | [04-negative-jest-missing-db-strict.txt](evidence/issue-16/20261124/04-negative-jest-missing-db-strict.txt) |
| Đưa kết quả unit-only (`78/78`) vào cổng `verify-ci-results.cjs` | Exit `1` | **FAIL rõ ràng (exit `1`)**: báo thiếu cả 4 file `*.integration.spec.ts` chưa chạy | [06-negative-gate-rejects-missing-integration.txt](evidence/issue-16/20261124/06-negative-gate-rejects-missing-integration.txt) |

### 3.2. Các lượt kiểm chứng dương tính (AC #1, #3, #4)

| Hạng mục kiểm tra | Kết quả | Bằng chứng |
| --- | --- | --- |
| Shortcut local `npm run test:unit` (không DB) | **PASS**: 3/3 suite, 78/78 unit test, 0 skipped | [05-local-unit-only.txt](evidence/issue-16/20261124/05-local-unit-only.txt) |
| `prisma validate` + `ci-db-preflight --pre-migrate` | **PASS**: kết nối PostgreSQL `15.19`, đúng DB `_test` | [07](evidence/issue-16/20261124/07-backend-prisma-validate.txt), [08](evidence/issue-16/20261124/08-backend-preflight-pre.txt) |
| `prisma migrate deploy` + `status` + `--post-migrate` | **PASS**: đủ 2 migrations (`202609220001_core`, `202609220002_integrity`) | [09](evidence/issue-16/20261124/09-backend-migrate-deploy.txt), [10](evidence/issue-16/20261124/10-backend-migrate-status.txt), [11](evidence/issue-16/20261124/11-backend-preflight-post.txt) |
| Backend `npm run build` | **PASS** | [12-backend-build.txt](evidence/issue-16/20261124/12-backend-build.txt) |
| Backend `npm run test:cov` + `verify-ci-results` | **PASS**: **125/125 test, 7/7 suite, 0 skipped** (gồm đủ 4 suite integration PostgreSQL: `app` 13, `domain-edge` 11, `foundation` 16, `sprint4` 7 = 47 test + 78 unit) | [13-backend-test-cov.txt](evidence/issue-16/20261124/13-backend-test-cov.txt), [14-backend-gate.txt](evidence/issue-16/20261124/14-backend-gate.txt) |
| Backend coverage (ngưỡng 70%, giữ nguyên scope) | Statements **97,78%** (1014/1037) · Branches **90,84%** (367/404) · Functions **99,57%** (232/233) · Lines **98,45%** (893/907) | [18-ci-gate-summary.json](evidence/issue-16/20261124/18-ci-gate-summary.json) |
| Frontend `npm run build` | **PASS** (`tsc && vite build`) | [15-frontend-build.txt](evidence/issue-16/20261124/15-frontend-build.txt) |
| Frontend `npm run test:coverage` + `verify-ci-results` | **PASS**: **140/140 test, 8/8 suite, 0 skipped** | [16-frontend-test-cov.txt](evidence/issue-16/20261124/16-frontend-test-cov.txt), [17-frontend-gate.txt](evidence/issue-16/20261124/17-frontend-gate.txt) |
| Frontend coverage (ngưỡng 70%, giữ nguyên scope) | Statements **94,11%** (880/935) · Branches **88,71%** (794/895) · Functions **91,14%** (319/350) · Lines **94,86%** (832/877) | [18-ci-gate-summary.json](evidence/issue-16/20261124/18-ci-gate-summary.json) |
| Ràng buộc checksum | 18 file bằng chứng có SHA-256 | [SHA256SUMS.json](evidence/issue-16/20261124/SHA256SUMS.json) |

---

## 4. Đối chiếu tiêu chí chấp nhận Issue #16

- [x] Bổ sung PostgreSQL `15-alpine` service với health check, DB cô lập `reqquality_ci_test`, `prisma validate`/`generate`/`migrate` và biến test tạm thời trong `.github/workflows/ci.yml`.
- [x] Bắt CI thất bại rõ ràng khi thiếu/sai/không kết nối DB hoặc khi có suite integration bị bỏ qua/skip; giữ đường chạy `npm run test:unit` riêng cho local được mô tả rõ trong `README.md` và `CONTRIBUTING.md`.
- [x] Chạy `test:cov` (BE) và `test:coverage` (FE) giữ nguyên scope & ngưỡng `>= 70%`; sửa tên job khớp thao tác thực; xuất bảng summary & artifact.
- [x] Có bằng chứng 5 lượt kiểm chứng âm tính thất bại rõ ràng và 2 lượt dương tính đạt cục bộ (BE 125/125, FE 140/140, 0 skipped).
- [ ] **Chờ xử lý:** Push PR vào `develop` để thu run URL/SHA live trên GitHub Actions runner Ubuntu (và kiểm chứng thêm khi PR #38 của Issue #9 hợp nhất) cùng review chéo của Quốc Hướng (`@thqhuong`).
