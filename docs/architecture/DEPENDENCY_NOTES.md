# Ghi chú dependency — 23/09/2026

Backend giữ NestJS 11 và Prisma 6. `package-lock.json` khóa phiên bản cài đặt; sử dụng `npm ci` khi bàn giao.

- `bcrypt` nâng lên 6 để bỏ chuỗi cài đặt `node-pre-gyp → tar` có cảnh báo bảo mật. API hash/compare dùng trong đăng nhập và seed giữ nguyên.
- Override có phạm vi `@nestjs/platform-express → multer 2.3.0`: bản vá cùng major 2, sửa các lỗi xử lý multipart. Ứng dụng hiện không có endpoint upload multipart. [Release chính thức Multer 2.3.0](https://github.com/expressjs/multer/releases/tag/v2.3.0).
- Override có phạm vi `@prisma/config → deepmerge-ts 8.0.2`: đây là ngoại lệ nâng major của dependency gián tiếp để vá xử lý object graph vòng lặp. Đã kiểm tra mã Prisma 6: chỉ dùng named export `deepmerge` làm merger cho cấu hình c12. Cấu hình dự án dùng plain objects, không dùng Map, custom merge metadata hay `deepmergeInto`, là các bề mặt có thay đổi không tương thích ở v8. [Release chính thức deepmerge-ts 8](https://github.com/RebeccaStevens/deepmerge-ts/releases/tag/v8.0.0).

Các override chỉ áp dụng cho dependency cha nêu trên. Khi upstream NestJS/Prisma hỗ trợ bản đã vá, bỏ override tương ứng, cập nhật lockfile rồi chạy lại Prisma validate/migrate status, build, test và smoke đăng nhập. Nếu bổ sung Prisma config với Map hoặc custom merger, phải rà soát lại giả định tương thích.

Đã xác minh sau cài override: npm install báo **0 vulnerabilities**. Kết quả audit có thể đổi theo advisory mới; chạy lại `npm audit --omit=dev` trước một đợt triển khai mới.

---

## Cập nhật ngày 16/11/2026 — Xử lý audit production backend (Issue #7)

Tại revision `origin/develop` (`63bdcb6`), kết quả `npm audit --omit=dev` của backend đã tăng từ 4 moderate (ngày 11/10/2026) lên **6 cảnh báo (4 moderate, 2 high)** do advisory mới và override ghim cứng `multer 2.3.0`:

- **Gỡ override `@nestjs/platform-express → multer 2.3.0`:** `@nestjs/platform-express@11.2.10` đã phụ thuộc trực tiếp `multer@2.5.0` (cùng major 2, vá `GHSA-3pph-fpjx-jg34` và `GHSA-q7qp-rjg7-q26m`), nên bỏ override trong [package.json](../../project/backend/package.json) theo đúng quy tắc đã nêu ở trên.
- **Giữ nguyên override `@prisma/config → deepmerge-ts 8.0.2`:** `prisma@6.19.3` (`@prisma/config@6.19.3`) vẫn đang sử dụng override này.
- **Đồng bộ các gói NestJS 11 & Express 5 tương thích (không đổi major, không dùng `--force`):**
  - `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/testing`: `11.2.5 → 11.2.10` (kéo theo `multer 2.3.0 → 2.5.0`, gỡ `concat-stream` và `typedarray` không còn dùng).
  - `@nestjs/swagger`: `11.4.7 → 11.4.8` (kéo theo `js-yaml 5.3.0 → 5.5.0` vá `GHSA-r3ph-w7gj-g6xm`, `@microsoft/tsdoc 0.16.0 → 0.17.1`, `swagger-ui-dist 5.32.13 → 5.34.1`).
  - Các gói gián tiếp dưới `express@5.2.1`: `body-parser 2.3.0 → 2.4.0` (vá `GHSA-27r3-jxmh-p828`) và `qs 6.16.0 → 6.17.1` (vá `GHSA-6pq8-jhm2-2vcw`).
- **Kết quả kiểm chứng ngày 16/11/2026:** `npm audit --omit=dev` trên cả backend và frontend đều báo **0 vulnerabilities**. Các cảnh báo dev-only còn lại (`13 vulnerabilities` trên `npm audit` đầy đủ của backend: `jest` 29 / `ts-jest` 29 / `@nestjs/cli` 11) không nằm trong runtime production (`Dockerfile` thực hiện `npm prune --omit=dev`) và được ghi nhận tách biệt tại [biên bản kiểm chứng Issue #7](../sqa/ISSUE_7_DEPENDENCY_AUDIT.md).

---

## Cập nhật ngày 17/11/2026 — Chốt phiên bản tech stack & gỡ Dependabot

Sau đợt cập nhật Issue #7, toàn bộ dải phiên bản `^` trong [project/backend/package.json](../../project/backend/package.json) và [project/frontend/package.json](../../project/frontend/package.json) đã được ghim cứng (`X.Y.Z`) khớp đúng với các phiên bản đã kiểm chứng trong `package-lock.json`, bổ sung `.npmrc` (`save-exact=true`), `.nvmrc` (`22.17.0`), giới hạn `engines.node` ở kênh `22.x`, và gỡ bỏ `.github/dependabot.yml` khỏi repository để ngăn các PR tự động nâng major phá vỡ tương thích. Bảng chốt đầy đủ xem tại [TECH_STACK.md](./TECH_STACK.md).
