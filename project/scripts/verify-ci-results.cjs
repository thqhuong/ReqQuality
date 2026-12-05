const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) {
        args[key] = 'true';
      } else {
        args[key] = value;
        i += 1;
      }
    }
  }
  return args;
}

function fail(message) {
  console.error(`[verify-ci-results] FAIL: ${message}`);
  process.exit(1);
}

function readJson(filePath, label) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    fail(`${label} file not found: ${resolved}`);
  }
  try {
    return JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (error) {
    fail(`Unable to parse ${label} JSON (${resolved}): ${error.message}`);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const suiteLabel = args.suite || 'unknown';
  const jestJsonPath = args['jest-json'];
  const coverageSummaryPath = args['coverage-summary'];
  const integrationDir = args['require-integration-dir'];
  const summaryJsonPath = args['summary-json'];
  const minCoverage = Number(args['min-coverage'] ?? '70');

  if (!jestJsonPath || !coverageSummaryPath) {
    fail(
      'Usage: node verify-ci-results.cjs --suite <name> --jest-json <path> --coverage-summary <path> [--require-integration-dir <dir>] [--min-coverage <num>] [--summary-json <path>]',
    );
  }

  const jestReport = readJson(jestJsonPath, 'Jest results');
  const coverageReport = readJson(coverageSummaryPath, 'Coverage summary');

  const errors = [];
  if (!jestReport.success) errors.push('Jest reported overall failure (success=false).');
  if (jestReport.numFailedTestSuites > 0) {
    errors.push(`Failed test suites: ${jestReport.numFailedTestSuites}.`);
  }
  if (jestReport.numFailedTests > 0) {
    errors.push(`Failed tests: ${jestReport.numFailedTests}.`);
  }
  if (jestReport.numPendingTestSuites > 0) {
    errors.push(
      `Skipped/pending test suites detected: ${jestReport.numPendingTestSuites} (silent skip is forbidden in CI).`,
    );
  }
  if (jestReport.numPendingTests > 0) {
    errors.push(
      `Skipped/pending tests detected: ${jestReport.numPendingTests} (silent skip is forbidden in CI).`,
    );
  }
  if (!jestReport.numTotalTests || jestReport.numTotalTests <= 0) {
    errors.push('No tests were executed.');
  }

  const cwd = process.cwd();
  const suites = (jestReport.testResults || []).map((entry) => {
    const rel = path.relative(cwd, entry.name).replace(/\\/g, '/');
    const assertions = entry.assertionResults || [];
    const passed = assertions.filter((a) => a.status === 'passed').length;
    const failed = assertions.filter((a) => a.status === 'failed').length;
    const pending = assertions.filter(
      (a) => a.status === 'pending' || a.status === 'skipped' || a.status === 'todo',
    ).length;
    if (entry.status !== 'passed') {
      errors.push(`Suite "${rel}" status is "${entry.status}" (expected "passed").`);
    }
    if (pending > 0) {
      errors.push(`Suite "${rel}" has ${pending} skipped/pending test(s).`);
    }
    return { name: rel, status: entry.status, passed, failed, pending };
  });

  const requiredIntegrationSuites = [];
  if (integrationDir) {
    const absIntegrationDir = path.resolve(integrationDir);
    if (!fs.existsSync(absIntegrationDir)) {
      errors.push(`Integration test directory not found: ${absIntegrationDir}`);
    } else {
      const files = fs
        .readdirSync(absIntegrationDir)
        .filter((f) => f.endsWith('.integration.spec.ts'))
        .sort();
      if (files.length === 0) {
        errors.push(`No *.integration.spec.ts files found in ${absIntegrationDir}`);
      }
      for (const file of files) {
        const expectedRel = path
          .relative(cwd, path.join(absIntegrationDir, file))
          .replace(/\\/g, '/');
        requiredIntegrationSuites.push(expectedRel);
        const match = suites.find(
          (s) => s.name === expectedRel || s.name.endsWith('/' + file) || s.name === file,
        );
        if (!match) {
          errors.push(`Required integration suite was NOT executed: ${expectedRel}`);
        } else if (match.status !== 'passed' || match.passed <= 0 || match.pending > 0) {
          errors.push(
            `Required integration suite "${expectedRel}" did not pass cleanly (passed=${match.passed}, failed=${match.failed}, skipped=${match.pending}).`,
          );
        }
      }
    }
  }

  const totalCov = coverageReport.total || {};
  const metrics = ['statements', 'branches', 'functions', 'lines'];
  const coverageSummary = {};
  for (const metric of metrics) {
    const entry = totalCov[metric];
    if (!entry || typeof entry.pct !== 'number') {
      errors.push(`Coverage metric "${metric}" is missing from coverage-summary.json.`);
      continue;
    }
    coverageSummary[metric] = {
      covered: entry.covered,
      total: entry.total,
      pct: entry.pct,
    };
    if (entry.pct < minCoverage) {
      errors.push(
        `Coverage metric "${metric}" is ${entry.pct}%, below required threshold ${minCoverage}%.`,
      );
    }
  }

  const report = {
    suite: suiteLabel,
    status: errors.length === 0 ? 'PASS' : 'FAIL',
    verifiedAt: new Date().toISOString(),
    nodeVersion: process.version,
    totals: {
      suites: jestReport.numTotalTestSuites,
      passedSuites: jestReport.numPassedTestSuites,
      failedSuites: jestReport.numFailedTestSuites,
      skippedSuites: jestReport.numPendingTestSuites,
      tests: jestReport.numTotalTests,
      passedTests: jestReport.numPassedTests,
      failedTests: jestReport.numFailedTests,
      skippedTests: jestReport.numPendingTests,
    },
    requiredIntegrationSuites,
    suites,
    coverageThresholdPct: minCoverage,
    coverage: coverageSummary,
    errors,
  };

  if (summaryJsonPath) {
    const resolvedSummary = path.resolve(summaryJsonPath);
    fs.mkdirSync(path.dirname(resolvedSummary), { recursive: true });
    fs.writeFileSync(resolvedSummary, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }

  const mdLines = [
    `### CI Verification Summary — ${suiteLabel} (${report.status})`,
    '',
    `- **Suites:** ${report.totals.passedSuites}/${report.totals.suites} passed (failed: ${report.totals.failedSuites}, skipped: ${report.totals.skippedSuites})`,
    `- **Tests:** ${report.totals.passedTests}/${report.totals.tests} passed (failed: ${report.totals.failedTests}, skipped: ${report.totals.skippedTests})`,
    ...(requiredIntegrationSuites.length
      ? [`- **Required Integration Suites (${requiredIntegrationSuites.length}):** ${requiredIntegrationSuites.map((s) => `\`${s}\``).join(', ')}`]
      : []),
    '',
    '| Coverage Metric | Covered / Total | Percentage | Threshold |',
    '| --- | ---: | ---: | ---: |',
    ...metrics.map((m) => {
      const c = coverageSummary[m];
      return c
        ? `| ${m} | ${c.covered}/${c.total} | **${c.pct}%** | >= ${minCoverage}% |`
        : `| ${m} | missing | N/A | >= ${minCoverage}% |`;
    }),
    '',
    '| Test Suite | Status | Passed | Failed | Skipped |',
    '| --- | :---: | ---: | ---: | ---: |',
    ...suites.map(
      (s) => `| \`${s.name}\` | ${s.status.toUpperCase()} | ${s.passed} | ${s.failed} | ${s.pending} |`,
    ),
    '',
  ];
  const markdown = mdLines.join('\n');
  console.log(markdown);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n', 'utf8');
  }

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`[verify-ci-results] ERROR: ${err}`);
    }
    process.exit(1);
  }
}

main();
