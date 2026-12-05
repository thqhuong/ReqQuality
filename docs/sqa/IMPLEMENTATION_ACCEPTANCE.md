# ReqQuality — Tiêu chí và bằng chứng nghiệm thu triển khai

> **Kiểm chứng Requirement–Test Case theo baseline, revision và phân quyền 04/12/2026 — issue #17:** [Biên bản kiểm chứng Issue #17](ISSUE_17_REQ_TC_VERIFICATION.md) ghi nhận kiểm chứng trên `develop` (`118d18d`) với PostgreSQL `15.19` riêng (`REQUIRE_INTEGRATION_DB=true`), bổ sung `issue17-req-tc.integration.spec.ts` (`Q17-01`..`Q17-06`) và mapping đầy đủ AC (`US-07`, `US-08`, `US-12`, `US-21`). Kết quả cục bộ: backend **135/135 test** (9/9 suite, 6 suite PostgreSQL integration = 57 test, 0 skipped; lines 98,91%, branches 92,21%) và frontend **145/145 test** (8/8 suite, 0 skipped; lines 93,86%, branches 87,26%), đạt cổng `verify-ci-results.cjs`. Chờ CI/Docker runtime live trên PR và review chéo của Quốc Hướng; không thay số liệu lịch sử bên dưới.

> **Kiểm chứng cổng CI PostgreSQL & coverage 24/11/2026 — issue #16:** [Biên bản kiểm chứng Issue #16](ISSUE_16_CI_POSTGRES_COVERAGE.md) ghi nhận bổ sung dịch vụ `postgres:15-alpine` kèm health check, preflight DB `_test`, chặn silently skip integration (`CI=true`/`REQUIRE_INTEGRATION_DB=true`), cổng zero-skip/coverage `>= 70%` và sửa tên job trong `.github/workflows/ci.yml`. Kiểm chứng cục bộ đạt 5/5 lượt âm tính (exit `1` khi thiếu/sai/mất kết nối DB hoặc thiếu suite integration), backend **125/125 test** (7/7 suite, 0 skipped; lines 98,45%, branches 90,84%) và frontend **140/140 test** (8/8 suite, 0 skipped; lines 94,86%, branches 88,71%). Chờ run URL live trên GitHub Actions PR và review chéo của Quốc Hướng; không thay số liệu lịch sử bên dưới.

> **Kiểm chứng thứ tự xác nhận retest target 22/11/2026 — issue #9:** [Biên bản kiểm chứng Issue #9](ISSUE_9_RETEST_TARGET.md) ghi nhận tái hiện lỗi trước sửa (RED) và kiểm chứng sau sửa (GREEN) cho quy tắc buộc xác nhận verification target sau lần `RESOLVED` gần nhất (HTTP 409, rollback không ghi dữ liệu dở dang). Kết quả local trên PostgreSQL riêng: backend **129/129 test** (8/8 suite, 0 skipped; lines 98,80%, branches 91,74%) và frontend **141/141 test** (8/8 suite, 0 skipped; lines 94,86%, branches 88,71%). Đây là kiểm chứng local chờ review chéo, CI/PR và chốt chính sách nhóm #3; không thay số liệu lịch sử bên dưới.

> **Kiểm chứng dependency production backend 16/11/2026 — issue #7:** [Biên bản kiểm chứng Issue #7](ISSUE_7_DEPENDENCY_AUDIT.md) ghi nhận xử lý 6 cảnh báo `npm audit --omit=dev` (4 moderate, 2 high) về **0 vulnerabilities**, kèm 100/100 backend unit + integration test trên PostgreSQL riêng, coverage giữ nguyên ngưỡng và phạm vi. Đây là kiểm chứng local chờ review chéo và CI/PR; không thay số liệu lịch sử bên dưới.

> **Kiểm chứng mới 12/11/2026 — issue #5:** [Biên bản nền tảng backend](ISSUE_5_FOUNDATION_ACCEPTANCE.md) ghi 116 test/6 suite, 38 API PostgreSQL thật, không skip; migrate/seed/integrity và coverage đạt trên nhánh riêng từ develop. Đây là kiểm chứng local, chờ review chéo và quyết định nhóm #3; không thay số liệu lịch sử hoặc xác nhận nghiệm thu bên dưới.

> Mã: `DOC-SQA-20260922` · Cập nhật: 24/09/2026 · Chủ trì SQA: Đức Huy; nghiệm thu chéo: Quốc Hướng.
> Tài liệu phân biệt mục tiêu kiểm thử với kết quả đã chạy; không phải biên bản GVHD phê duyệt.

> **Chỉ mục bằng chứng cập nhật 14/10/2026:** [Biên bản công bố Git ngày 11/10](../publication/VERIFICATION.md) ghi lần kiểm chứng mới trên clone sạch, gồm đủ 100 backend tests, 103 frontend tests, hai kịch bản Chromium, migration/seed và integrity; Docker runtime NOT RUN. Biên bản này giữ nguyên số liệu 22–24/09, tách với UAT/nghiệm thu học phần. Trạng thái nộp báo cáo ở [reports/README.md](../../reports/README.md).

## 1. Tiêu chí nghiệp vụ và chỉ số

| Chỉ số | Công thức/đơn vị |
| --- | --- |
| Coverage liên kết | Yêu cầu chưa deprecated có ≥1 test hoạt động / tổng yêu cầu chưa deprecated |
| Coverage baseline | Yêu cầu có ≥1 liên kết đã rà soát đúng baseline / yêu cầu đang có baseline |
| Orphan rate | Yêu cầu chưa deprecated không có test hoạt động / tổng yêu cầu chưa deprecated |
| Pass rate hiện hành | PASSED / (PASSED + FAILED + BLOCKED); chỉ lấy execution mới nhất đúng test revision và tập baseline; SKIPPED thống kê riêng |
| Lỗi/yêu cầu | Số lỗi phân biệt không bị REJECTED / số yêu cầu hoạt động; đơn vị lỗi/yêu cầu |
| Severity distribution | Đủ BLOCKER, CRITICAL, MAJOR, MINOR, TRIVIAL |
| Thời gian giải quyết | Trung bình tạo → RESOLVED đầu tiên, kèm số mẫu; số lỗi mở lại hiển thị riêng |

Mẫu số 0 trả `null`/hiển thị “Chưa có dữ liệu”. Test chưa có execution phù hợp là chưa chạy. Nhiều defects từ một execution hoặc nhiều test của một yêu cầu không làm tăng giả số yêu cầu covered. Các chỉ số trên là chỉ số kiểm thử và tiến độ, không phải chứng nhận hay điểm tổng hợp ISO/IEC 25010.

Tài liệu nghiên cứu SQA cũ sử dụng ISO/IEC 25010:2011 cần giữ nhãn năm đó khi trích dẫn; không ghép đặc tính của các phiên bản tiêu chuẩn thành một mô hình.

## 2. Kịch bản kiểm thử cần đạt

| ID | Tình huống | Kết quả mong đợi |
| --- | --- | --- |
| V01 | Lưu nháp sau baseline đã duyệt | Baseline cũ vẫn hiệu lực, chưa đánh suspect |
| V02 | Duyệt snapshot mới | Baseline mới, suspect và thông báo trong một transaction |
| V03 | Hai người cập nhật cùng revision | Một thao tác xung đột, không ghi nửa snapshot |
| T01 | Một test liên kết hai requirement | Rà soát một link giữ cảnh báo link còn lại |
| T02 | Rà soát / chạy PASS | Hai hành động không tự thay thế nhau |
| T03 | Đổi test revision hoặc baseline | PASS cũ chỉ còn là lịch sử |
| D01 | FAILED sinh nhiều lỗi | Nguồn execution đúng, coverage không nhân |
| D02 | Tạo lỗi thủ công | Giữ phiên bản liên quan, không tăng coverage |
| D03 | Retest PASSED/FAILED/BLOCKED/SKIPPED | Execution mới; CLOSED/REOPENED/giữ RETEST tương ứng |
| D04 | Đổi baseline/revision giữa chọn test và retest | Từ chối bằng chứng cũ, chọn lại cấu hình xác nhận |
| A01 | Developer approve hoặc close | HTTP 403, dữ liệu không đổi |
| A02 | Dùng ID tài nguyên project không tham gia | Từ chối dù request có JWT hợp lệ |
| A03 | Archive hiện vật đã có lịch sử | Bằng chứng cũ còn truy cập được theo quyền |
| U01 | Mở form execution test khác | Outcome/notes không mang dữ liệu test trước |
| U02 | Lỗi API / gửi trùng / chưa lưu | Giữ form, chặn gửi trùng, cảnh báo rời trang |
| U03 | Refresh/deep link/back/đổi project | Đúng dữ liệu/ngữ cảnh, không rò cache project trước |
| M01 | Mẫu số 0, skipped, blocked, chưa chạy | Hiển thị và tính toán đúng định nghĩa |
| X01 | Export dữ liệu tiếng Việt và nội dung bắt đầu bằng = | CSV hợp lệ, không tạo công thức bảng tính |

Kiểm thử UI thêm ở 1440px, 1024px và 390px; dùng bàn phím cho dialog/drawer, Escape, focus trap và trả focus. Không coi build thành công là thay thế cho kiểm tra thao tác thực tế.

## 3. Cách chạy và môi trường

- Backend: `npm run build`, `npm test -- --runInBand`, `npm run test:cov -- --runInBand` trong `project/backend`.
- Frontend: các lệnh build/test/coverage trong `project/frontend`; Jest/React Testing Library kiểm thử form, trạng thái và cache/routing phù hợp.
- Kiểm thử API tích hợp dùng `TEST_DATABASE_URL`; tên database bắt buộc kết thúc bằng `_test`. Hai suite tạo tài khoản/project riêng, không xóa dữ liệu demo. Nếu không đặt biến, integration bị skip; kết quả unit-only không đại diện coverage của toàn bộ luồng API.
- Migration thử từ database trống; seed chạy hai lần để kiểm tra không nhân dữ liệu và không ghi đè thay đổi đã có.
- Docker: `docker compose config --quiet`; build/start/seed và health được kiểm tra riêng khi Docker Engine sẵn sàng.

Mục tiêu coverage **≥70% lines và branches** cho mã ứng dụng FE/BE. Báo cáo công khai phạm vi collectCoverageFrom/exclusions (generated/bootstrap), không chỉ đo vài helper rồi suy ra toàn hệ thống. Chưa có số liệu không được ghi “0%” như kết quả đã đo.

Để chạy đủ backend, tạo database test riêng rồi chạy trong `project/backend` (thay chuỗi ví dụ bằng kết nối của môi trường test):

```powershell
$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@HOST:PORT/reqquality_test?schema=public'
$previousDatabaseUrl = $env:DATABASE_URL
try {
    $env:DATABASE_URL = $env:TEST_DATABASE_URL
    npx prisma migrate deploy
    npm run test:cov
} finally {
    $env:DATABASE_URL = $previousDatabaseUrl
}
```

Hai suite API là `test/app.integration.spec.ts` (13 kịch bản luồng lõi) và `test/domain-edge.integration.spec.ts` (9 kịch bản bộ lọc, plan/case, archive, export, null input và quyền). Unit test ở `test/project-access.spec.ts`, `test/export-filter.spec.ts` và `src/modules/domain/domain.spec.ts`.

Frontend chạy `npm run test:cov`. Browser chạy `npm run test:e2e` sau khi API/Vite/database demo đã hoạt động và Chromium đã cài bằng `npx playwright install chromium`. `e2e/workflow.spec.ts` tạo tài khoản/project riêng, đi qua toàn bộ luồng ba vai trò và baseline; `e2e/demo.spec.ts` dùng seed để kiểm tra điều hướng, CSV và bàn phím. Cấu hình tại `project/frontend/playwright.config.ts`; không chạy bộ tạo dữ liệu này trên production.

## 4. Nhật ký bằng chứng thực tế

| Ngày | Kiểm tra | Kết quả | Giới hạn |
| --- | --- | --- | --- |
| 22/09/2026 | `docker compose config --quiet` | Thành công, exit 0 | Chỉ xác nhận cấu hình Compose hợp lệ |
| 22/09/2026 | Docker Engine trên máy triển khai | Chưa hoạt động trong lần chuẩn bị | Chưa build/run container; native PostgreSQL được chuẩn bị riêng |
| 22/09/2026 | Vercel/Render/Supabase | Đã chuẩn bị file cấu hình/hướng dẫn | Chưa deploy cloud; chưa có URL nghiệm thu |
| 22/09/2026 | `npm test -- --runTestsByPath test/project-access.spec.ts` | 48/48 test, 1 suite thành công; 15,71 giây | Unit test auth/project/quyền/throttle, chưa thay thế integration/browser hoặc coverage toàn ứng dụng |
| 23/09/2026 | `npm test -- --runTestsByPath test/domain-edge.integration.spec.ts` | 9/9 API integration thành công; 29,79 giây | Dùng PostgreSQL 15 thực, database `reqquality_test` trên local; không phải mock DB |
| 23/09/2026 | `npm run test:cov` backend, có `TEST_DATABASE_URL` | **99/99 test**, 4 suite; **77 unit + 22 API integration thực**; 15,04 giây | Không có test skipped trong lần chạy này |
| 23/09/2026 | Coverage backend cùng lần chạy | **98,10% lines · 90,45% branches · 97,36% statements · 98,24% functions** | Đạt mục tiêu backend; chưa suy ra frontend hoặc E2E browser |
| 24/09/2026 | `npm run test:cov` backend | **100/100 test**, 5 suite; **78 unit + 22 API integration thực**, không skipped | PostgreSQL 15.19 local; database test riêng |
| 24/09/2026 | Coverage backend | **98,10% lines · 90,34% branches · 97,37% statements · 98,25% functions** | Toàn bộ scope ứng dụng nêu dưới |
| 24/09/2026 | `npm run test:cov` frontend | **103/103 test**, 5 suite, không skipped | Network được giả lập tại fetch; sử dụng API client, router, query cache và component thật |
| 24/09/2026 | Coverage frontend | **94,74% lines · 88,03% branches · 94,19% statements · 89,93% functions** | Không cộng E2E vào tỷ lệ này |
| 24/09/2026 | `npx playwright test` | **2/2 kịch bản Chromium**, 12,4 giây, không pageerror | API/PostgreSQL thật trên local; chưa thử Firefox/WebKit hoặc cloud |
| 24/09/2026 | `npm run build` FE và BE | Thành công; Prisma Client generate và TypeScript/Vite/Nest build | Không đại diện build/run Docker |
| 24/09/2026 | Seed và health | ECOMM: 6 yêu cầu, 12 test, 4 lỗi, 13 execution, 3 thành viên; PRIVATE chỉ có PM; health `ok` | Seed lặp an toàn đã kiểm tra trong quá trình triển khai |
| 24/09/2026 | Responsive và keyboard | 1440/1024/390px không tràn trang; dialog Escape/trả focus, menu mobile giữ vòng Tab và Escape | Ma trận cho cuộn ngang trong bảng khi màn hình hẹp |
| 23–24/09/2026 | `npm audit --omit=dev` | 0 cảnh báo dependency production ở FE/BE | Snapshot advisory tại thời điểm chạy, không phải chứng nhận bảo mật |

Phạm vi đo backend: `src/**/*.ts`, bao gồm các module chứa nghiệp vụ export/metrics/notification; loại `src/main.ts`, `src/**/*.dto.ts`, `src/prisma/**`, `src/**/*.spec.ts`. Validation DTO được kiểm tra trực tiếp và qua API nhưng không nằm trong mẫu số coverage. Báo cáo máy tạo ở `project/backend/coverage/coverage-summary.json` và `lcov.info` (build artifacts, không commit).

Phạm vi đo frontend: `src/**/*.{ts,tsx}` gồm `App.tsx`, `lib` và toàn bộ `workspace`; loại `src/**/*.d.ts`, `src/test/**`, `src/main.tsx`. Prototype cũ được giữ ở `legacy-prototype`, không được import vào ứng dụng và không nằm trong mẫu số coverage. Báo cáo máy ở `project/frontend/coverage/coverage-summary.json`, `lcov.info`. Không giảm scope để đạt ngưỡng.

Kiểm tra đã xác minh: filter chạy phía server; sửa plan/case giữ nguyên snapshot execution; yêu cầu/plan/case lưu trữ không phá lịch sử; null input trả 400 và không tăng revision; export đúng bộ lọc, escape HTML/công thức CSV; lỗi REJECTED không tăng density; project đã lưu trữ chỉ đọc. Trình duyệt xác nhận refresh giữ dữ liệu, Dev không duyệt baseline/retest, retest PASS đóng lỗi, lưu nháp giữ bằng chứng và duyệt baseline mới làm PASS cũ mất hiệu lực. Review liên kết mới cho phép chạy lại nhưng không tạo PASS.

Bằng chứng ảnh do E2E tạo nằm trong `project/frontend/test-results`: dashboard 1440px và ma trận 1440/1024/390px; báo cáo HTML ở `playwright-report`. Đây là artifacts local được bỏ qua trong Git, có thể tái tạo bằng lệnh trên. Kết quả đủ cho bàn giao kỹ thuật local; UAT học phần, Docker runtime và nghiệm thu cloud chưa được thực hiện.
