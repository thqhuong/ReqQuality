# Nhật ký prompt — triển khai kỹ thuật Sprint 4 ngày 22–23/10/2026

> Mã: PROMPT-20261023-01 · Nhóm 05 · Đề tài 119 · SE121.
> Chuẩn bị sớm cho Sprint 4 (26/10–08/11/2026); ngày 23/10 vẫn thuộc lịch Sprint 3.
> Không thay thế xác nhận review của Quốc Hướng, Đức Huy hoặc nghiệm thu của GVHD.

## Mục tiêu và input

Người dùng yêu cầu: “dùng cái này để làm sprint tiếp theo của môn se121”, sau khi đã yêu cầu phân tích và sửa `scripts/dual_agent_bridge.py`; tiếp tục thực hiện bằng các chỉ dẫn “tiếp tục”.

Input: AGENTS.md workspace/môn học, CODEX.md, phạm vi chính thức `Noi Dung.md`, `docs/REQQUALITY_SPRINT_PLAN.md`, SRS/backlog chi tiết, mã frontend/backend và các kiểm thử hiện có. [Kế hoạch increment](../sprints/SPRINT4_IMPLEMENTATION_20261022.md) ghi phạm vi, AC và phân công đề xuất: Quốc Hướng phụ trách yêu cầu/frontend, Đức Huy phụ trách SQA/backend; hai người review chéo. Việc AI triển khai không được ghi thành hai thành viên đã xác nhận hoàn thành.

## Chỉ dẫn nhiệm vụ đã dùng

```text
Đối chiếu core Sprint 4 đã có, chỉ hoàn thiện khoảng thiếu có bằng chứng.
S4-01: bộ lọc priority/assignee, giữ URL/page/detail/back; xem đủ sáu trường
snapshot bất biến, kể cả storyPoints=0. API list dùng assigneeId.
S4-02: bộ lọc Test Plan/priority/needsReview true và false, giữ navigation,
phân trang, xóa lọc và kết quả rỗng; dùng API hiện có.
S4-03: viết regression trước. UPDATE giữ join lịch sử của plan ARCHIVED/case
DEPRECATED đang liên kết, kể cả payload [] hoặc active-only; chấp nhận ID
lịch sử đã có trong payload đầy đủ, từ chối ID lịch sử mới/khác project.
CREATE vẫn strict; giữ revision/RBAC/Serializable transaction và snapshot execution.
Editor chỉ chọn phần hoạt động, hiển thị liên kết lịch sử riêng với chú thích chỉ đọc.
Mọi thay đổi sản phẩm qua bridge WRITE_FILE/PATCH_FILE; đọc hash hiện tại.
Kiểm chứng bằng test/build thật; DONE chỉ thành công sau parent verification.
Không reset/seed/migrate DB, thay secret, sửa báo cáo đã nộp, commit/push/deploy.
```

Khi Playwright phát hiện menu mobile bị ẩn, chỉ dẫn bổ sung giới hạn sửa `index.css` trong breakpoint ≤768px: hiện nút menu, `.sidebar.open` và backdrop. Giữ nguyên test để kiểm tra keyboard/focus/Escape, không đổi giao diện tổng thể.

## Output

- `project/frontend/src/workspace/requirements.tsx`: bộ lọc và nội dung snapshot/history/compare.
- `project/frontend/src/workspace/testing.tsx`: bộ lọc Test Case, lựa chọn membership hoạt động và thông tin lịch sử trong hai editor.
- `project/frontend/src/lib/domain.ts`: kiểu storyPoints của Version và nhãn needsReview.
- `project/backend/src/modules/tests/tests.service.ts`: UPDATE chỉ thay phần membership hoạt động; giữ nguyên các hàng join lịch sử.
- `project/frontend/src/index.css`: khôi phục điều hướng mobile bị thiếu quy tắc hiển thị từ bản CSS Sprint 3 (`780129d`), thêm 14 dòng trong media query hiện có.
- Regression mới: 23 frontend tests cho S4-01/02, 4 RTL membership và 7 backend integration membership.
- Công cụ: resume session bằng UUID tường minh, PATCH_FILE thay thế chính xác theo hash và atomic, bảo toàn LF/CRLF; hướng dẫn vận hành và các quy tắc baseline trong CODEX.md được hiệu chỉnh theo SRS.

## Kiểm chứng thực tế

| Lệnh/kiểm tra | Kết quả ngày 23/10 |
| --- | --- |
| Backend `npm test` | 6 suites, **107/107 đạt**; integration chạy trên database riêng `_test`, không skip |
| Frontend `npm test` | 7 suites, **130/130 đạt** |
| Backend `npm run build` | Prisma generate và Nest build đạt |
| Frontend `npm run build` | TypeScript và Vite build đạt, kiểm chứng lại sau sửa CSS |
| Backend `npm run test:cov` | 107/107 đạt; lines 98,34%, branches 90,59%, statements 97,58%, functions 98,71% |
| Frontend `npm run test:cov` | 130/130 đạt; lines 95%, branches 88,60%, statements 94,21%, functions 90,77% |
| Frontend `npm run test:e2e` | **2/2 Playwright đạt**, 19,4 giây sau sửa mobile CSS |
| Bridge unittest | 71 ca chạy, **70 đạt, 1 skip** do quyền symlink Windows; junction vẫn đạt |
| `py_compile`, bridge `--doctor`, `git diff --check` | Đạt; doctor xác nhận cài đặt, không tự chứng minh Antigravity chat hoạt động |

Các ngưỡng coverage toàn cục ≥70% của Jest đều đạt. Đây là coverage mã nguồn; không đồng nhất với coverage yêu cầu hoặc bằng chứng PASS của phiên bản yêu cầu trong sản phẩm. Coverage thu trước bản sửa CSS cuối, vốn không thay TypeScript hay nằm trong tập instrument của Jest.

Bằng chứng RED trước S4-03: backend 4 lỗi/3 đạt; frontend 4 lỗi sau khi sửa selector fixture để khớp accessible name chứa hướng dẫn. Lần selector fixture lỗi ban đầu không được tính là lỗi sản phẩm. Các ca từ chối ID không hợp lệ và stale revision vẫn đạt. Sau triển khai, các ca hồi quy đạt trong suite đầy đủ.

Playwright lần đầu: workflow ba vai trò đạt; demo timeout tại `demo.spec.ts:84` vì nút menu mobile bị CSS ẩn. DOM/ảnh và review độc lập xác nhận locator vẫn đúng, đồng thời `.sidebar.open`/backdrop cũng thiếu quy tắc hiển thị. Sau bản vá CSS, giữ nguyên hai test và cả hai đạt.

Review tĩnh độc lập không phát hiện lỗi cần sửa trong các increment sau triển khai; review tĩnh không được ghi thay kết quả runtime.

## Lượt bridge, gián đoạn và giới hạn

| Run ID | Thực tế và kết quả |
| --- | --- |
| `09935bb0-20df-40f2-8153-681e6e8d3fb5` | Antigravity CLI mở IDE nhưng renderer báo `command 'workbench.action.chat.newChat' not found`; hủy trước khi ghi source, không có response agent |
| `d3901779-a03e-4559-8a9b-873122f40003` | Codex CLI + local executor; đang triển khai frontend thì gặp giới hạn usage, không ghi là hoàn thành |
| `a21c0197-b5cf-4feb-ab46-e3561ca69564` | Resume đúng session sở hữu; S4-01/02 đạt 126 frontend tests/build, parent xác minh và trả `SUCCEEDED` |
| `58c87615-8777-4353-bec1-54ffd72a11e2` | S4-03 đã sửa, backend107/frontend130 và backend build đạt; tiến trình parent bị dừng bất ngờ trước thực thi frontend build, không tính thành công |
| `bc1819b9-7fe5-426d-9215-4040efaf354e` | Lượt khôi phục không sửa source; parent chạy lại đủ hai test/hai build, trả `SUCCEEDED` |
| `639bc1e8-ae0a-4f1a-bef3-a6ab2650113a` | Sửa CSS mobile tối thiểu; parent xác minh frontend build và 2 Playwright, trả `SUCCEEDED` |

Session Codex được chọn tường minh: `01a163ec-400c-7f21-85e7-2a31814131f4`; không resume bằng `--last`. Hash snapshot của lượt khôi phục là `22aa100c583d025d0c3df265cea2d0dbbdaa318c7d0175885d0d1da72fd48aa4`; lượt mobile là `b91811e022555897bee91c386d8119e8ba56bcd19bfb23bc34768242df5cf741`. Các hash ghi workspace lúc verification, trước cập nhật tài liệu kết quả cuối này. Log gốc và state theo run nằm trong `scripts/.bridge_state/` bị Git ignore.

PostgreSQL local 54329 được khởi động lại từ data directory hiện có để chạy kiểm chứng. Sau gián đoạn tiến trình, database cũng không phản hồi và được khởi động lại trước lượt xác minh mới. Không init/reset/seed hoặc đổi connection string; kiểm thử API tạo dữ liệu riêng trên database test. Kịch bản browser dùng demo đã có và tài khoản/project mới cho luồng ba vai trò.

Antigravity tự động **chưa kết nối thành công** trên IDE hiện có. Phần triển khai thật sử dụng Codex CLI với Python executor (`local`), không được gọi là hai agent AI đã phối hợp thành công. Hướng dẫn `scripts/README-dual-agent.md` về mailbox thủ công, quyền, resume và kiểm tra hash hiện chỉ có local, chưa xuất bản cùng bàn giao 08/11.

Chưa commit/push/deploy, gửi báo cáo hoặc xác nhận nghiệm thu nhóm/GVHD. Các thay đổi ở nhánh `feat/se121-sprint4-requirements-testing` để Quốc Hướng và Đức Huy review trước khi ghi nhận trong hồ sơ học phần.
