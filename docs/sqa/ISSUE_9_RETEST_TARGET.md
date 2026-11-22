# Kiểm chứng thứ tự xác nhận mục tiêu retest — Issue #9

**Document ID:** SE121-SQA-ISSUE09-20261122 · **Version:** 1.0 · **Ngày:** 22/11/2026 (Asia/Saigon).

**Trạng thái:** Tái hiện lỗi (RED) và kiểm chứng kỹ thuật cục bộ sau sửa (GREEN) PASS; chờ review chéo của Quốc Hướng (`@thqhuong`) và xác nhận chính sách nhóm tại #3 trước khi đóng [Issue #9](https://github.com/thqhuong/ReqQuality/issues/9). Không tự xác nhận nghiệm thu thay thành viên hoặc GVHD. Giữ nguyên assignee Nguyễn Lê Đức Huy (`@dhuyy-06`) và reviewer Trần Hữu Quốc Hướng (`@thqhuong`).

---

## 1. Phạm vi, revision và môi trường

- **Nhánh làm việc:** `fix/issue-9-retest-target`, tách từ `origin/develop` tại commit `8349a47816a5f62c2ae0e546992cabe5aa503822` (PR #36).
- **Môi trường kiểm chứng local:** Windows, Node `v24.22.1`, PostgreSQL `15.19` trên `localhost:5433`. Sử dụng database `_test` tách biệt cho từng lượt chạy (lượt RED: `reqquality_issue9_20261122_red_mwrwoclr_test`; lượt GREEN cuối: `reqquality_issue9_20261122_green_mwrwv3f6_test`), không tác động database demo hoặc `.env`.
- **Thay đổi mã nguồn:**
  - Backend: [defects.service.ts](../../project/backend/src/modules/defects/defects.service.ts) (không thay đổi schema Prisma, migration hay dependency lockfile; giữ nguyên 2 migrations `202609220001_core` và `202609220002_integrity`).
  - Frontend: [defects.tsx](../../project/frontend/src/workspace/defects.tsx) (làm rõ hướng dẫn xác nhận lại mục tiêu sau mỗi lần đánh dấu đã sửa).
  - Kiểm thử: thêm [retest-target.integration.spec.ts](../../project/backend/test/retest-target.integration.spec.ts), cập nhật kịch bản vòng 2 trong [app.integration.spec.ts](../../project/backend/test/app.integration.spec.ts), kiểm tra chặn pre-resolve trong [domain-edge.integration.spec.ts](../../project/backend/test/domain-edge.integration.spec.ts) và kiểm thử UI trong [workspace.test.tsx](../../project/frontend/src/test/workspace.test.tsx).

---

## 2. Tái hiện lỗi trước khi sửa (RED)

Chạy `test/retest-target.integration.spec.ts` trên mã nguồn chưa sửa (`8349a47`) với PostgreSQL thật ([00-retest-target-red.txt](evidence/issue-9/20261122/00-retest-target-red.txt)):

| Trường hợp | Kỳ vọng theo US-17 / Issue #9 | Kết quả thực tế trước sửa (RED) |
| --- | --- | --- |
| **R01 — Target trước `RESOLVED`** | `POST /defects/:id/verification` khi lỗi ở `NEW` phải trả **409** | **FAIL** — Server trả **201**, lưu `verificationTestCaseId` khi `resolvedAt: null` |
| **R02 — Target cũ qua vòng `reopen → resolve`** | Sau vòng 1 `FAILED → REOPENED → start → RESOLVED` (vòng 2), gọi `POST /retest` không xác nhận lại phải trả **409** | **FAIL** — Server trả **201** và đóng lỗi (`CLOSED`) bằng mục tiêu cũ từ vòng 1 (`Confirmed for round 1`) |
| **R03 — Dữ liệu cũ trong DB có target trước `resolvedAt`** | Bản ghi DB có lịch sử `Verification target:` trước `resolvedAt` (`IN_PROGRESS`) khi gọi `POST /retest` phải trả **409** | **FAIL** — Server trả **201** và chuyển lỗi sang `CLOSED` |
| **R04 — Coverage & baseline drift trên lỗi `RESOLVED`** | Chặn case chưa liên kết/sai yêu cầu (`400`) và baseline drift (`409`) | **PASS** — Khẳng định bộ test harness hợp lệ ngay cả trước khi sửa |

---

## 3. Thay đổi kỹ thuật đã triển khai

1. **Chặn chọn mục tiêu trước `RESOLVED` (`DefectsService.verification`):**
   - Chỉ cho phép gọi `POST /defects/:id/verification` khi `defect.status` thuộc `["RESOLVED", "RETEST"]` và đã có `defect.resolvedAt`.
   - Gọi khi lỗi ở `NEW`, `ASSIGNED`, `IN_PROGRESS`, `REOPENED` hoặc `CLOSED`/`REJECTED` đều trả **HTTP 409 Conflict**, không tăng `revision` và không ghi lịch sử.
   - Ghi nhận mốc `createdAt` của dòng lịch sử xác nhận đơn điệu theo `Math.max(Date.now(), defect.resolvedAt.getTime())` để tránh sai lệch đồng hồ Node/PostgreSQL.
2. **Vô hiệu hóa mục tiêu xác minh cũ khi mở lại và khi đánh dấu đã sửa:**
   - Trong `DefectsService.transition(..., "resolve", ...)`: cùng transaction `Serializable` với `status = RESOLVED` và `resolvedAt`, xóa mục tiêu hiệu lực (`verificationTestCase: { disconnect: true }`, `verificationTestCaseRevision = null`, `verificationVersionIds = []`, `verificationNote = null`) và đồng bộ `createdAt` của bản ghi lịch sử `RESOLVED`.
   - Trong `DefectsService.retest(...)`: khi kết quả `FAILED → REOPENED`, xóa mục tiêu xác minh hiệu lực để giao diện không hiển thị mục tiêu cũ; giữ nguyên mục tiêu khi `BLOCKED`/`SKIPPED → RETEST` và giữ mục tiêu đóng lỗi khi `PASSED → CLOSED`.
3. **Chặn `retest` khi thiếu mục tiêu hoặc target lỗi thời (HTTP 409, rollback an toàn):**
   - Trong `DefectsService.retest(...)`: nếu `!defect.verificationTestCaseId` trả **HTTP 409 Conflict** yêu cầu chọn và xác nhận mục tiêu sau lần `RESOLVED` gần nhất.
   - Kiểm tra phòng vệ cho dữ liệu cũ trong DB: truy vấn lịch sử đã sắp xếp, lọc đúng bản ghi xác nhận của hệ thống (`fromStatus === toStatus && !testExecutionId && note.startsWith("Verification target: ")`) — tách biệt hoàn toàn với `resolutionNotes`/`actualResult` do người dùng nhập — và trả **HTTP 409** nếu mục tiêu mới nhất không nằm ở trạng thái `RESOLVED`/`RETEST` hoặc có thời điểm trước `defect.resolvedAt` / lần `RESOLVED` gần nhất.
   - Mọi kiểm tra thực hiện trước `recordExecution()` và `defect.update()` trong cùng transaction `Serializable`, bảo đảm không tạo `TestExecution`, `DefectStatusHistory` hay `Notification` dở dang.
   - Toàn bộ nguồn phát hiện (`testExecutionId`, `source`, `requirementVersions`) và lịch sử các vòng retest trước được giữ nguyên.

---

## 4. Kết quả kiểm chứng sau khi sửa (GREEN)

Lượt chạy cuối ngày `22/11/2026` (`2026-11-22T14:09:27Z`, DB `reqquality_issue9_20261122_green_mwrwv3f6_test`):

| Hạng mục kiểm tra | Kết quả | Bằng chứng |
| --- | --- | --- |
| `npx prisma validate` | PASS | [01-prisma-validate.txt](evidence/issue-9/20261122/01-prisma-validate.txt) |
| `npx prisma migrate deploy` & `status` | PASS (2 migrations: `202609220001_core`, `202609220002_integrity`) | [deploy](evidence/issue-9/20261122/02-migrate-deploy.txt), [status](evidence/issue-9/20261122/03-migrate-status.txt) |
| Backend `npm run build` | PASS (`prisma generate && nest build`) | [04-backend-build.txt](evidence/issue-9/20261122/04-backend-build.txt) |
| Backend `npm run test:cov` (PostgreSQL thật) | **129/129 test, 8/8 suite, 0 failed, 0 skipped** (51 integration PostgreSQL: `retest-target` 4, `app` 13, `domain-edge` 11, `foundation` 16, `sprint4` 7; + 78 unit test) | [05-backend-test-cov.txt](evidence/issue-9/20261122/05-backend-test-cov.txt), [summary](evidence/issue-9/20261122/08-verification-summary.json) |
| Backend coverage (ngưỡng 70%, giữ nguyên scope) | Lines **98,80%** (911/922) · Statements **98,09%** (1032/1052) · Functions **99,57%** (234/235) · Branches **91,74%** (389/424) | [08-verification-summary.json](evidence/issue-9/20261122/08-verification-summary.json) |
| Frontend `npm run build` | PASS (TypeScript + Vite build) | [06-frontend-build.txt](evidence/issue-9/20261122/06-frontend-build.txt) |
| Frontend `npm run test:coverage` | **141/141 test, 8/8 suite, 0 failed, 0 skipped** | [07-frontend-test-cov.txt](evidence/issue-9/20261122/07-frontend-test-cov.txt), [summary](evidence/issue-9/20261122/08-verification-summary.json) |
| Frontend coverage (ngưỡng 70%, giữ nguyên scope) | Lines **94,86%** (832/877) · Statements **94,11%** (880/935) · Functions **91,14%** (319/350) · Branches **88,71%** (794/895) | [08-verification-summary.json](evidence/issue-9/20261122/08-verification-summary.json) |
| Ràng buộc checksum | 9 file bằng chứng (RED + GREEN + summary) có SHA-256 | [SHA256SUMS.json](evidence/issue-9/20261122/SHA256SUMS.json) |

---

## 5. Đối chiếu điều kiện hoàn thành Issue #9

- [x] Có integration test tái hiện trước sửa (RED: R01/R02/R03 thất bại với 201 thay vì 409) và đạt sau sửa (GREEN: 4/4 trong `retest-target.integration.spec.ts` + 129/129 toàn backend).
- [x] Mục tiêu trước lần `RESOLVED` mới nhất không thể tạo qua API (`409`), bị vô hiệu hóa khi `REOPENED`/`RESOLVED` và bị chặn phòng vệ (`409`) cả với dữ liệu cũ trong DB; `resolutionNotes` do Developer nhập không thể giả mạo bản ghi xác nhận.
- [x] `PASSED → CLOSED`, `FAILED → REOPENED`, `BLOCKED/SKIPPED → RETEST` hoạt động đúng qua 3 vòng `resolve/reopen` liên tiếp; nguồn phát hiện (`testExecutionId`, `source`, `requirementVersions`) và lịch sử được giữ nguyên.
- [x] Không tạo `TestExecution`, `DefectStatusHistory` hoặc `Notification` dở dang khi bị từ chối `409`; build và coverage BE/FE đều đạt và vượt ngưỡng 70%.
- [x] Đã đồng bộ [IMPLEMENTED_API.md](../architecture/IMPLEMENTED_API.md), [USER_STORIES_DETAILED.md](../srs/USER_STORIES_DETAILED.md), [TEST_PROCESS_AND_DEFECT_LIFECYCLE.md](TEST_PROCESS_AND_DEFECT_LIFECYCLE.md), [IMPLEMENTATION_ACCEPTANCE.md](IMPLEMENTATION_ACCEPTANCE.md), thông báo UI trong [defects.tsx](../../project/frontend/src/workspace/defects.tsx) và nhật ký prompt [2026-11-22-issue9-retest.md](../prompts/2026-11-22-issue9-retest.md).
- [ ] **Chờ xử lý:** Review chéo của Quốc Hướng (`@thqhuong`), CI/Docker runtime trên PR về `develop` và xác nhận chính sách nhóm tại #3 trước khi đóng Issue #9.

---

## 6. Giới hạn và cách tái tạo

- Kiểm chứng cục bộ thực hiện trên Windows (Node `v24.22.1`, PostgreSQL `15.19`); chưa chạy Playwright E2E trực tiếp trên máy local do máy chưa cài Chromium shell (luồng E2E qua Docker được kiểm tra qua workflow `docker-runtime.yml` khi mở PR).
- Cách chạy lại bộ kiểm chứng trên database trống riêng kết thúc `_test`:

```powershell
Set-Location project/backend
npm.cmd ci
$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@localhost:5433/reqquality_issue9_repro_test?schema=public'
$env:DATABASE_URL = $env:TEST_DATABASE_URL
npx prisma validate
npx prisma migrate deploy
npm.cmd run build
npm.cmd run test:cov

Set-Location ../frontend
npm.cmd ci
npm.cmd run build
npm.cmd run test:coverage
```
