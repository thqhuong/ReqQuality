# Biên bản xác minh đợt công bố Git

> **Bằng chứng kỹ thuật của đợt 11/10/2026:** Giữ nguyên ngày, số liệu và giới hạn kiểm chứng bên dưới. Người dùng xác nhận ngày 14/10 đã nộp đúng bản báo cáo 11/10 đang lưu; xem [trạng thái báo cáo hiện hành](../../reports/README.md). Xác nhận nộp không bổ sung UAT hoặc nghiệm thu kỹ thuật.

Thời điểm tổng hợp: 2026-10-11T14:49:41.938309+07:00 (Asia/Saigon). Quốc Hướng điều phối; Đức Huy được phân công rà backend/migration/kiểm thử. Kiểm tra dưới đây do AI chạy trên máy local; không tự xác nhận hai thành viên/GVHD đã review hoặc nghiệm thu.

## Cây đã kiểm tra

- Revision: `2b5f7e998e6889986c33cce01a089fffc2617924`; project tree: `91a0ef44ae50d5c5de81f2f3d2b420c610b06588`.
- Clone sạch: không có môi trường thật hoặc dependencies từ workspace nguồn; chạy lại `npm ci` riêng cho backend/frontend.
- Node 22.17.0, npm 10.9.2, PostgreSQL 15.19; host local 127.0.0.1:55435, hai DB integration/E2E riêng kết thúc `_test`.
- Commit bằng chứng chỉ thêm tài liệu; project tree phải giữ nguyên so với revision trên.
- Đối chiếu 120 file code/cấu hình với bản sao nguồn: không thay đổi nội dung ngoài newline. Workspace gốc và hai commit 15/09 giữ nguyên.
- Trước commit backend `d4973ae`, cây stage `6de4ad5ba6f9a9a7b3a5c4ec3260e457ec72e01e` đã build/validate và đạt 100 test; trước commit frontend `3a24a79`, cây stage `8554fc0814f35954f21454a8e1fd5a2c6ad177a0` đã build và đạt 103 test. Các tỷ lệ coverage bằng kết quả cuối dưới đây.
- Rà soát độc lập bằng AI tại revision trên không phát hiện lỗi P1/P2; đã đối chiếu phân loại nguồn, byte archive/submitted, cấu trúc báo cáo và nội dung code/cấu hình.

## Kết quả mới

| Kiểm tra | Kết quả |
| --- | --- |
| Backend npm ci/build/Prisma validate | PASS |
| Backend coverage | 100/100 test, 5 suite; đủ 22 integration, 0 skipped |
| Frontend npm ci/build/coverage | 103/103 test, 5 suite; 0 skipped |
| BE lines / branches / statements / functions | 98.1% / 90.34% / 97.37% / 98.25% |
| FE lines / branches / statements / functions | 94.74% / 88.03% / 94.19% / 89.93% |
| Migration | Đủ 2 migration thành công trên DB riêng; migrate status và bản ghi migration đã kiểm tra |
| Seed | Hai lần chạy, full-row snapshot của 16 bảng giống nhau; ID, lịch sử và password hash không đổi |
| SQL integrity | Đủ 12 constraints; 8 thao tác SQL sai bị từ chối; rollback giữ nguyên dữ liệu |
| Playwright Chromium | 2/2 kịch bản; 0 skipped/failed/pageerror |
| Compose validation | PASS; chỉ xác nhận cấu hình |
| Docker runtime | **NOT RUN** — Docker Engine không hoạt động; PR nháp |
| Tài liệu và Git | 173 link nội bộ hiện hành hợp lệ; whitespace và quét mẫu secret không có lỗi |
| Bảo toàn | 40 file archive khớp SHA-256; 2 submitted và DOCX/PDF 11/10 nguyên byte; cấu trúc DOCX giống template sau che nội dung |
| Production npm audit | Backend: 4 moderate, 0 high/critical; frontend: 0 cảnh báo |

Ngưỡng Jest là 70% cho cả bốn chỉ số, giữ nguyên scope. Backend đo `src/**/*.ts`, loại bootstrap/DTO/Prisma/spec; frontend đo `src/**/*.ts(x)`, loại declaration/test/bootstrap. Prototype và Playwright không được cộng vào tỷ lệ Jest.

## Giới hạn và cách tái tạo

Các lệnh build, `test:cov`, Prisma và Playwright dùng cấu hình hiện có trong repo. Đặt `TEST_DATABASE_URL` và `DATABASE_URL` vào DB integration đã kiểm tra đích trước migration; kết quả JSON phải có đủ hai suite integration và 0 skipped. Với E2E, dùng DB riêng, seed trước; API/CORS/Vite/Playwright thống nhất 127.0.0.1:4000 và 127.0.0.1:5173, Vite dùng `--strictPort`, Chromium được cài bằng `npx playwright install chromium`.

Raw logs/coverage/snapshots chỉ lưu local ngoài repo; biên bản máy đọc ở [VERIFICATION.json](./VERIFICATION.json). Quét secret theo các mẫu token/private key phổ biến không phải chứng nhận không còn mọi dạng secret. Các cảnh báo dependency dev từ npm ci được lưu local; 4 cảnh báo production backend cần rà soát trong đợt nâng dependency riêng, không thay lockfile trong lần công bố lịch sử này.

Giữ nguyên các số liệu kiểm tra ngày 22–24/09 trong tài liệu nguồn. Mười link tương đối lịch sử trong archive phân tích là ngoại lệ liệt kê trong manifest; README archive ánh xạ tới nguồn hiện hành. Trong đợt kiểm chứng ngày 11/10 chưa có UAT, Docker runtime, nghiệm thu cloud hoặc xác nhận nộp báo cáo lần 2; báo cáo khi đó vẫn được ghi là dự thảo chờ hai thành viên đọc lại. Trạng thái nộp được xác nhận sau đó ngày 14/10 ở [hướng dẫn báo cáo](../../reports/README.md).
