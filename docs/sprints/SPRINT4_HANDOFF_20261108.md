# Bàn giao phần Quốc Hướng ngày 08/11/2026

**Document ID:** SE121-S4-HANDOFF-20261108 | **Owner:** Trần Hữu Quốc Hướng | **Version:** 1.0.

Phần triển khai của Quốc Hướng đã được AI hoàn thiện và kiểm chứng cục bộ theo yêu cầu trực tiếp ngày 08/11. Bản bàn giao chưa phải xác nhận review của Đức Huy, nghiệm thu nhóm/GVHD hoặc bằng chứng đã nộp báo cáo. Lịch Sprint 4 kết thúc 08/11, hạn báo cáo 23:59 Asia/Saigon; Sprint 5 là 09/11–22/11.

## Thay đổi và tiêu chí bàn giao

| Issue | Kết quả kỹ thuật ngày 08/11 | Còn lại để đóng issue |
| --- | --- | --- |
| #11, Quốc Hướng | Session generation guard; response restore 200/401 cũ, logout khi restore, login/logout lặp, unmount và token ABA được kiểm tra | Đức Huy review trên revision bàn giao và tích hợp PR |
| #13, Quốc Hướng | UI gửi null khi gỡ assignment; 400/403/409 giữ form; browser thật gỡ → reload, filter người cũ không còn record | Đức Huy review và tích hợp PR |
| #14, Quốc Hướng | Tích hợp bộ lọc kết hợp, reset page/giữ URL và snapshot sáu trường, kể cả storyPoints=0; baseline không bị nháp thay | Đức Huy review, quyết định nghiệp vụ #3 và tích hợp PR |
| #18, Quốc Hướng | Nhật ký prompt, bằng chứng, báo cáo `Nhom05_20261108.md/.docx/.pdf` và hồ sơ đính chính | Review Đức Huy; phần chặn của #16/#17; xác nhận upload PDF riêng |
| #12, Đức Huy | Hỗ trợ dependency để #13 chạy được: PATCH UUID=gán, null=gỡ, bỏ trường=giữ; kiểm quyền/revision/baseline và snapshot cũ | Đức Huy review contract/code; giữ assignee gốc |
| #15, Đức Huy | Đưa increment Plan/Case đã local vào cùng bản bàn giao; 7 API regression và 4 component regression membership lịch sử đạt | Đức Huy nghiệm thu AC và Quốc Hướng review chéo; không ghi AI làm thay xác nhận nhóm |
| #16, Đức Huy | Local chạy PostgreSQL thật, đo coverage scope hiện hành và không skip | Chưa sửa CI; cần DB service, migrate, preflight fail khi thiếu DB và run URL/SHA |
| #17, Đức Huy | Integration và E2E lõi đạt, baseline/snapshot được kiểm tra hồi quy | Đức Huy đối chiếu đầy đủ từng AC/fixture trên SHA tích hợp cuối, Quốc Hướng review |

## Bằng chứng mới

Base: `63bdcb6123cffa66419607de133e8ee6575c1641`, branch `feat/se121-sprint4-requirements-testing`. Vì có increment chuẩn bị từ 23/10, bằng chứng trước commit được ràng buộc bằng SHA-256 nội dung tại [manifest](../sqa/evidence/20261108/verification.json); không gán số liệu này cho base chưa sửa. Revision sau commit có thể kiểm tra bằng fingerprint, không cần sửa ngược ngày log.

Môi trường: Windows, Node 22.17.0, PostgreSQL 15 local loopback port 55438, DB riêng `reqquality_sprint4_20261108_test`. Hai migrations từ DB trống; seed chỉ vào DB kiểm tra. Không dùng DB dev/demo/cloud. Không sửa cấu hình coverage, không hạ ngưỡng 70%.

| Kiểm tra | Lệnh trong thư mục tương ứng | Kết quả |
| --- | --- | --- |
| Frontend | `npm.cmd run test:coverage` | 8 suites, 140/140, 0 skip; statements 94.11%, branches 88.71%, functions 91.14%, lines 94.86% |
| Backend | `npm.cmd run test:cov`, có TEST_DATABASE_URL riêng | 6 suites, 109/109, 0 skip; statements 97.58%, branches 90.59%, functions 98.71%, lines 98.34% |
| Hai build | `npm.cmd run build` | Đạt frontend và backend |
| Browser | `npm.cmd run test:e2e`, API và Vite local | 3/3: demo; gỡ assignment/baseline; luồng PM/Developer/Tester đến retest |
| Hồi quy trước sửa | Jest session và payload clear, API clear trên DTO cũ | 5 test session thất bại; UI thiếu null; API từ chối null. Sau sửa các test đạt |
| Review độc lập | AI đọc diff/source/test và `git diff --check` | Chưa phát hiện lỗi mới cần chặn; không thay review thành viên |
| Báo cáo | Xuất DOCX bằng Word, kiểm PDF bằng Poppler và so văn bản | Theo mẫu submitted; xem bằng chứng report trong manifest |

Logs, coverage, ảnh 1440/1024/390 và kết quả kiểm định báo cáo tại [evidence 08/11](../sqa/evidence/20261108/). Lần chạy red ban đầu còn có lỗi lệnh/encoding ở harness; lượt UI red chọn riêng và lượt final xanh là bằng chứng dùng cho kết luận. Nguồn tiếng Việt đã được phục hồi và kiểm tra; không dùng lỗi harness như bug sản phẩm.

**CI sau khi mở PR #19:** [Run 42460892319](https://github.com/thqhuong/ReqQuality/actions/runs/42460892319) trên `146656fa0dc5bd4142bbc043e927baff24434497` có hai job xanh: frontend 140/140, backend 78 pass và **31 skipped** (ba suite integration). Build hai phía đạt, workflow chưa đo coverage. Đây là bằng chứng mới xác nhận khoảng trống #16 vẫn tồn tại; 109/109 backend không skip ở bảng trên là lượt PostgreSQL local riêng. [Log CI](../sqa/evidence/20261108/github-ci.txt). [PR bàn giao](https://github.com/thqhuong/ReqQuality/pull/19) giữ draft chờ review, không tự merge hoặc đóng issue còn AC chưa đạt.

## Đối soát tồn đọng và hồ sơ

- #2 ghi “báo cáo 11/10 đang dự thảo” đã cũ so với xác nhận ngày 14/10. Đối soát trạng thái nộp, giữ các điều kiện review chưa có bằng chứng; không tự đóng toàn bộ hoặc soạn lại bản đã nộp.
- #3 còn các quyết định nhóm (PM tự duyệt, ngoại lệ archived, vòng đời requirement). Giữ hiện trạng SRS khi sửa kỹ thuật; chưa có xác nhận của Đức Huy nên không đánh đã chốt.
- #4/#5/#8 vẫn cần review nền tảng và xác nhận hồ sơ. Báo cáo 25/10 có file không chứng minh đã upload.
- #6 Docker runtime chưa chạy trong đợt này. #7 dependency audit chưa chạy lại; không lấy số cảnh báo cũ làm số hiện tại. #9 target retest giữ trọng tâm Sprint 5.
- Đính chính `LECTURER_EVALUATION_SPRINT3.md` thành mô phỏng nội bộ, bỏ lời “thông qua” và chữ ký chưa có nguồn; giữ nguyên các báo cáo đã lưu. Cập nhật AGENTS/CODEX/chỉ mục báo cáo và nhật ký prompt.
- Giữ nguyên scripts dual-agent, evidence 25/10 và tài liệu superpowers local chưa liên quan; không xóa/reset/commit nhầm chúng. Giữ lịch sử milestone/assignee GitHub.

## Phân công tiếp theo

Quốc Hướng tiếp nhận review cho #11/#13/#14, điều phối #18 và phát triển giao diện Execution ở Sprint 5. Đức Huy review contract #12 và increment #15, hoàn thiện #16/#17, xử lý Defect/retest #9. Hai thành viên review chéo; prompt hoàn thiện trước 24/11, dashboard/thông báo/export giữ Sprint 6.

**Phê duyệt:** AI kiểm chứng kỹ thuật theo ủy nhiệm của Quốc Hướng; chưa có biên bản review Đức Huy/GVHD. AC = tiêu chí chấp nhận; SHA = revision Git; baseline = phiên bản yêu cầu đã duyệt; ABA = thay phiên rồi quay về cùng chuỗi token.
