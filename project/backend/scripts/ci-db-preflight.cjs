const fs = require('node:fs');
const path = require('node:path');

const backendRoot = path.resolve(__dirname, '..');
const mode = process.argv.includes('--post-migrate') ? 'post-migrate' : 'pre-migrate';

function redact(text) {
  return String(text || '').replace(
    /postgres(?:ql)?:\/\/[^\s"'`]+/gi,
    '[REDACTED_DATABASE_URL]',
  );
}

function fail(message) {
  console.error(`[ci-db-preflight] FAIL: ${redact(message)}`);
  process.exit(1);
}

function parseDatabaseUrl(raw, name) {
  if (!raw || !raw.trim()) {
    fail(
      `${name} is not set. PostgreSQL integration tests require an isolated *_test database URL.`,
    );
  }
  let parsed;
  try {
    parsed = new URL(raw.trim());
  } catch {
    fail(`${name} is not a valid URL.`);
  }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    fail(`${name} must use the postgres:// or postgresql:// scheme.`);
  }
  if (!parsed.hostname) {
    fail(`${name} is missing a database host.`);
  }
  const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (!/^[^/]+_test$/.test(dbName)) {
    fail(
      `${name} must target an isolated database ending in _test (received "${dbName || '<empty>'}").`,
    );
  }
  return {
    raw: raw.trim(),
    host: parsed.hostname,
    port: parsed.port || '5432',
    database: dbName,
  };
}

async function main() {
  const testDb = parseDatabaseUrl(process.env.TEST_DATABASE_URL, 'TEST_DATABASE_URL');

  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()) {
    const appDb = parseDatabaseUrl(process.env.DATABASE_URL, 'DATABASE_URL');
    if (
      appDb.host !== testDb.host ||
      appDb.port !== testDb.port ||
      appDb.database !== testDb.database
    ) {
      fail(
        `DATABASE_URL (${appDb.host}:${appDb.port}/${appDb.database}) does not match TEST_DATABASE_URL (${testDb.host}:${testDb.port}/${testDb.database}).`,
      );
    }
  }

  let PrismaClient;
  try {
    ({ PrismaClient } = require(path.join(backendRoot, 'node_modules/@prisma/client')));
  } catch (error) {
    fail(`Prisma Client is not generated yet. Run prisma generate first. (${error.message})`);
  }

  const client = new PrismaClient({ datasourceUrl: testDb.raw });
  try {
    await client.$connect();
    const identity = await client.$queryRawUnsafe(
      'SELECT current_database() AS database, current_user AS username;',
    );
    const version = await client.$queryRawUnsafe('SHOW server_version;');

    const report = {
      mode,
      status: 'PASS',
      host: testDb.host,
      port: testDb.port,
      database: identity[0]?.database || testDb.database,
      postgresql: version[0]?.server_version || 'unknown',
    };

    if (mode === 'post-migrate') {
      const migrationsDir = path.join(backendRoot, 'prisma/migrations');
      const expectedMigrations = fs
        .readdirSync(migrationsDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();

      const applied = await client.$queryRawUnsafe(
        'SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations" ORDER BY migration_name;',
      );
      const incomplete = applied.filter(
        (row) => !row.finished_at || row.rolled_back_at,
      );
      if (incomplete.length > 0) {
        fail(
          `Found incomplete or rolled-back Prisma migrations: ${incomplete.map((r) => r.migration_name).join(', ')}`,
        );
      }
      const appliedNames = applied.map((row) => row.migration_name).sort();
      if (JSON.stringify(appliedNames) !== JSON.stringify(expectedMigrations)) {
        fail(
          `Applied migrations (${appliedNames.join(', ') || 'none'}) do not match prisma/migrations (${expectedMigrations.join(', ')}).`,
        );
      }
      report.migrations = appliedNames;
    }

    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    fail(`Cannot verify PostgreSQL test database (${testDb.host}:${testDb.port}/${testDb.database}): ${error.message}`);
  } finally {
    await client.$disconnect().catch(() => {});
  }
}

main();
