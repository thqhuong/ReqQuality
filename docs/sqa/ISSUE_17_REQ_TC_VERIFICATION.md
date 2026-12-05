# Kiểm chứng Requirement–Test Case theo baseline, revision và phân quyền — Issue #17

**Document ID:** SE121-SQA-ISSUE17-20261204 · **Version:** 1.0 · **Ngày:** 04/12/2026 (Asia/Saigon).

**Trạng thái:** Kiểm chứng kỹ thuật cục bộ trên PostgreSQL thật và cổng zero-skip/coverage **PASS**; chờ chạy live CI + Docker E2E khi mở PR về `develop` và review chéo của Trần Hữu Quốc Hướng (`@thqhuong`) trước khi đóng [Issue #17](https://github.com/thqhuong/ReqQuality/issues/17). Không tự xác nhận nghiệm thu thay thành viên hoặc GVHD. Giữ nguyên assignee Nguyễn Lê Đức Huy (`@dhuyy-06`) và reviewer Trần Hữu Quốc Hướng (`@thqhuong`).

---

## 1. Phạm vi, revision và môi trường

- **Nhánh làm việc:** `test/issue-17-req-tc-verification`, tách từ `origin/develop` tại commit `118d18d426579ae12bb12e115ef3ba10e9425561` (sau khi đã hợp nhất PR `#50` của `#16`, PR `#38` của `#9`, PR `#51` và PR `#52`).
- **Thay đổi mã nguồn:** Chỉ bổ sung bộ kiểm thử tích hợp [issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts) (`Q17-01`..`Q17-06`), biên bản này, nhật ký prompt và bằng chứng trong `docs/sqa/evidence/issue-17/20261204/`. Không thay đổi mã nghiệp vụ sản phẩm, schema Prisma, migrations, dependency lockfile hay scope/ngưỡng Jest coverage (`>= 70%`).
- **Môi trường kiểm chứng local:** Windows, Node `v24.22.1`, PostgreSQL `15.19` trên `localhost:5433`, database cô lập `reqquality_issue17_20261204_mx8c6w4k_test` (không tác động database demo hoặc `.env`), bật `REQUIRE_INTEGRATION_DB=true`.

---

## 2. Kết quả thực thi cục bộ (04/12/2026)

| Hạng mục kiểm tra | Kết quả | Bằng chứng |
| --- | --- | --- |
| `npx prisma validate` | **PASS** | [01-prisma-validate.txt](evidence/issue-17/20261204/01-prisma-validate.txt) |
| `npx prisma migrate deploy` & `status` | **PASS** (đủ 2 migrations: `202609220001_core`, `202609220002_integrity`) | [deploy](evidence/issue-17/20261204/02-migrate-deploy.txt), [status](evidence/issue-17/20261204/03-migrate-status.txt) |
| `ci-db-preflight.cjs --post-migrate` | **PASS** (`PostgreSQL 15.19`, đúng DB `_test`) | [04-db-preflight-post.txt](evidence/issue-17/20261204/04-db-preflight-post.txt) |
| Backend `npm run build` | **PASS** (`prisma generate && nest build`) | [05-backend-build.txt](evidence/issue-17/20261204/05-backend-build.txt) |
| Backend `npm run test:cov` + `verify-ci-results` | **PASS**: **135/135 test, 9/9 suite, 0 failed, 0 skipped** (gồm **6 suite PostgreSQL integration = 57 test**: `issue17-req-tc` 6, `retest-target` 4, `app` 13, `foundation` 16, `domain-edge` 11, `sprint4` 7; + 78 unit test) | [06-backend-test-cov.txt](evidence/issue-17/20261204/06-backend-test-cov.txt), [07-backend-ci-gate.txt](evidence/issue-17/20261204/07-backend-ci-gate.txt) |
| Backend coverage (ngưỡng 70%, giữ nguyên scope) | Statements **98,19%** (`1033/1052`) · Branches **92,21%** (`391/424`) · Functions **99,57%** (`234/235`) · Lines **98,91%** (`912/922`) | [11-verification-summary.json](evidence/issue-17/20261204/11-verification-summary.json) |
| Frontend `npm run build` | **PASS** (`tsc && vite build`) | [08-frontend-build.txt](evidence/issue-17/20261204/08-frontend-build.txt) |
| Frontend `npm run test:coverage` + `verify-ci-results` | **PASS**: **145/145 test, 8/8 suite, 0 failed, 0 skipped** | [09-frontend-test-cov.txt](evidence/issue-17/20261204/09-frontend-test-cov.txt), [10-frontend-ci-gate.txt](evidence/issue-17/20261204/10-frontend-ci-gate.txt) |
| Frontend coverage (ngưỡng 70%, giữ nguyên scope) | Statements **93,28%** (`958/1027`) · Branches **87,26%** (`877/1005`) · Functions **89,39%** (`354/396`) · Lines **93,86%** (`902/961`) | [11-verification-summary.json](evidence/issue-17/20261204/11-verification-summary.json) |
| Ràng buộc checksum | 11 file log/summary có SHA-256 | [SHA256SUMS.json](evidence/issue-17/20261204/SHA256SUMS.json) |

---

## 3. Biên bản Mapping Tiêu chí chấp nhận (AC) — Issue #17

Ánh xạ theo các User Story mục tiêu (`US-07`, `US-08`, `US-12`, phần review link `US-21`) và 5 tiêu chí chấp nhận của Issue `#17`:

| AC / Nội dung kiểm chứng | Case thực thi & Mã đối chiếu | Kết quả thực tế ghi nhận |
| --- | --- | --- |
| **AC1:** Lưu nháp/submit không đổi baseline đang duyệt; approve baseline mới chỉ đánh các link lệch version `NEEDS_REVIEW` | `Q17-01` ([issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts)); bổ trợ bởi `app.integration.spec.ts` & `domain-edge.integration.spec.ts` | **PASS:** Sau `PATCH` v2 và `POST /submit`, `approvedVersionId` giữ nguyên `v1`, `linkA`/`linkB` giữ `VALID`, ma trận giữ `VERIFIED`, `needsReview=true` trả `0`. Khi `POST /approve` v2, chỉ `linkA` chuyển `NEEDS_REVIEW` (vẫn giữ `reviewedVersionId=v1`), `linkB` giữ `VALID`, ma trận chuyển `NEEDS_REVIEW` và `POST /executions` bị chặn `409`. |
| **AC2:** Review link A cập nhật đúng baseline A; nếu B còn cần review thì test vẫn `needsReview`; review link không tạo execution/`PASS` | `Q17-02` ([issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts)); bổ trợ bởi `app.integration.spec.ts` | **PASS:** Phê duyệt `reqB` v2 đưa cả `linkA`/`linkB` sang `NEEDS_REVIEW`. Review với `v1` cũ trả `409`; review `linkA` lên `v2` chỉ cập nhật `linkA` (`VALID`), `linkB` giữ `NEEDS_REVIEW` và `GET /test-cases?needsReview=true` vẫn chứa `tcAB`. Review tiếp `linkB` đưa `needsReview=true` về `0`, tổng execution không đổi và `latestStatus` giữ `NOT_RUN` (ma trận `IN_PROGRESS`, không tự `VERIFIED`). |
| **AC3:** Case chưa link vẫn lưu được trong thư viện; liên kết tới yêu cầu chưa có baseline duyệt hoặc ID chéo project bị từ chối; tạo lại cùng cặp `Requirement–TestCase` không nhân bản liên kết | `Q17-03` ([issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts)); bổ trợ bởi `foundation.integration.spec.ts` | **PASS:** Tạo `TC-Unlinked Ready` và `TC-Unlinked Draft` lưu bình thường trong thư viện (`GET /test-cases`), thực thi ca chưa link bị từ chối `400`. Liên kết tới yêu cầu chưa duyệt (`DRAFT`) trả `400`. Dùng ID từ project khác (`reqOther`, `tcOther`, `linkOther`) kể cả khi `tester` là thành viên cả hai project bị trả `404`. Tạo trùng cặp `(reqA, tcAB)` trả `409`, giữ nguyên 2 liên kết; unlink rồi link lại hoạt động sạch không nhân bản. |
| **AC4a:** PM/Developer/Tester đúng ma trận SRS; người ngoài project bị chặn | `Q17-04` ([issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts)); đối chiếu [USER_STORIES_DETAILED.md](../srs/USER_STORIES_DETAILED.md) | **PASS:** Developer tạo/sửa/submit `DRAFT` thành công, sửa sau khi submit hoặc trên baseline `APPROVED`/approve/archive trả `403`. Tester bị từ chối `403` trên mọi mutation yêu cầu. PM và Developer bị từ chối `403` trên toàn bộ mutation `TestPlan`/`TestCase`/`Link`/`Execution`. `Outsider` bị chặn `403` cả đọc và ghi. |
| **AC4b:** Stale revision trả `409` và rollback; lịch sử execution không bị viết lại; membership lịch sử với plan/case lưu trữ được giữ nguyên | `Q17-05` ([issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts)); bổ trợ bởi `sprint4.integration.spec.ts` (7 test) | **PASS:** Stale revision ở `PATCH /requirements`, `POST /approve`, `PATCH /test-cases`, và `POST /executions` (sai revision hoặc sai tập `expectedRequirementVersionIds`) đều trả `409` và giữ nguyên dữ liệu trước đó. Sau khi archive `planArchived` và cập nhật `tcAB` lên `revision=2`, execution `execV1` vẫn giữ `testCaseRevision=1`, `testCaseSnapshot` cũ và `[reqA_v1, reqB_v1]`; `planArchived` giữ `tcAB` còn `planActive` đã cập nhật. |
| **AC4c:** Project `ARCHIVED` không bị ghi trái phép trong khi vẫn đọc được | `Q17-06` ([issue17-req-tc.integration.spec.ts](../../project/backend/test/issue17-req-tc.integration.spec.ts)) | **PASS:** Sau khi PM chuyển project sang `ARCHIVED`, toàn bộ ghi yêu cầu (PM & Dev draft), test plan, test case, liên kết (tạo/review/xóa) và execution đều trả `403`; các API đọc của PM/Dev/Tester vẫn trả `200`. |
| **AC5:** Có log/kết quả trên SHA tích hợp cuối, coverage giữ ngưỡng `>= 70%`, không skip; smoke trình duyệt & review chéo Quốc Hướng | Kiểm chứng local trên `118d18d` + cổng `verify-ci-results.cjs`; luồng E2E trình duyệt nằm ở [workflow.spec.ts](../../project/frontend/e2e/workflow.spec.ts) & [sprint4.spec.ts](../../project/frontend/e2e/sprint4.spec.ts) | **Local PASS (chờ CI/Docker & Review):** 135/135 BE + 145/145 FE (0 skipped, mọi chỉ số coverage 87%–99%). Smoke trình duyệt chưa chạy trực tiếp trên Windows do máy chưa cài Chromium shell; sẽ được chạy qua workflow `Docker runtime verification` (`.github/workflows/docker-runtime.yml`) khi mở PR vào `develop`, cùng review chéo của `@thqhuong`. |

---

## 4. Giới hạn và cách tái tạo

- **Giới hạn ghi nhận trung thực:** Lượt chạy ngày `04/12/2026` thực thi trên Windows (Node `v24.22.1`, PostgreSQL `15.19`); chưa chạy Playwright E2E trực tiếp trên máy Windows do chưa cài Playwright Chromium shell. Khi push nhánh và tạo PR vào `develop`, hai workflow GitHub Actions (`CI — ReqQuality Continuous Integration` và `Docker runtime verification`) sẽ kiểm chứng trực tiếp trên Ubuntu runner.
- **Cách tái tạo trên database trống riêng kết thúc `_test`:**

```powershell
Set-Location project/backend
npm.cmd ci
$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@localhost:5433/reqquality_issue17_repro_test?schema=public'
$env:DATABASE_URL = $env:TEST_DATABASE_URL
$env:REQUIRE_INTEGRATION_DB = 'true'
npx prisma validate
npx prisma migrate deploy
node scripts/ci-db-preflight.cjs --post-migrate
npm.cmd run build
npm.cmd run test:cov -- --json --outputFile=coverage/jest-results.json
node ../scripts/verify-ci-results.cjs --suite backend --jest-json coverage/jest-results.json --coverage-summary coverage/coverage-summary.json --require-integration-dir test --min-coverage 70
```
