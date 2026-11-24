# Contributing to ReqQuality

Thank you for contributing to **ReqQuality (SE121 Capstone Project 1 - Group 05)**.

This project follows professional software engineering company conventions (Google/YC standards & Conventional Commits) to ensure maintainability, code quality, and verifiable deliverables.

---

## 🌿 Git Branching Strategy (GitFlow)

We maintain two primary branches:
- **`main`**: Production baseline branch. Always stable, deployable, and tagged with Semantic Versioning (`vX.Y.Z`). Direct pushes to `main` are restricted.
- **`develop`**: Primary integration branch for active sprint development.

### Feature & Task Branches
Branch names should follow these naming conventions:
- `feat/<short-description>`: New functional features
- `fix/<short-description>`: Bug fixes
- `docs/<short-description>`: Documentation, report, or architecture updates
- `test/<short-description>`: Testing & quality harness improvements
- `refactor/<short-description>`: Code cleanup without functional change

---

## 📝 Commit Message Convention

We strictly follow the [Conventional Commits 1.0.0](https://www.conventionalcommits.org/) specification. All commit messages and code symbols must be in **English**.

### Format
```
<type>(<scope>): <short description in present tense>

[optional body with rationale and context]

[optional footer: Refs #..., Closes #...]
```

### Supported Types
- `feat`: A new feature for users
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code (white-space, formatting)
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `build`: Changes that affect the build system or external dependencies
- `ci`: Changes to CI configuration files and scripts
- `chore`: Other changes that don't modify src or test files

---

## 🧪 Local Quality Gates & Verification

Before submitting a Pull Request, verify all checks locally:

```bash
# 1. Backend verification (isolated *_test PostgreSQL database)
cd project/backend
npm ci
npx prisma validate
npm run prisma:generate
export TEST_DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/reqquality_local_test?schema=public"
export DATABASE_URL="$TEST_DATABASE_URL"
export REQUIRE_INTEGRATION_DB="true"
node scripts/ci-db-preflight.cjs --pre-migrate
npm run prisma:migrate
node scripts/ci-db-preflight.cjs --post-migrate
npm run build
npm run test:cov

# Local unit-only shortcut (without PostgreSQL; does not satisfy CI gate)
npm run test:unit

# 2. Frontend verification
cd ../frontend
npm ci
npm run build
npm run test:coverage
```

---

## 🛡️ Security & Zero Leak Policy

- **Never** commit `.env`, `.env.local`, or any actual credentials/API keys.
- Always update `.env.example` when introducing new environment variables.
- Use `git diff --cached` before committing to inspect changes.
