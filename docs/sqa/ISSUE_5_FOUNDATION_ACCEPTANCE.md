# Kiểm chứng nền tảng backend — Issue #5

**Document ID:** SE121-SQA-ISSUE05-20261112 · **Version:** 1.0 · **Ngày:** 12/11/2026 (Asia/Saigon).

**Trạng thái:** Kiểm chứng kỹ thuật local PASS; chờ review chéo và xác nhận các quyết định nghiệp vụ ở #3. Không phải biên bản Đức Huy/Quốc Hướng hoặc GVHD đã nghiệm thu. Giữ nguyên assignee Đức Huy và reviewer Quốc Hướng theo [issue #5](https://github.com/thqhuong/ReqQuality/issues/5); người dùng yêu cầu thực hiện phần kiểm chứng trong phiên làm việc này.

## Phạm vi, revision và môi trường

- Nhánh riêng `test/issue-5-foundation-acceptance`, tạo từ `origin/develop` tại `63bdcb6123cffa66419607de133e8ee6575c1641`, đúng luồng feature → develop của issue. Tên nhánh được cập nhật theo yêu cầu ngày 12/11; không đổi nội dung kiểm chứng. Không đưa increment Sprint 4 chưa tích hợp vào kết quả Sprint 3.
- Mã bộ kiểm chứng/hợp đồng: `2eba4a820cca9b734591a9cdf2515f9a1880ca88`. Nội dung backend lúc chạy được ràng buộc bằng SHA-256 tại [manifest](evidence/issue-5/20261112/run-2/verification.json) và [đối chiếu revision nguồn](evidence/issue-5/20261112/run-2/source-revision.json). Commit hồ sơ sau đó không thay mã được kiểm thử.
- Windows; Node **24.22.1**, PostgreSQL **15.19**. Dùng dependencies cài riêng bằng `npm ci` theo lockfile của nhánh; không nâng dependency/đổi scope hoặc threshold coverage. Node 24 đáp ứng engines `>=22`; không gán lượt chạy này cho Node 22 của hồ sơ cũ.
- Database mới `reqquality_issue5_20261112_mwcdfgrc_test`, localhost:5433. Không migration/seed/reset vào DB demo, không đổi `.env`, không dừng frontend/API đang dùng. DB test và log được giữ để đối chiếu, không tự xóa dữ liệu.
- Lượt thành công: **00:06:36–00:07:56 ngày 12/11/2026**, Asia/Saigon; manifest giữ UTC nguyên bản `2026-11-11T17:06:36.234Z` đến `17:07:56.413Z`.
- Không thay mã nghiệp vụ auth/project/member hoặc schema/migration trong issue này. Bổ sung bộ kiểm chứng API/SQL và tài liệu; không xây lại CRUD đã tồn tại.

## Kết quả thực tế

| Kiểm tra | Kết quả | Bằng chứng |
| --- | --- | --- |
| Prisma generate/validate, backend build | PASS | [generate](evidence/issue-5/20261112/run-2/00-prisma-generate.log), [validate](evidence/issue-5/20261112/run-2/01-prisma-validate.log), [build](evidence/issue-5/20261112/run-2/07-backend-build.log); exit code 0 trong manifest |
| Fresh migrate và status | Đủ 2 migration hoàn tất, không rolled back | [deploy](evidence/issue-5/20261112/run-2/02-migrate-deploy.log), [status](evidence/issue-5/20261112/run-2/03-migrate-status.log) |
| Seed hai lần | Full-row digest của **16 bảng** khớp, gồm `_prisma_migrations`; 15 bảng ứng dụng | [lần 1](evidence/issue-5/20261112/run-2/04-seed-first.log), [lần 2](evidence/issue-5/20261112/run-2/05-seed-second.log), seedFirst/seedSecond trong manifest |
| SQL integrity | 12 constraint bổ sung đều tồn tại/validated; 8 thao tác sai bị DB chặn | validatedConstraints/integrity trong manifest |
| Rollback SQL | Snapshot trước/sau các thao tác sai giống nhau; không lưu dữ liệu dở dang | integrityRollback=PASS |
| Backend Jest | **116/116**, 6 suite, 0 failed, **0 skipped** | [log](evidence/issue-5/20261112/run-2/08-backend-coverage.log), [Jest JSON](evidence/issue-5/20261112/run-2/jest-results.json) |
| API PostgreSQL thật | **38 test**: workflow 13, domain-edge 9, foundation mới 16 | Ba suite integration đều chạy; 78 test còn lại là unit/service |
| Coverage | Lines **98,22%**; branches **90,59%**; statements **97,56%**; functions **99,12%** | [coverage JSON](evidence/issue-5/20261112/run-2/backend-coverage.json) |
| Bảo vệ đích DB của runner | Thiếu URL, tên DB demo và DB test không trống đều exit 1 | [database-guards.json](evidence/issue-5/20261112/run-2/database-guards.json) |

Coverage giữ nguyên `jest.config.cjs`: `src/**/*.ts`, loại `main.ts`, DTO, Prisma adapter và spec; ngưỡng 70% ở cả bốn chỉ số. Không dùng kết quả này thay frontend coverage/E2E hoặc CI. Số 116 khác 109 ngày 08/11 vì lượt này dựa trên develop (100 test) + 16 test mới; chưa tích hợp 9 regression Sprint 4, không phải mất test hoặc thu hẹp phạm vi.

## Mapping AC và các trường hợp kiểm chứng

Test mới: [foundation.integration.spec.ts](../../project/backend/test/foundation.integration.spec.ts). Test bổ trợ: [project-access.spec.ts](../../project/backend/test/project-access.spec.ts), [app.integration.spec.ts](../../project/backend/test/app.integration.spec.ts), [domain-edge.integration.spec.ts](../../project/backend/test/domain-edge.integration.spec.ts). Hợp đồng request/response/status: [FOUNDATION_API.md](../architecture/FOUNDATION_API.md).

| AC/công việc issue #5 | Kiểm chứng | Kết luận kỹ thuật |
| --- | --- | --- |
| Đối chiếu auth/project/member với API | Hợp đồng mới ghi đủ endpoint, body, response, validation, status và ngoại lệ; F01/F08/F09 | PASS implementation hiện có; ngoại lệ #3 chưa được nhóm duyệt |
| Login đúng/sai và dữ liệu user công khai | F01, F11; unit Identity/JWT | PASS, không trả password hash |
| JWT hết hạn/sai chữ ký/issuer/audience | F02 có 4 case ký JWT thật, không mock; thiếu token ở F03 | PASS: 401 |
| Role theo membership, không tin role trong token | F03, F04 (Developer/Tester), F05; global guard/service qua HTTP thật | PASS: đọc đúng quyền, mutation sai quyền 403 |
| Đổi quyền/gỡ membership khi token còn hiệu lực | F06 | PASS, token cũ nhận quyền hiện hành/403 sau gỡ |
| ID project/member khác project | F05, domain-edge và unit | PASS: project ngoài membership 403, member ID không thuộc project 404; dữ liệu không đổi |
| Bảo vệ PM cuối cùng | F07 và **F12 hai request hạ quyền đồng thời** | PASS: còn đúng 1 PM; một request thành công, một request 409 |
| Key/member trùng, tài khoản mời không tồn tại/inactive | F08/F11 | PASS: 409/404, không ghi nửa membership |
| DTO/query/ngày sai | F09 và unit DTO | PASS: 400, không tạo/sửa project |
| ARCHIVED | F10 và workflow/domain-edge | PASS theo hành vi hiện có: đọc được, membership/domain writes bị chặn; ngoại lệ metadata/restore xem dưới |
| Fresh migrate/status | 2 migrations trên DB trống, finished_at có giá trị, rolled_back_at null | PASS |
| Seed lặp | So toàn bộ hàng/cột, ID, timestamps, hash mật khẩu và lịch sử trên 16 bảng | PASS |
| CHECK/FK bổ sung và rollback | SQL sai kiểm current/approved version owner, coverage requirement/case/version, execution case, defect execution/source | PASS: 7 lỗi FK 23503 và 1 CHECK 23514; dữ liệu sau thử không đổi |
| Unit/integration đầy đủ, không skip | 6 suite/116 test và 4 coverage metrics | PASS local, không phải CI |
| Quốc Hướng review chéo, nhóm chốt #3 | Chưa có xác nhận trong phiên này | **PENDING HUMAN REVIEW**, không tự đánh đã nghiệm thu |

## Ma trận quyền nền tảng đã kiểm chứng

| Thao tác | PM | Developer | Tester | Người ngoài project |
| --- | --- | --- | --- | --- |
| GET project/member | 200 | 200 | 200 | 403 |
| PATCH project hoạt động | 200 | 403 | 403 | 403 |
| POST/PATCH/DELETE membership hoạt động | Thành công theo hợp đồng; giữ PM cuối | 403 | 403 | 403/404 tùy scope |
| Đọc project/member ARCHIVED | 200 | 200 | 200 | Không có quyền membership |
| Ghi membership ARCHIVED | 403 | 403 | 403 | 403 |
| PM PATCH metadata/status ARCHIVED | **Implementation cho phép** | 403 | 403 | 403 |

Mọi người đã xác thực được tạo project mới và trở thành PM của project đó. Vai trò Developer/Tester ở một project không ngăn người đó tạo project khác; không có role toàn cục. Thêm thành viên là thêm tài khoản đã đăng ký, chưa có invitation email.

## Phụ thuộc #3 và việc ngoài phạm vi

- **Ngoại lệ ARCHIVED:** code hiện cho PM sửa metadata/status project đã lưu trữ, kể cả đổi tên/khôi phục. F10 kiểm chứng chính xác hiện trạng này; không tự đổi chính sách hoặc ghi nhóm đã chấp thuận. Quốc Hướng và Đức Huy cần xác nhận ở #3.
- PM tự approve requirement, vòng đời tiến độ requirement và xác nhận retest sau resolve vẫn là các quyết định/việc riêng #3/#9. Không sửa chúng trong issue #5.
- CI thiếu PostgreSQL/coverage thuộc #16; Docker runtime thuộc #6; dependency audit thuộc #7. Lượt kiểm chứng này không đóng thay các issue đó.
- Bàn giao này không phải xác nhận Đức Huy đã trực tiếp chạy/review hoặc nhóm/GVHD đã nghiệm thu. Giữ assignee và trạng thái issue, không sửa báo cáo đã nộp. Ngày 12/11 người dùng yêu cầu push nhánh và tạo PR vào develop; yêu cầu này không bao gồm merge hoặc xác nhận review thay thành viên.

## Cách tái tạo

Từ worktree/checkout chứa thay đổi issue #5, chuẩn bị Node >=22, dependencies theo lockfile và PostgreSQL. Tạo **database trống riêng**, có tên kết thúc `_test`; đặt TEST_DATABASE_URL bằng kết nối thật của database đó. Runner không tự tạo/reset/xóa database.

```powershell
Set-Location project/backend
npm.cmd ci
$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@localhost:5433/reqquality_issue5_fresh_test?schema=public'
$env:FOUNDATION_EVIDENCE_DIR = Join-Path (Get-Location) 'coverage/foundation-new-run'
node scripts/verify-foundation.cjs
```

Runner đặt DATABASE_URL cho các child process bằng TEST_DATABASE_URL đã kiểm tra, áp migration, seed hai lần, kiểm SQL, build và chạy Jest coverage. Không chép cấu hình test vào `.env` demo; không chạy lại cùng DB đã có dữ liệu. Bằng chứng lần tái tạo mới phải có thời điểm/path riêng, không ghi đè hồ sơ này.

## Ghi nhận môi trường và review tiếp theo

Lượt đầu [run-1](evidence/issue-5/20261112/run-1/verification.json) đã qua migrate/seed/SQL nhưng dừng tại generate do dùng dependency junction trỏ sang Prisma DLL đang được demo giữ trên Windows. Đây là lỗi harness/môi trường, không coi là bug sản phẩm. Đã tách dependencies, chuyển generate trước khi nạp native engine và chạy lại trên DB mới; run-2 mới là kết quả PASS. Giữ log đầu để không che lỗi thực thi.

Đức Huy tiếp nhận và đối chiếu phần kỹ thuật/migration; Quốc Hướng review ma trận quyền/hợp đồng cùng các ngoại lệ #3. Hai thành viên ghi xác nhận trên revision bàn giao trước khi đóng #5. Không cần triển khai lại CRUD hoặc mở rộng tính năng để hoàn tất việc review này.

## Document control

| Version | Ngày | Nội dung | Review |
| --- | --- | --- | --- |
| 1.0 | 12/11/2026 | Thực thi kiểm chứng mới trên worktree từ develop; bổ sung 16 API test, runner, hợp đồng và evidence | Kỹ thuật local PASS; chờ review chéo/nhóm |

AC: tiêu chí chấp nhận; SHA: revision Git; JWT: token xác thực; RBAC: quyền theo vai trò; FK: khóa ngoại; CHECK: ràng buộc kiểm tra; PM: Project Manager.
