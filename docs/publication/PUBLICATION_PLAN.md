# Kế hoạch commit và push ReqQuality đã thực hiện

> **Kế hoạch của đợt công bố 11/10/2026:** Các trạng thái bên dưới giữ bối cảnh của đợt đó. Trạng thái báo cáo hiện hành, gồm xác nhận ngày 14/10 đã nộp đúng bản 11/10 đang lưu, ở [hướng dẫn báo cáo](../../reports/README.md).

Kế hoạch được người dùng chấp thuận ngày 11/10/2026. Mục tiêu là công bố các thay đổi đã có theo thứ tự kỹ thuật và nguồn tài liệu; không dựng lịch sử từng ngày, không backdate hoặc suy kết quả kỹ thuật thành tiến độ học phần.

## Chuỗi commit

| Bước | Commit message | Nội dung |
| --- | --- | --- |
| 1 | chore(repo): define publication exclusions and file attributes | Ignore, LF/binary và archive -text |
| 2 | docs: preserve pre-implementation planning references | Nhận xét AI, đặc tả/ảnh Figma 21–22/09 |
| 3 | feat(backend): implement requirements and quality workflows | Backend/API/schema/hai migration/seed/lockfile/tests |
| 4 | feat(frontend): connect the workspace to persistent APIs | Frontend/API/router/cache/tests/prototype tham khảo |
| 5 | build: add deployment configuration and implementation evidence | Docker/nginx/Compose/cloud config và bằng chứng cũ |
| 6 | docs: reconcile sprint dates and preserve first-report history | Bản nộp lần 1, archive nháp/script và xóa báo cáo 04/10 |
| 7 | docs: align Sprint 2 specifications and archive prior analysis | Tám phân tích v2 và tám bản workspace trước rà soát |
| 8 | docs(reports): prepare the October 11 progress report | Báo cáo dự thảo, chỉ mục/agent/phạm vi/chuẩn submitted |
| 9 | chore(repo): record publication verification | Kế hoạch, phân loại nguồn, prompt và bằng chứng mới |

## Điều kiện và bàn giao

- Sao lưu bundle, diff binary và file nguồn ngoài repo; kiểm chứng hash trước sắp xếp. Làm trong worktree riêng, workspace gốc giữ nguyên.
- Mỗi commit code phải build/test được phần liên quan trên cây riêng. Lỗi trước push sửa trong commit liên quan; sau công bố dùng fix riêng.
- Ngưỡng Jest hiện có 70% cho cả bốn chỉ số; integration đủ hai suite, không skip. DB test mới riêng, guard đích trước mọi migration/seed; seed hai lần so snapshot; SQL smoke rollback; đủ hai kịch bản Chromium.
- Tài liệu hiện hành dùng relative link; archive giữ nguyên byte với manifest và ngoại lệ lịch sử. Submitted là chuẩn báo cáo; bản 11/10 chưa xác nhận nộp. Giữ ngày bằng chứng cũ.
- Nhánh `feature/reconcile-history-20261011` vào `develop`; fetch/đối chiếu base trước push, không force-push. Docker Engine không sẵn sàng được ghi NOT RUN và dùng PR nháp khi các gate bắt buộc khác đạt.
- Quốc Hướng điều phối lịch sử/frontend/tài liệu/PR; Đức Huy rà backend/migration/kiểm thử; hai thành viên review chéo. Danh tính commit thực tế, không tự thêm đồng tác giả.
- Kết thúc ở push và PR, chưa merge/deploy cloud/nộp báo cáo; khi tích hợp sau review dùng merge commit.

Kết quả và giới hạn ở [biên bản xác minh](./VERIFICATION.md). Danh sách nguồn/commit/archive/loại trừ ở [SOURCE_CLASSIFICATION.json](./SOURCE_CLASSIFICATION.json).
