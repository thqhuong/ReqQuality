# Chuẩn hóa và Chốt Phiên bản Tech Stack — ReqQuality

> **Document ID:** `DOC-TECH-STACK-01` · **Owner:** Nhóm 05 (Trần Hữu Quốc Hướng, Nguyễn Lê Đức Huy) · **Version:** `1.0` · **Cập nhật:** `17/11/2026`.
> **Phạm vi:** Toàn bộ mã nguồn `project/backend`, `project/frontend`, Docker, CI/CD và môi trường phát triển cục bộ trong phạm vi Đồ án 1 (SE121).

---

## 1. Nguyên tắc khóa phiên bản (Version Pinning Policy)

1. **Ghim phiên bản chính xác (`X.Y.Z`) trong `package.json`:** Không sử dụng dải `^` hoặc `~` cho `dependencies` và `devDependencies` ở cả backend và frontend để tránh trôi phiên bản hoặc phá vỡ tương thích khi cài mới.
2. **Bắt buộc `save-exact=true` và `npm ci`:** Hai tệp [project/backend/.npmrc](../../project/backend/.npmrc) và [project/frontend/.npmrc](../../project/frontend/.npmrc) đặt `save-exact=true`; mọi cài đặt trong CI, Docker và bàn giao sử dụng `npm ci` theo `package-lock.json` (lockfileVersion `3`).
3. **Giữ ổn định kênh runtime & container:** Node.js khóa trong kênh `22.x` (`.nvmrc` đặt `22.17.0`), PostgreSQL `15-alpine`, Nginx `1.28-alpine`, GitHub Actions `@v4`.
4. **Không dùng Dependabot tự động nâng major:** Đã gỡ `.github/dependabot.yml` và giữ tắt Dependabot alerts/security updates trên repository `thqhuong/ReqQuality` để tránh các PR nâng major phá vỡ chuỗi công cụ (như TypeScript 7, NestJS 12, `@types/node` 26, GitHub Actions v7). Mọi cập nhật bảo mật hoặc vá lỗi thực hiện chủ động và kiểm chứng thủ công theo quy trình [DEPENDENCY_NOTES.md](./DEPENDENCY_NOTES.md).

---

## 2. Runtime, Container & CI/CD

| Thành phần | Phiên bản / Tag đã chốt | Nguồn cấu hình | Ghi chú |
| --- | --- | --- | --- |
| **Node.js (Local / Dev)** | `22.17.0` (kênh `22.x`) | `.nvmrc`, `engines.node: "22.x"` | Tương thích môi trường dev Windows và CI (`22.x`) |
| **Node.js (Docker)** | `node:22-bookworm-slim` | `project/backend/Dockerfile`, `project/frontend/Dockerfile` | Runtime backend prune `devDependencies` |
| **Node.js (GitHub Actions)** | `node-version: '22'` | `.github/workflows/ci.yml`, `docker-runtime.yml` | Chạy cùng `npm ci` |
| **npm** | `10.9.2` (lockfile v3) | `package-lock.json`, `.npmrc` | `save-exact=true` |
| **PostgreSQL** | `postgres:15-alpine` | `project/docker-compose.yml` | Local Windows dùng `15.19`; cloud dự kiến Supabase PostgreSQL |
| **Nginx** | `nginx:1.28-alpine` | `project/frontend/Dockerfile` | Reverse proxy `/api/` và fallback SPA |
| **GitHub Actions** | `actions/checkout@v4`, `actions/setup-node@v4`, `actions/upload-artifact@v4` | `.github/workflows/ci.yml`, `.github/workflows/docker-runtime.yml` | Runners `ubuntu-latest` / `ubuntu-24.04` |
| **Cloud Blueprints** | Render (`docker`) · Vercel (`vite`) | `render.yaml`, `project/frontend/vercel.json` | Cấu hình sẵn sàng triển khai |

---

## 3. Backend (`project/backend/package.json`)

### 3.1. `dependencies`

| Package | Phiên bản chốt | Vai trò |
| --- | --- | --- |
| `@nestjs/common` | `11.2.10` | Core decorators, pipes, exceptions |
| `@nestjs/core` | `11.2.10` | NestJS application runtime |
| `@nestjs/jwt` | `11.0.2` | JWT signing & verification |
| `@nestjs/passport` | `11.0.5` | Passport integration cho NestJS |
| `@nestjs/platform-express` | `11.2.10` | HTTP adapter (Express `5.2.1`, Multer `2.5.0`) |
| `@nestjs/swagger` | `11.4.8` | OpenAPI / Swagger UI tại `/api/docs` |
| `@prisma/client` | `6.19.3` | PostgreSQL ORM client |
| `prisma` | `6.19.3` | Prisma CLI (`generate`, `migrate deploy`) trong runtime |
| `bcrypt` | `6.0.0` | Password hashing |
| `class-transformer` | `0.5.1` | DTO transformation |
| `class-validator` | `0.14.4` | DTO validation |
| `dotenv` | `16.6.1` | Nạp biến môi trường |
| `passport` | `0.7.0` | Authentication middleware |
| `passport-jwt` | `4.0.1` | JWT Passport strategy |
| `reflect-metadata` | `0.2.2` | Metadata reflection cho TypeScript/NestJS |
| `rxjs` | `7.8.2` | Reactive primitives |

- **Override bắt buộc giữ:** `"@prisma/config": { "deepmerge-ts": "8.0.2" }` (xem lý do bảo mật & kiểm chứng tương thích tại [DEPENDENCY_NOTES.md](./DEPENDENCY_NOTES.md)).

### 3.2. `devDependencies`

| Package | Phiên bản chốt | Vai trò |
| --- | --- | --- |
| `typescript` | `5.9.3` | Trình biên dịch TypeScript |
| `@nestjs/cli` | `11.0.24` | NestJS build CLI |
| `@nestjs/schematics` | `11.1.0` | NestJS schematics |
| `@nestjs/testing` | `11.2.10` | Testing module |
| `jest` | `29.7.0` | Test runner |
| `ts-jest` | `29.4.12` | TypeScript transform cho Jest |
| `ts-node` | `10.9.2` | Chạy `prisma/seed.ts` |
| `supertest` | `7.2.2` | HTTP integration testing |
| `prettier` | `3.9.8` | Code formatter |
| `source-map-support` | `0.5.21` | Stack trace source map |
| `@types/bcrypt` | `5.0.2` | Type definitions |
| `@types/express` | `5.0.6` | Type definitions |
| `@types/jest` | `29.5.14` | Type definitions |
| `@types/node` | `22.20.4` | Node.js 22 type definitions |
| `@types/passport-jwt` | `4.0.1` | Type definitions |
| `@types/supertest` | `6.0.3` | Type definitions |

---

## 4. Frontend (`project/frontend/package.json`)

### 4.1. `dependencies`

| Package | Phiên bản chốt | Vai trò |
| --- | --- | --- |
| `react` | `19.3.0` | UI library |
| `react-dom` | `19.3.0` | React DOM renderer |
| `react-router-dom` | `7.18.4` | Client-side routing |
| `@tanstack/react-query` | `5.103.2` | Server state & caching |
| `lucide-react` | `0.475.0` | Biểu tượng UI |
| `clsx` | `2.1.1` | Classname helper |
| `tailwind-merge` | `3.7.0` | Tailwind class deduplication |

### 4.2. `devDependencies`

| Package | Phiên bản chốt | Vai trò |
| --- | --- | --- |
| `typescript` | `5.9.3` | Trình biên dịch & typecheck |
| `vite` | `6.4.3` | Dev server & production bundler |
| `@vitejs/plugin-react` | `4.7.0` | React Fast Refresh / JSX plugin |
| `tailwindcss` | `3.4.19` | Utility-first CSS |
| `postcss` | `8.5.28` | CSS post-processor |
| `autoprefixer` | `10.6.0` | CSS vendor prefixing |
| `jest` | `29.7.0` | Unit/component test runner |
| `jest-environment-jsdom` | `29.7.0` | DOM environment cho Jest |
| `ts-jest` | `29.4.12` | TypeScript transform cho Jest |
| `@testing-library/react` | `16.3.3` | Component testing |
| `@testing-library/jest-dom` | `7.0.1` | DOM matchers |
| `@testing-library/user-event` | `14.6.7` | User interaction simulation |
| `@playwright/test` | `1.63.0` | End-to-end browser tests |
| `prettier` | `3.9.8` | Code formatter |
| `@types/jest` | `29.5.14` | Type definitions |
| `@types/node` | `22.20.2` | Node.js 22 type definitions |
| `@types/react` | `19.3.0` | React type definitions |
| `@types/react-dom` | `19.3.0` | React DOM type definitions |

---

## 5. Lịch sử phiên bản

| Phiên bản | Ngày | Nội dung |
| --- | --- | --- |
| `1.0` | `17/11/2026` | Chốt toàn bộ phiên bản chính xác khớp lockfile đã kiểm chứng từ Issue #7, thêm `.nvmrc` / `.npmrc`, xóa `.github/dependabot.yml`. |
