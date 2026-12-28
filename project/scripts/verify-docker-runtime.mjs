import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const project = `reqquality-verify-${Date.now()}-${randomBytes(4).toString("hex")}`;
const output = path.join(root, ".local/docker-runtime", project);
fs.mkdirSync(output, { recursive: true });
const envFile = path.join(output, "compose.env");
fs.writeFileSync(envFile, "# Isolated runtime verification\n");
const password = randomBytes(24).toString("hex");
const jwtSecret = randomBytes(32).toString("hex");
const env = {
  ...process.env,
  POSTGRES_PASSWORD: password,
  JWT_SECRET: jwtSecret,
  NO_COLOR: "1",
  COMPOSE_ANSI: "never",
  COMPOSE_PROGRESS: "plain",
};
delete env.FORCE_COLOR;
const composeArgs = [
  "compose",
  "--project-name",
  project,
  "--env-file",
  envFile,
  "--file",
  path.join(root, "project/docker-compose.yml"),
];
const summary = {
  status: "RUNNING",
  startedAt: new Date().toISOString(),
  project,
  environment: {
    platform: process.platform,
    node: process.version,
    runUrl: process.env.GITHUB_ACTIONS
      ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : null,
  },
  checks: [],
  snapshots: {},
  sourceFiles: {},
};
let sequence = 0;
let ownsResources = false;
const redact = (value) =>
  String(value)
    .replaceAll(password, "[REDACTED]")
    .replaceAll(jwtSecret, "[REDACTED]");
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

function run(
  command,
  args,
  { input, captureOnly = false, cwd = root, extraEnv = {} } = {},
) {
  const result = spawnSync(command, args, {
    cwd,
    env: { ...env, ...extraEnv },
    input,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    timeout: 20 * 60_000,
  });
  const label = `${String(++sequence).padStart(2, "0")}-${path.basename(command).replace(/[^a-z0-9-]/gi, "-")}`;
  if (!captureOnly)
    fs.writeFileSync(
      path.join(output, `${label}.txt`),
      redact(
        `$ ${command} ${args.join(" ")}\n${result.stdout || ""}${result.stderr || ""}\nexit=${result.status}\n`,
      ),
    );
  if (result.error || result.status !== 0)
    throw new Error(
      redact(
        `${command} ${args.slice(0, 3).join(" ")} failed (${result.status}): ${result.error?.message || ""}\n${result.stdout || ""}\n${result.stderr || ""}`,
      ),
    );
  return result.stdout.trim();
}
const compose = (args, options) =>
  run("docker", [...composeArgs, ...args], options);
const sql = (query) =>
  compose(
    [
      "exec",
      "-T",
      "postgres",
      "psql",
      "-X",
      "-q",
      "-A",
      "-t",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "reqquality",
      "-d",
      "reqquality",
    ],
    { input: query, captureOnly: true },
  );
function check(name, details = {}) {
  summary.checks.push({ name, status: "PASS", ...details });
  console.log(`PASS ${name}`);
}
async function ports() {
  const servers = await Promise.all(
    [0, 1, 2].map(
      () =>
        new Promise((resolve, reject) => {
          const server = net.createServer();
          server.once("error", reject);
          server.listen(0, "127.0.0.1", () => resolve(server));
        }),
    ),
  );
  const values = servers.map((server) => server.address().port);
  await Promise.all(
    servers.map((server) => new Promise((resolve) => server.close(resolve))),
  );
  return values;
}
function resources(kind) {
  return run("docker", [
    kind,
    "ls",
    ...(kind === "container" ? ["--all"] : []),
    "--quiet",
    "--filter",
    `label=com.docker.compose.project=${project}`,
  ]);
}
function snapshot(name) {
  const tables = JSON.parse(
    sql(
      "SELECT json_agg(tablename ORDER BY tablename) FROM pg_tables WHERE schemaname = 'public';",
    ),
  );
  const result = {};
  for (const table of tables) {
    assert.match(table, /^[a-z_]+$/);
    const rows = JSON.parse(
      sql(
        `SELECT coalesce(jsonb_agg(row ORDER BY row::text), '[]') FROM (SELECT to_jsonb(t) AS row FROM public."${table}" t) records;`,
      ),
    );
    result[table] = {
      count: rows.length,
      fullRowSha256: sha256(JSON.stringify(rows)),
      idsSha256: sha256(
        JSON.stringify(
          rows
            .map(
              (row) =>
                row.id ??
                Object.fromEntries(
                  Object.entries(row).filter(([key]) => key.endsWith("_id")),
                ),
            )
            .sort((left, right) =>
              JSON.stringify(left).localeCompare(JSON.stringify(right)),
            ),
        ),
      ),
    };
  }
  assert.equal(
    tables.length,
    16,
    "Expected 15 application tables and the migration table",
  );
  summary.snapshots[name] = result;
  return result;
}
async function health() {
  for (const url of [
    `${summary.baseUrl}/api/v1/health`,
    `http://127.0.0.1:${env.API_PORT}/api/v1/health`,
    `${summary.baseUrl}/login`,
  ]) {
    let ready = false;
    for (let attempt = 0; attempt < 45; attempt++) {
      try {
        ready = (await fetch(url, { signal: AbortSignal.timeout(3000) })).ok;
      } catch {
        /* Retry readiness. */
      }
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    assert.ok(ready, `Readiness failed: ${url}`);
  }
}

try {
  summary.commit = run("git", ["rev-parse", "HEAD"]);
  summary.versions = {
    docker: JSON.parse(run("docker", ["version", "--format", "{{json .}}"])),
    compose: run("docker", ["compose", "version", "--short"]),
  };
  assert.equal(resources("container"), "");
  assert.equal(resources("volume"), "");
  assert.equal(resources("network"), "");
  [env.POSTGRES_PORT, env.API_PORT, env.WEB_PORT] = (await ports()).map(String);
  summary.ports = {
    postgres: Number(env.POSTGRES_PORT),
    api: Number(env.API_PORT),
    web: Number(env.WEB_PORT),
  };
  summary.baseUrl = `http://127.0.0.1:${env.WEB_PORT}`;
  env.CORS_ORIGIN = summary.baseUrl;
  for (const directory of [
    "project/backend",
    "project/frontend",
    "project/scripts",
    ".github/workflows",
  ]) {
    const visit = (relative) => {
      for (const entry of fs.readdirSync(path.join(root, relative), {
        withFileTypes: true,
      })) {
        if (
          [
            "node_modules",
            "dist",
            "coverage",
            "test-results",
            "playwright-report",
          ].includes(entry.name) ||
          entry.name.startsWith(".env")
        )
          continue;
        const file = `${relative}/${entry.name}`;
        if (entry.isDirectory()) visit(file);
        else
          summary.sourceFiles[file] = sha256(
            fs.readFileSync(path.join(root, file)),
          );
      }
    };
    visit(directory);
  }
  summary.sourceFiles["project/docker-compose.yml"] = sha256(
    fs.readFileSync(path.join(root, "project/docker-compose.yml")),
  );
  compose(["config", "--quiet"]);
  check(
    "Engine reachable; unused project, separate ports and generated credentials",
  );
  compose(["--profile", "tools", "build"]);
  check("Backend runtime, frontend nginx and seed images build");
  ownsResources = true;
  compose(["up", "--detach", "--wait", "--wait-timeout", "180", "postgres"]);
  const databaseId = compose(["ps", "--quiet", "postgres"]);
  const database = JSON.parse(
    run("docker", ["inspect", databaseId], { captureOnly: true }),
  )[0];
  const dataMount = database.Mounts.find(
    (mount) => mount.Destination === "/var/lib/postgresql/data",
  );
  assert.equal(database.Config.Labels["com.docker.compose.project"], project);
  assert.equal(dataMount?.Type, "volume");
  assert.equal(dataMount.Name, `${project}_postgres_data`);
  const target = JSON.parse(
    sql(
      "SELECT json_build_object('database', current_database(), 'user', current_user, 'tables', (SELECT count(*) FROM pg_tables WHERE schemaname = 'public'));",
    ),
  );
  assert.deepEqual(target, {
    database: "reqquality",
    user: "reqquality",
    tables: 0,
  });
  check("Fresh isolated database verified before application migration", {
    database: target,
    volume: dataMount.Name,
  });
  compose([
    "up",
    "--detach",
    "--wait",
    "--wait-timeout",
    "240",
    "backend",
    "frontend",
  ]);
  const backendId = compose(["ps", "--quiet", "backend"]);
  const backend = JSON.parse(
    run("docker", ["inspect", backendId], { captureOnly: true }),
  )[0];
  const databaseUrl = new URL(
    backend.Config.Env.find((item) => item.startsWith("DATABASE_URL=")).slice(
      "DATABASE_URL=".length,
    ),
  );
  assert.equal(databaseUrl.hostname, "postgres");
  assert.equal(databaseUrl.port, "5432");
  assert.equal(databaseUrl.pathname, "/reqquality");
  assert.equal(databaseUrl.password, password);
  assert.equal(backend.Config.User, "node");
  const migrations = JSON.parse(
    sql(
      "SELECT json_agg(migration_name ORDER BY migration_name) FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL;",
    ),
  );
  const expectedMigrations = fs
    .readdirSync(path.join(root, "project/backend/prisma/migrations"), {
      withFileTypes: true,
    })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(migrations, expectedMigrations);
  await health();
  check("Migrations complete; backend runs as node; API and nginx ready", {
    migrations,
  });
  compose(["--profile", "tools", "run", "--rm", "--no-deps", "seed"]);
  const initial = snapshot("seedOnce");
  assert.equal(initial.users.count, 5);
  assert.equal(initial.projects.count, 4);
  assert.equal(initial.requirements.count, 32);
  assert.ok(initial.test_executions.count > 0);
  assert.ok(initial.defect_status_history.count > 0);
  // Mark existing account and historical records to detect destructive reseeding.
  const changed = sql(
    "WITH account AS (UPDATE users SET full_name = 'Docker preservation marker' WHERE email = 'dev@reqquality.local' RETURNING id), history AS (UPDATE test_executions SET execution_notes = 'Docker preservation marker' WHERE id = (SELECT id FROM test_executions ORDER BY id LIMIT 1) RETURNING id), version AS (UPDATE requirement_versions SET change_reason = 'Docker preservation marker' WHERE id = (SELECT id FROM requirement_versions ORDER BY id LIMIT 1) RETURNING id) SELECT (SELECT count(*) FROM account) + (SELECT count(*) FROM history) + (SELECT count(*) FROM version);",
  );
  assert.equal(changed, "3");
  const before = snapshot("beforeSecondSeed");
  compose(["--profile", "tools", "run", "--rm", "--no-deps", "seed"]);
  assert.deepEqual(snapshot("afterSecondSeed"), before);
  check(
    "Second seed preserves all table counts, IDs and full rows, including edited history",
  );
  const unauthorized = await fetch(`${summary.baseUrl}/api/v1/projects`);
  assert.equal(unauthorized.status, 401);
  assert.match(unauthorized.headers.get("content-type"), /application\/json/);
  const unknownApi = await fetch(
    `${summary.baseUrl}/api/v1/route-that-does-not-exist`,
  );
  assert.equal(unknownApi.status, 404);
  assert.match(unknownApi.headers.get("content-type"), /application\/json/);
  check("Nginx proxies protected and missing API routes without SPA fallback");
  run(
    process.execPath,
    [
      path.join(root, "project/frontend/node_modules/@playwright/test/cli.js"),
      "test",
    ],
    {
      cwd: path.join(root, "project/frontend"),
      extraEnv: {
        E2E_BASE_URL: summary.baseUrl,
        E2E_API_URL: `${summary.baseUrl}/api/v1`,
        E2E_SAME_ORIGIN: "true",
        CI: "true",
      },
    },
  );
  check(
    "Browser demo, deep-link refresh and three-role requirement-to-defect workflow through nginx",
  );
  const beforeRestart = snapshot("beforeRestart");
  compose(["restart", "postgres", "backend", "frontend"]);
  compose([
    "up",
    "--detach",
    "--wait",
    "--wait-timeout",
    "240",
    "backend",
    "frontend",
  ]);
  await health();
  assert.deepEqual(snapshot("afterRestart"), beforeRestart);
  check("Container restart preserves all records and returns to readiness");
  summary.services = JSON.parse(
    `[${compose(["ps", "--format", "json"]).split("\n").join(",")}]`,
  );
  summary.images = compose(["images", "--format", "json"]);
  summary.status = "PASS";
} catch (error) {
  summary.status = "FAIL";
  summary.error = redact(error.stack || error.message);
  console.error(summary.error);
} finally {
  if (ownsResources) {
    try {
      compose(["logs", "--no-color", "--timestamps"]);
    } catch (error) {
      summary.logError = redact(error.message);
    }
    try {
      compose([
        "--profile",
        "tools",
        "down",
        "--volumes",
        "--remove-orphans",
        "--timeout",
        "20",
      ]);
      assert.equal(resources("container"), "");
      assert.equal(resources("volume"), "");
      assert.equal(resources("network"), "");
      check(
        "Cleanup removes only this verification project's containers, volume and network",
      );
    } catch (error) {
      summary.status = "FAIL";
      summary.cleanupError = redact(error.message);
    }
  }
  summary.finishedAt = new Date().toISOString();
  fs.writeFileSync(
    path.join(output, "summary.json"),
    `${JSON.stringify(summary, null, 2)}\n`,
  );
  const checksums = Object.fromEntries(
    fs
      .readdirSync(output)
      .filter((file) => file !== "compose.env")
      .map((file) => [file, sha256(fs.readFileSync(path.join(output, file)))]),
  );
  fs.writeFileSync(
    path.join(output, "SHA256SUMS.json"),
    `${JSON.stringify(checksums, null, 2)}\n`,
  );
  console.log(`Runtime result: ${summary.status}; evidence: ${output}`);
  if (summary.status !== "PASS") process.exitCode = 1;
}
