# ReqQuality — Kế hoạch cải tổ và sổ theo dõi triển khai

> **Trạng thái hiện hành ngày 14/10/2026:** Người dùng xác nhận đã nộp báo cáo lần 2 ngày 11/10 đúng bộ bản đang lưu; giữ nguyên ba file báo cáo. Ngày xác nhận không phải ngày thực nộp. Trạng thái nộp và hạn cuối riêng 26/12 ở [hướng dẫn báo cáo](../reports/README.md); checklist kỹ thuật không tự xác nhận nhóm/GVHD đã nghiệm thu. Tài liệu tổng hợp các quyết định và bằng chứng có ngày, không phải bản chụp nguyên trạng ngày 22/09.

> Mã: `DOC-IMPL-20260922` · Cập nhật lịch: 27/09/2026 · Nhóm 05, SE121.
> Chủ trì: Trần Hữu Quốc Hướng; phối hợp: Nguyễn Lê Đức Huy.
> Người dùng đã yêu cầu triển khai kế hoạch ngày 22/09/2026. Đây là kế hoạch triển khai được chấp nhận; dấu hoàn thành chỉ ghi sau khi có bằng chứng.

> **Hiệu chỉnh trạng thái báo cáo ngày 27/09/2026:** Các checklist và bằng chứng kỹ thuật trong tài liệu này phản ánh workspace/prototype được chuẩn bị trước, không phải tiến độ chính thức của sinh viên trong Sprint 1. Báo cáo lần 1 chỉ ghi nhận hoạt động tìm hiểu. Các hạng mục phân tích - thiết kế được xếp vào Sprint 2 từ 28/09 đến 11/10 và chỉ được báo cáo hoàn thành sau khi nhóm thực hiện, review và nghiệm thu.

## 1. Mục tiêu và quyết định

Chuyển ReqQuality từ prototype dùng React state thành ứng dụng lưu dữ liệu qua NestJS/PostgreSQL; thiết kế trực tiếp trong React, ưu tiên luồng yêu cầu → kiểm thử → lỗi chạy xuyên suốt. Phạm vi chính thức và các hạn học phần theo [Noi Dung.md](../Noi%20Dung.md). [AppImprovement.md](../AppImprovement.md) là nguồn nhận xét AI, không phải nhận xét hoặc phê duyệt của GVHD, cũng không phải lệnh tự động nộp báo cáo hay thực hiện thao tác ngoài phạm vi.

- Giữ React/TypeScript, NestJS, Prisma 6 và PostgreSQL. Demo dự kiến Vercel/Render/Supabase; Docker/local là phương án dự phòng.
- Không bổ sung AI/RAG, tích hợp Git, CI/CD dashboard, static analysis hoặc Quality Gate vào sản phẩm Đồ án 1.
- Bản yêu cầu đang soạn không thay thế baseline đã duyệt. Chỉ khi duyệt baseline mới, các liên kết test mới cần rà soát.
- Mỗi lần lưu nội dung yêu cầu tạo snapshot bất biến. Liên kết Requirement–TestCase duy nhất theo cặp ID; không chứa `defectId`.
- Lưu revision test, nội dung test và tập phiên bản yêu cầu ở từng execution. PASS cũ không xác minh baseline/revision mới.
- Rà soát liên kết và chạy test là hai hành động độc lập. Rà soát yêu cầu A không gỡ cảnh báo của yêu cầu B trên cùng test.
- Hỗ trợ lỗi từ execution FAILED và lỗi thủ công có phiên bản yêu cầu. Retest tạo execution mới, giữ nguyên nguồn phát hiện.
- PM duyệt yêu cầu, quản lý thành viên/phân công; Developer xử lý lỗi được giao đến RESOLVED; Tester retest để CLOSED/REOPENED. Quyền lấy từ membership của project.
- Lưu lịch sử, archive/deprecate hiện vật đã có bằng chứng; kiểm soát revision và transaction ở các thao tác quan trọng.
- Database phát triển mới; seed lặp an toàn, không xóa toàn bộ database, không tự chạy trong production.

## 2. Các đợt và trách nhiệm

| Đợt | Quốc Hướng — trưởng nhóm | Đức Huy | Kết quả cần kiểm chứng |
| --- | --- | --- | --- |
| Nền tảng | Shell, UI đăng nhập/project/yêu cầu; tích hợp | Schema/migration, JWT/membership, API yêu cầu, test harness | Lưu yêu cầu qua API, refresh còn dữ liệu |
| Luồng lõi | UI version/approval, review link và truy vết | Baseline/suspect, test/execution, lỗi/retest | Luồng ba tài khoản chạy đủ từ yêu cầu đến đóng/mở lại lỗi |
| Hoàn thiện | Project/member/backlog, bộ lọc và điều hướng | Test Plan, lịch sử, API lọc/phân trang/quyền | Các thao tác nghiệp vụ dùng dữ liệu thật |
| Bàn giao | Dashboard/thông báo/export, demo, hướng dẫn | Metrics, kiểm thử tích hợp/hệ thống | Dashboard/export khớp DB, khởi tạo được từ database trống |

Đây là trình tự kỹ thuật tham khảo, không thay thế trạng thái học phần. Sprint 2 bắt đầu ngày 28/09/2026 với phân tích và thiết kế; Sprint 3 bắt đầu ngày 12/10/2026 với nền tảng sản phẩm. Các mốc cứng vẫn được giữ: prompt trước 24/11, bản thảo trước 01/12, demo trước 08/12 và kết thúc học phần 26/12/2026. Sprint 8 từ 21/12 đến 26/12 dành cho nghiệm thu cuối và dự phòng. Hai thành viên review chéo mỗi đợt.

## 3. Checklist nghiệm thu

- [x] Ghi quyết định kế hoạch, phạm vi, vai trò và prompt triển khai.
- [x] Migration mới, seed thương mại điện tử 6 yêu cầu/12 test/4 lỗi/13 execution và project thứ hai; chạy lại seed giữ dữ liệu.
- [x] Backend: xác thực JWT, đăng ký/đăng nhập, project/member và quyền theo project; kiểm chứng unit/API thực.
- [x] Backend: CRUD yêu cầu, snapshot, submit/approve, kiểm soát revision và cảnh báo suspect; kiểm chứng API thực.
- [x] Backend: Test Plan/Case, liên kết nhiều–nhiều, rà soát độc lập, execution snapshot; kiểm chứng API thực.
- [x] Lỗi từ test/thủ công, phân công, resolve, retest, lịch sử và archive.
- [x] Ma trận hai chiều, trạng thái hiện hành tách lịch sử và nhiều liên kết không nhân số liệu.
- [x] Dashboard có số liệu thật, mẫu số 0 rõ ràng, thông báo và export theo bộ lọc.
- [x] Router/API client/TanStack Query, UI tiếng Việt, loading/error/empty/read-only.
- [x] Kiểm tra responsive 1440/1024/390, keyboard/focus, form execution không giữ dữ liệu test trước.
- [x] Backend: 100/100 test (78 unit + 22 API/PostgreSQL); coverage 98,10% lines và 90,34% branches ngày 24/09.
- [x] Frontend: 103/103 test, coverage 94,74% lines/88,03% branches; 2/2 kịch bản E2E Chromium với API thật.
- [x] Hướng dẫn local/Docker và cấu hình demo cloud; ghi rõ mức kiểm chứng thực tế.
- [x] Đồng bộ kiến trúc/SRS/SQA và minh chứng nghiệm thu với mã hiện hành.

## 4. Các tình huống bắt buộc

1. Lưu nháp giữ baseline cũ; duyệt mới đánh suspect; hai lần cập nhật cùng revision trả xung đột.
2. PASS cũ không xác minh cấu hình mới; review không tạo PASS; PASS không tự review.
3. Một test gắn hai yêu cầu; review từng liên kết và giữ cảnh báo còn lại.
4. Một execution sinh nhiều lỗi không tăng coverage; lỗi thủ công không tạo coverage.
5. Retest tạo execution mới; PASS đóng, FAIL mở lại, BLOCKED/SKIPPED giữ RETEST.
6. Developer không approve/close; thành viên project khác không đọc/sửa bằng đổi ID.
7. Transaction lỗi không để lại dữ liệu một nửa; archive giữ lịch sử.
8. Refresh/deep link/back giữ ngữ cảnh; chuyển project không dùng cache project trước.
9. Lỗi API giữ dữ liệu form; submit không gửi trùng; form test mới có outcome/notes sạch.
10. Chỉ số xử lý chính xác test nhiều liên kết, chưa chạy, BLOCKED/SKIPPED, lỗi mở lại và mẫu số 0.

## 5. Nguồn hiện hành và lịch sử

[Biên bản công bố ngày 11/10/2026](publication/VERIFICATION.md) ghi lần kiểm chứng mới trên clone sạch: build FE/BE, 100 backend tests, 103 frontend tests, hai kịch bản Chromium, migration/seed và integrity; Docker runtime NOT RUN. Đây là kiểm chứng kỹ thuật do AI chạy, tách với review/UAT học phần. Các số liệu 24/09 dưới đây giữ nguyên.

**Mức kiểm chứng 24/09:** hoàn tất triển khai và nghiệm thu kỹ thuật local theo checklist trên; build FE/BE, 203 kiểm thử và 2 kịch bản trình duyệt thành công. Docker mới xác nhận cú pháp cấu hình; chưa build/run container hoặc deploy cloud. UAT của nhóm/GVHD và checklist môi trường public vẫn thực hiện riêng theo kế hoạch học phần.

- Hợp đồng API theo mã: [IMPLEMENTED_API.md](architecture/IMPLEMENTED_API.md).
- Kiến trúc và nghiệp vụ cập nhật: [IMPLEMENTATION_MODEL.md](architecture/IMPLEMENTATION_MODEL.md).
- Quy tắc nghiệm thu/SQA: [IMPLEMENTATION_ACCEPTANCE.md](sqa/IMPLEMENTATION_ACCEPTANCE.md).
- Nhật ký prompt: [2026-09-22-implementation.md](prompts/2026-09-22-implementation.md).
- Các tài liệu chuẩn bị trước ngày 22/09 và bàn giao có ngày 20/09 là nguồn lịch sử; không tự coi chúng là snapshot Git. Bàn giao `../../ToDo20-9.md` thuộc workspace HK5, nằm ngoài Git repo SE121 và chỉ tham khảo khi file có sẵn trong workspace. Các quyết định draft làm suspect, defect trong bảng link hoặc chờ duyệt Figma được thay bằng quyết định trong tài liệu này. Không suy ra việc nộp hoặc duyệt báo cáo từ việc tồn tại file.
