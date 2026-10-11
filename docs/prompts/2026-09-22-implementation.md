# Nhật ký prompt — Triển khai cải tổ ReqQuality ngày 22/09/2026

> Mã: `PROMPT-20260922-01` · Nhóm 05 · Chủ trì: Quốc Hướng · Review nghiệp vụ/SQA: Đức Huy.
> Đây là nhật ký thực hiện, không phải bằng chứng đã nộp báo cáo hay nghiệm thu học phần.

## Mục tiêu và input

Chuyển prototype ReqQuality thành luồng dữ liệu thật theo nhận xét `AppImprovement.md` và kế hoạch đã trình bày trong cuộc trao đổi. Input: `AGENTS.md`, `Noi Dung.md`, snapshot `ToDo20-9.md`, mã React/NestJS/Prisma hiện có và kế hoạch cải tổ ngày 21–22/09/2026.

**Yêu cầu gốc:** “Trong project đồ án 1, tôi đã làm đc 1 chút của dự án. Dựa vào file nhận xét này, hãy plan cho việc chỉnh sửa lại cho phù hợp, cũng như đề xuất những gì bạn nghĩ là cần cải thiện ở dự án.”

**Yêu cầu triển khai:** “implement plan, use the skills in the project if necessary.”

## Chỉ dẫn nhiệm vụ đã dùng

```text
Triển khai kế hoạch ReqQuality đã chấp nhận trong repository hiện tại. Đọc quy định môn học và phạm vi chính thức trước khi sửa. Giữ stack React/TypeScript, NestJS, PostgreSQL/Prisma và phạm vi Đồ án 1. Hoàn thiện baseline/version, liên kết nhiều-nhiều, execution snapshot, lỗi thủ công/từ test và retest mới; quyền theo membership project. Kết nối giao diện tiếng Việt với API thật, làm rõ trạng thái loading/error/empty. Viết và chạy các kiểm thử có ý nghĩa; ghi đúng kết quả đo được. Không tự nộp báo cáo, gửi thư hoặc thêm AI vào sản phẩm. Giữ thay đổi sẵn có của người dùng và lưu prompt thực hiện.
```

Nội dung nhiệm vụ được biên tập để tái sử dụng, không phải bản sao cấu hình nội bộ của công cụ.

## Phân chia và output

| Phần | Trách nhiệm học phần | Sản phẩm của phiên triển khai |
| --- | --- | --- |
| Điều phối, auth/project và tích hợp | Quốc Hướng — trưởng nhóm; Đức Huy review | JWT/RBAC, project/member, DB, kiểm thử xuyên suốt |
| Schema và backend | Đức Huy; Quốc Hướng review yêu cầu | Requirement/version, tests, defects, traceability, metrics, hợp đồng API |
| Frontend | Quốc Hướng; Đức Huy review kiểm thử/lỗi | Shell/router/API client, màn nghiệp vụ, UI tiếng Việt, kiểm thử |
| Tài liệu và đóng gói | Quốc Hướng điều phối; Đức Huy đối chiếu SQA | Kế hoạch, README, Docker/Render/Vercel, mô hình, nghiệm thu |

Các agent phối hợp trên cùng workspace theo ranh giới file. Người dùng chưa yêu cầu gửi báo cáo cho GVHD trong phiên này.

## Kiểm chứng và giới hạn

- Output đang làm không được coi là hoàn tất chỉ vì đã liệt kê trong bảng.
- Trạng thái theo [kế hoạch triển khai](../REQQUALITY_IMPLEMENTATION_PLAN.md).
- Log build/test/coverage và hạn chế theo [biên bản nghiệm thu](../sqa/IMPLEMENTATION_ACCEPTANCE.md).
- Cấu hình triển khai không đồng nghĩa đã deploy; chỉ cập nhật URL cloud sau khi có bằng chứng.
- Không thay báo cáo Sprint 1/2 hoặc tự đánh dấu đề cương đã được GVHD duyệt.

## Bổ sung kiểm chứng ngày 23/09/2026

Yêu cầu tiếp tục triển khai sau các lần gián đoạn đã được giữ cùng phạm vi. Phần hỗ trợ bổ sung 48 unit test auth/project/quyền và 9 kịch bản API với project/account riêng; không mock PostgreSQL. Lần chạy tổng backend đạt 99 test (77 unit + 22 integration), coverage 98,10% lines/90,45% branches. Phát hiện và phối hợp sửa lỗi baseline của form execution bị cũ, công thức density tính cả REJECTED, filter/export và DTO nhận null. Chờ frontend/E2E trước khi xác nhận hoàn thành chung.

## Hoàn tất kiểm chứng ngày 24/09/2026

Tiếp tục từ các thay đổi đã lưu, không khởi động lại kế hoạch. Sửa hồi quy export lọc lỗi mở; sửa điều hướng sau tạo defect, trả focus khi dialog đóng trong React StrictMode và keyboard của menu mobile. Mỗi App giữ QueryClient riêng; bài kiểm thử không chia sẻ cache giữa các lần mount. Chuẩn hóa fixture phân trang theo trường `items` của API và chờ mutation hoàn tất khi kiểm thử điều hướng.

Kết quả cuối: backend 100/100 test, coverage 98,10% lines/90,34% branches; frontend 103/103 test, coverage 94,74% lines/88,03% branches; 2/2 E2E Chromium với NestJS/PostgreSQL thực. Build FE/BE thành công. Kiểm tra ảnh desktop/mobile, ba vai trò, persistence, baseline/suspect, retest, xuất CSV và bàn phím. Seed xác nhận 6 yêu cầu/12 test/4 lỗi/13 execution và project thứ hai. Áp dụng skill `emil-design-eng` của workspace cho UI/accessibility.

Đã cập nhật README, checklist và bằng chứng SQA theo kết quả thực tế. Docker chỉ xác nhận cấu hình; chưa chạy container hoặc deploy cloud. Không commit/push, gửi thư, nộp báo cáo hay thay đổi báo cáo học phần sẵn có trong lượt hoàn tất này.
