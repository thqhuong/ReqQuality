# Ghi chú dependency — 23/09/2026

Backend giữ NestJS 11 và Prisma 6. `package-lock.json` khóa phiên bản cài đặt; sử dụng `npm ci` khi bàn giao.

- `bcrypt` nâng lên 6 để bỏ chuỗi cài đặt `node-pre-gyp → tar` có cảnh báo bảo mật. API hash/compare dùng trong đăng nhập và seed giữ nguyên.
- Override có phạm vi `@nestjs/platform-express → multer 2.3.0`: bản vá cùng major 2, sửa các lỗi xử lý multipart. Ứng dụng hiện không có endpoint upload multipart. [Release chính thức Multer 2.3.0](https://github.com/expressjs/multer/releases/tag/v2.3.0).
- Override có phạm vi `@prisma/config → deepmerge-ts 8.0.2`: đây là ngoại lệ nâng major của dependency gián tiếp để vá xử lý object graph vòng lặp. Đã kiểm tra mã Prisma 6: chỉ dùng named export `deepmerge` làm merger cho cấu hình c12. Cấu hình dự án dùng plain objects, không dùng Map, custom merge metadata hay `deepmergeInto`, là các bề mặt có thay đổi không tương thích ở v8. [Release chính thức deepmerge-ts 8](https://github.com/RebeccaStevens/deepmerge-ts/releases/tag/v8.0.0).

Các override chỉ áp dụng cho dependency cha nêu trên. Khi upstream NestJS/Prisma hỗ trợ bản đã vá, bỏ override tương ứng, cập nhật lockfile rồi chạy lại Prisma validate/migrate status, build, test và smoke đăng nhập. Nếu bổ sung Prisma config với Map hoặc custom merger, phải rà soát lại giả định tương thích.

Đã xác minh sau cài override: npm install báo **0 vulnerabilities**. Kết quả audit có thể đổi theo advisory mới; chạy lại `npm audit --omit=dev` trước một đợt triển khai mới.
