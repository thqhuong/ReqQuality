// Run against a newly created, isolated PostgreSQL database ending in _test.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const url = process.env.TEST_DATABASE_URL;
const output = path.resolve(process.env.FOUNDATION_EVIDENCE_DIR || path.join(root, 'coverage/foundation'));

function assert(value, message) { if (!value) throw new Error(message); }
function canonical(value) {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'bigint') return value.toString();
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  return value;
}
const digest = value => crypto.createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const result = { startedAt: new Date().toISOString(), status: 'RUNNING', node: process.version, commands: [], integrity: [] };
let db;

function run(name, entry, args = []) {
  const started = Date.now();
  const command = spawnSync(process.execPath, [path.join(root, entry), ...args], {
    cwd: root, env: { ...process.env, DATABASE_URL: url, TEST_DATABASE_URL: url, FORCE_COLOR: '0' },
    encoding: 'utf8', timeout: 180_000, maxBuffer: 16 * 1024 * 1024, windowsHide: true,
  });
  fs.writeFileSync(path.join(output, name + '.log'), (command.stdout || '') + (command.stderr || ''));
  result.commands.push({ name, entry, args, exitCode: command.status, durationMs: Date.now() - started });
  assert(command.status === 0, `${name} failed; inspect ${name}.log.`);
  console.log(name + ': PASS');
}
async function snapshot() {
  const tables = await db.$queryRawUnsafe("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename");
  const summaries = {};
  for (const { tablename } of tables) {
    const rows = await db.$queryRawUnsafe('SELECT * FROM "' + tablename.replaceAll('"', '""') + '"');
    const sorted = rows.map(row => JSON.stringify(canonical(row))).sort();
    summaries[tablename] = { rows: rows.length, sha256: digest(sorted) };
  }
  return summaries;
}
function fingerprints() {
  const listed = spawnSync('git', ['ls-files', '-z', '.'], { cwd: root, encoding: 'utf8', windowsHide: true });
  assert(listed.status === 0, 'Cannot enumerate source inputs.');
  const files = new Set(listed.stdout.split('\0').filter(Boolean));
  files.add('test/foundation.integration.spec.ts');
  files.add('scripts/verify-foundation.cjs');
  return Object.fromEntries([...files].sort().map(file => [file,
    crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file)).toString('utf8').replaceAll('\r\n', '\n')).digest('hex'),
  ]));
}
async function integrity() {
  const expected = [
    'defect_origin_consistent', 'requirement_project_identity', 'test_case_project_identity',
    'execution_project_identity', 'version_requirement_identity', 'coverage_requirement_scope',
    'coverage_case_scope', 'coverage_version_owner', 'execution_case_scope', 'defect_execution_scope',
    'current_version_owner', 'approved_version_owner',
  ];
  const constraints = await db.$queryRawUnsafe(
    "SELECT conname, convalidated FROM pg_constraint WHERE connamespace = 'public'::regnamespace",
  );
  for (const name of expected) assert(constraints.some(c => c.conname === name && c.convalidated), 'Missing validated constraint: ' + name);
  result.validatedConstraints = expected;
  const project = await db.project.findUnique({ where: { key: 'ECOMM' } });
  const other = await db.project.findUnique({ where: { key: 'PRIVATE' } });
  const req = await db.requirement.findFirst({ where: { projectId: project.id, approvedVersionId: { not: null } } });
  const otherVersion = await db.requirementVersion.findFirst({ where: { requirementId: { not: req.id } } });
  const link = await db.requirementTestCase.findFirst({ where: { requirementId: req.id } });
  const execution = await db.testExecution.findFirst({ where: { projectId: project.id } });
  const defect = await db.defect.findFirst({ where: { projectId: project.id, source: 'EXECUTION' } });
  assert(req && otherVersion && link && execution && defect, 'Seed fixtures are incomplete.');
  const foreignReq = await db.requirement.create({ data: {
    projectId: other.id, reqCode: 'PRIVATE-REQ-INTEGRITY', title: 'Integrity fixture',
    description: 'Dedicated test fixture', createdById: other.ownerId,
  } });
  const foreignCase = await db.testCase.create({ data: {
    projectId: other.id, testCode: 'PRIVATE-TC-INTEGRITY', title: 'Integrity fixture',
    expectedResult: 'Cross-project references are rejected', authorId: other.ownerId,
  } });
  const foreignExecution = await db.testExecution.create({ data: {
    projectId: other.id, testCaseId: foreignCase.id, testCaseRevision: 1, testCaseSnapshot: {},
    executedById: other.ownerId, status: 'FAILED', actualResult: 'Integrity fixture only',
  } });
  const cases = [
    ['current_version_owner', '23503', 'UPDATE requirements SET current_version_id=$1 WHERE id=$2', otherVersion.id, req.id],
    ['approved_version_owner', '23503', 'UPDATE requirements SET approved_version_id=$1 WHERE id=$2', otherVersion.id, req.id],
    ['coverage_requirement_scope', '23503', 'UPDATE requirement_test_cases SET requirement_id=$1 WHERE id=$2', foreignReq.id, link.id],
    ['coverage_case_scope', '23503', 'UPDATE requirement_test_cases SET test_case_id=$1 WHERE id=$2', foreignCase.id, link.id],
    ['coverage_version_owner', '23503', 'UPDATE requirement_test_cases SET reviewed_version_id=$1 WHERE id=$2', otherVersion.id, link.id],
    ['execution_case_scope', '23503', 'UPDATE test_executions SET test_case_id=$1 WHERE id=$2', foreignCase.id, execution.id],
    ['defect_execution_scope', '23503', 'UPDATE defects SET test_execution_id=$1 WHERE id=$2', foreignExecution.id, defect.id],
    ['defect_origin_consistent', '23514', "UPDATE defects SET source='MANUAL' WHERE id=$1", defect.id],
  ];
  const before = await snapshot();
  for (const [constraint, sqlState, sql, ...params] of cases) {
    let rejected = false;
    try {
      await db.$transaction(async tx => {
        await tx.$executeRawUnsafe(sql, ...params);
        throw new Error('Invalid write unexpectedly succeeded: ' + constraint);
      });
    } catch (error) {
      rejected = error.code === 'P2010' && error.meta?.code === sqlState && String(error.meta?.message).includes(constraint);
      assert(rejected, 'Expected SQL rejection was not observed: ' + constraint + '; ' + error.message);
    }
    result.integrity.push({ constraint, sqlState, rejected });
  }
  assert(digest(before) === digest(await snapshot()), 'Rejected SQL changed persisted records.');
  result.integrityRollback = 'PASS';
  console.log('SQL integrity and rollback: PASS');
}
async function main() {
  assert(url, 'Set TEST_DATABASE_URL explicitly; no default database is used.');
  const parsed = new URL(url);
  assert(/^\/[^/]+_test$/.test(parsed.pathname), 'Database name must end in _test.');
  const localEnv = path.join(root, '.env');
  if (fs.existsSync(localEnv)) {
    const current = require('dotenv').parse(fs.readFileSync(localEnv)).DATABASE_URL;
    if (current) {
      const configured = new URL(current);
      assert([configured.hostname, configured.port, configured.pathname].join('|') !==
        [parsed.hostname, parsed.port, parsed.pathname].join('|'), 'Test database must differ from the configured application database.');
    }
  }
  fs.mkdirSync(output, { recursive: true });
  result.database = { host: parsed.hostname, port: parsed.port || '5432', name: parsed.pathname.slice(1) };
  const revision = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', windowsHide: true });
  result.baseRevision = revision.stdout.trim();
  result.inputSha256 = fingerprints();
  // Generate before loading the native query engine, which stays locked on Windows.
  run('00-prisma-generate', 'node_modules/prisma/build/index.js', ['generate']);
  const { PrismaClient } = require('@prisma/client');
  db = new PrismaClient({ datasourceUrl: url });
  await db.$connect();
  const tables = await db.$queryRawUnsafe("SELECT tablename FROM pg_tables WHERE schemaname='public'");
  assert(tables.length === 0, 'Use a fresh empty database; this runner never resets or clears an existing database.');
  const version = await db.$queryRawUnsafe('SHOW server_version');
  result.postgresql = version[0].server_version;
  run('01-prisma-validate', 'node_modules/prisma/build/index.js', ['validate']);
  run('02-migrate-deploy', 'node_modules/prisma/build/index.js', ['migrate', 'deploy']);
  run('03-migrate-status', 'node_modules/prisma/build/index.js', ['migrate', 'status']);
  const migrations = await db.$queryRawUnsafe('SELECT migration_name, finished_at, rolled_back_at FROM _prisma_migrations ORDER BY migration_name');
  assert(migrations.length === 2 && migrations.every(m => m.finished_at && !m.rolled_back_at), 'Expected two successful migrations.');
  result.migrations = migrations.map(m => m.migration_name);
  run('04-seed-first', 'node_modules/ts-node/dist/bin.js', ['prisma/seed.ts']);
  result.seedFirst = await snapshot();
  run('05-seed-second', 'node_modules/ts-node/dist/bin.js', ['prisma/seed.ts']);
  result.seedSecond = await snapshot();
  assert(digest(result.seedFirst) === digest(result.seedSecond), 'Second seed modified data, IDs, timestamps or password hashes.');
  result.seedIdempotence = 'PASS';
  await integrity();
  run('07-backend-build', 'node_modules/@nestjs/cli/bin/nest.js', ['build']);
  run('08-backend-coverage', 'node_modules/jest/bin/jest.js', ['--runInBand', '--coverage', '--json', '--outputFile=' + path.join(output, 'jest-results.json')]);
  const tests = JSON.parse(fs.readFileSync(path.join(output, 'jest-results.json'), 'utf8'));
  assert(tests.success && tests.numPendingTests === 0 && tests.numPendingTestSuites === 0, 'Every backend test and integration suite must run without skips.');
  assert(tests.testResults.some(t => t.name.endsWith('foundation.integration.spec.ts')), 'Foundation integration suite was not executed.');
  result.tests = { suites: tests.numPassedTestSuites, passed: tests.numPassedTests, failed: tests.numFailedTests, skipped: tests.numPendingTests };
  const coveragePath = path.join(root, 'coverage/coverage-summary.json');
  const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf8'));
  result.coverage = coverage.total;
  for (const metric of ['lines', 'branches', 'functions', 'statements']) assert(coverage.total[metric].pct >= 70, 'Coverage below 70%: ' + metric);
  fs.copyFileSync(coveragePath, path.join(output, 'backend-coverage.json'));
  assert(JSON.stringify(result.inputSha256) === JSON.stringify(fingerprints()), 'Source inputs changed during verification.');
  result.status = 'PASS';
  console.log(JSON.stringify({ status: result.status, tests: result.tests, seed: result.seedIdempotence, integrity: result.integrity.length }));
}
main().catch(error => {
  result.status = 'FAIL';
  result.error = String(error.message).replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, '[REDACTED_DATABASE_URL]');
  console.error(result.error);
  process.exitCode = 1;
}).finally(async () => {
  if (db) await db.$disconnect();
  if (fs.existsSync(output)) {
    result.finishedAt = new Date().toISOString();
    fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(result, null, 2) + '\n');
  }
});
