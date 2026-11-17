# Sprint 4 — Triển khai và kiểm chứng bổ sung

> Mã: S4-IMPL-20261022 · Nhóm 05 · Chuẩn bị sớm ngày 22/10/2026.
> Lịch Sprint 4 chính thức: 26/10–08/11/2026. Đây là minh chứng kỹ thuật, chưa phải nghiệm thu học phần hoặc xác nhận đóng Sprint 3/4.
> Nguồn phạm vi: `Noi Dung.md`, `docs/REQQUALITY_SPRINT_PLAN.md`, `docs/srs/USER_STORIES_DETAILED.md` (US-05–US-13).

## Mục tiêu

Hoàn thiện những khoảng thiếu thực tế của luồng FR/NFR/User Story, version, Test Plan/Test Case đã có. Không xây lại CRUD/API, thay thiết kế tổng thể hoặc mở rộng sang Sprint 5. Dùng bridge thật để Antigravity triển khai và Codex review; log ghi đúng agent/công cụ đã thực thi, không giả lập kết quả khi agent chưa trả lời.

## Phân công học phần và quy tắc

| Hạng mục | Người phụ trách | Review chéo |
| --- | --- | --- |
| S4-01 — Bộ lọc yêu cầu và xem đủ snapshot (US-06, US-09) | Quốc Hướng, trưởng nhóm | Đức Huy đối chiếu dữ liệu/test |
| S4-02 — Bộ lọc Test Case (US-13) | Đức Huy | Quốc Hướng kiểm tra tích hợp/giao diện |
| S4-03 — Giữ membership lịch sử khi archive (US-10, US-11) | Đức Huy | Quốc Hướng review quy tắc và UI |
| S4-04 — Kiểm chứng và minh chứng sprint | Cả hai | Hai người xác nhận trước nghiệm thu học phần |

Code AI tạo ra là bản triển khai kỹ thuật; không ghi hai thành viên đã hoàn thành/review nếu chưa xác nhận.

## Phần đã có, giữ nguyên

- FR/NFR/User Story, snapshot bất biến, baseline tách nháp, submit/approve, optimistic revision.
- Test Plan/Test Case nhiều–nhiều, steps/data/expected result; liên kết nhiều baseline, review từng link.
- JWT/RBAC theo membership project, project archived chỉ đọc; không thêm AI vào sản phẩm.
- Case chưa liên kết vẫn được lưu trong thư viện; chỉ execution mới bắt buộc baseline đã review. Ưu tiên SRS thay quy tắc “không có case mồ côi” quá rộng trong CODEX.md.
- Không sửa báo cáo đã nộp hoặc tự nộp báo cáo, push, deploy hay reset database.

## S4-01: bộ lọc yêu cầu và snapshot đầy đủ

- RequirementsPage: bổ sung priority và assignee vào search/type/status hiện có; dùng API và URL search params sẵn có.
- Giữ tổ hợp filter khi mở chi tiết/quay lại, đổi filter reset page về 1; empty/no-results và xóa filter rõ ràng.
- History/compare dùng đúng trường của từng version, gồm title, description, acceptanceCriteria, type, priority, storyPoints; hiển thị storyPoints=0 đúng, không biến thành dấu gạch.
- Phân biệt head/baseline và metadata sửa/duyệt hiện có. Không lấy thuộc tính của requirement hiện hành để điền snapshot cũ.
- RTL kiểm tra request query tổ hợp, page reset và thuộc tính snapshot khác nhau/zero.

## S4-02: tra cứu Test Case

- CasesPage: bổ sung testPlanId, priority và needsReview vào search/status; needsReview có cả true/false, không đánh đồng kết quả execution với trạng thái case.
- Giữ filter qua navigation/detail/back và phân trang; đổi filter reset page.
- API hiện đã hỗ trợ, không thêm endpoint/schema mới. Dùng lại component Select và style hiện có.
- RTL kiểm tra combined filters, false được gửi đúng và role chỉ đọc vẫn được lọc.

## S4-03: membership với hiện vật lưu trữ

Lỗi cần sửa: CaseEditor/PlanEditor gửi ID của association đã archive trong khi API validation từ chối; updateCase còn có thể xóa membership của plan ARCHIVED gián tiếp.

Quy tắc triển khai được chọn trong phiên này:

- Chỉnh case đang hoạt động giữ nguyên các membership hiện có thuộc plan ARCHIVED, kể cả payload chỉ chứa các plan hoạt động.
- Chỉnh plan đang hoạt động giữ nguyên các membership hiện có với case DEPRECATED.
- Không được tạo membership mới đến plan/case đã archive/deprecate, kể cả cùng project. Không được liên kết chéo project.
- UI chỉ cho chỉnh phần membership đang hoạt động; hiển thị các membership đã lưu trữ riêng với chú thích được giữ cho lịch sử. Không âm thầm xóa quan hệ bị ẩn.
- Giữ revision/RBAC/transaction hiện có; không sửa nội dung snapshot execution cũ. Không bổ sung hardening đồng thời chưa tái hiện ngoài hạng mục này.
- API integration thật kiểm tra: sửa tiêu đề còn hợp lệ sau archive; thay phần membership hoạt động vẫn giữ phần archived; ID archived chưa từng liên kết và ID khác project bị từ chối; stale revision không ghi dở dang.

## Kiểm chứng bắt buộc

- Viết regression trước, chứng minh thất bại do thiếu hành vi, rồi sửa và chạy lại.
- Frontend: `npm --prefix project/frontend test`, `npm --prefix project/frontend run build`.
- Backend: `npm --prefix project/backend test`, `npm --prefix project/backend run build`; integration dùng database riêng `reqquality_test` trong .env đã có. Không in connection strings/secret.
- PostgreSQL local đã được khởi động lại từ data directory hiện hữu, không init/reset dữ liệu.
- Bridge: request/response đúng run/session/hash, status và lệnh kiểm chứng lưu trong `scripts/.bridge_state/` bị Git ignore.
- Ghi test counts, lỗi/giới hạn và file thay đổi vào nhật ký sau khi chạy; không tự đánh dấu nghiệm thu nhóm/GVHD.

## Tình trạng ban đầu

- Audit tĩnh ngày 22/10 xác nhận core Sprint 4 đã có; các increment trên bám vào AC đang thiếu hoặc lỗi tái hiện được.
- Database lần chạy trước bị dừng, gây 22 test integration lỗi kết nối; đã khởi động PostgreSQL 15.19 local ngày 22/10 để đối chiếu baseline.
- Lượt bridge AI thật sẽ được ghi riêng, phân biệt startup/integration test với kết quả triển khai sản phẩm.

## Kết quả triển khai kỹ thuật ngày 23/10/2026

Nhánh làm việc: `feat/se121-sprint4-requirements-testing`. Các thay đổi sản phẩm được thực hiện qua Codex CLI và bộ thực thi Python của bridge (`--executor local`). Launcher Antigravity trên IDE hiện có báo `command 'workbench.action.chat.newChat' not found`; không ghi nhận lượt phối hợp tự động hai AI là đã thành công.

| Increment | Kết quả đã kiểm chứng |
| --- | --- |
| S4-01 | Lọc priority/assignee theo API `assigneeId`, giữ URL/phân trang/quay lại; lịch sử và so sánh đủ sáu trường snapshot, kể cả storyPoints=0 |
| S4-02 | Lọc plan/priority/needsReview cả true và false; giữ tổ hợp lọc qua trang chi tiết, có xóa bộ lọc và trạng thái rỗng |
| S4-03 | UPDATE chỉ thay membership hoạt động; join lịch sử archived/deprecated giữ nguyên, ID lịch sử mới/khác project vẫn bị từ chối; editor hiển thị phần lịch sử chỉ đọc |
| S4-04 | Backend 107/107, frontend 130/130; hai build đạt; review tĩnh độc lập không phát hiện lỗi cần sửa trong phạm vi thay đổi |

Kiểm tra trình duyệt phát hiện thêm lỗi menu mobile có sẵn từ CSS Sprint 3 (`780129d`): dưới 768px sidebar bị ẩn nhưng nút mở, trạng thái sidebar mở và backdrop không có quy tắc hiển thị. Bridge chỉ bổ sung 14 dòng CSS trong breakpoint hiện có, giữ nguyên test. Run `639bc1e8-ae0a-4f1a-bef3-a6ab2650113a` trả `SUCCEEDED`: frontend build đạt và **2/2 Playwright** đạt (demo/CSV/keyboard/mobile và luồng ba vai trò tạo yêu cầu → lỗi → sửa → retest). Snapshot trước cập nhật tài liệu cuối: `b91811e022555897bee91c386d8119e8ba56bcd19bfb23bc34768242df5cf741`.

- Hồi quy trước sửa S4-03: API 4 lỗi/3 đạt; RTL sau hiệu chỉnh selector nhãn có hướng dẫn: 4 lỗi. Sau sửa, toàn bộ các ca này đạt trong suite đầy đủ.
- Coverage toàn cục (dòng/nhánh): backend **98,34% / 90,59%**, frontend **95% / 88,60%**; các ngưỡng Jest ≥70% đều đạt. Coverage mã nguồn này không phải chỉ số coverage yêu cầu trong sản phẩm.
- Bridge bổ sung resume bằng UUID tường minh và `PATCH_FILE` atomic theo hash, giữ LF/CRLF. Bộ kiểm thử công cụ: **71 ca chạy, 70 đạt, 1 skip** do quyền symlink Windows; junction vẫn được kiểm thử.
- Run frontend `a21c0197-b5cf-4feb-ab46-e3561ca69564` đạt. Run S4-03 `58c87615-8777-4353-bec1-54ffd72a11e2` bị gián đoạn trước frontend build; không tính là thành công. Run khôi phục `bc1819b9-7fe5-426d-9215-4040efaf354e` không sửa source, chạy lại đủ bốn lệnh và trả `SUCCEEDED`; snapshot SHA-256: `22aa100c583d025d0c3df265cea2d0dbbdaa318c7d0175885d0d1da72fd48aa4`.
- Snapshot trên ghi nhận workspace trước cập nhật tài liệu kết quả này. Log vận hành nằm trong `scripts/.bridge_state/` bị Git ignore; [nhật ký prompt và minh chứng](../prompts/2026-10-23-sprint4-implementation.md) ghi các kết quả có thể đọc trong repo.

Đây là bản triển khai kỹ thuật chuẩn bị sớm. Quốc Hướng và Đức Huy cần review chéo và xác nhận kết quả thực tế trước khi ghi nhận hoàn thành trong báo cáo học phần; chưa đánh dấu nghiệm thu nhóm/GVHD hoặc nộp báo cáo Sprint 4.
