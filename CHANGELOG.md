# Changelog — ReqQuality

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- GitHub Actions CI/CD pipeline (`.github/workflows/ci.yml`) and Docker runtime verification workflow (`.github/workflows/docker-runtime.yml`).
- Standardized repository templates (`pull_request_template.md`, issue templates), `CONTRIBUTING.md`, `.nvmrc`, and `.npmrc` (`save-exact=true`).
- Locked tech stack version matrix (`docs/architecture/TECH_STACK.md`).

### Changed
- Pinned exact `dependencies` and `devDependencies` versions in `project/backend/package.json` and `project/frontend/package.json` (and restricted `engines.node` to `22.x`).

### Removed
- Removed `.github/dependabot.yml` to prevent unrequested automated major version bump PRs.

---

## [0.3.0-sprint3] - 2026-10-19

### Added
- Sprint 3 Lecturer Evaluation rubric and progress reporting framework (`reports/Nhom05_20261025.*`).
- Frontend workspace navigation, project selector, and UI enhancement for requirement baselines.
- Real-time notification and execution logs in development environment.

### Changed
- Refined project layout styling and responsive navigation.
- Preserved historical reports and publication compliance.

---

## [0.2.0-sprint2] - 2026-10-11

### Added
- Complete Domain Model, Entity-Relationship Diagram (ERD), and PostgreSQL schema via Prisma.
- SQA Quality Model aligned with ISO/IEC 25010 standard.
- NestJS REST API foundation with JWT/RBAC authentication and project membership scopes.
- React + TypeScript SPA workspace with TanStack Query and Lucide icons.
- Bi-weekly progress report 2 (`reports/Nhom05_20261011.pdf`).

---

## [0.1.0-sprint1] - 2026-09-27

### Added
- Project Charter, Scope Definition, and preliminary Requirements Engineering backlog.
- Initial repository setup and AI agent guidelines.
- Bi-weekly progress report 1 (`reports/submitted (important)/my_version_27-9.pdf`).
