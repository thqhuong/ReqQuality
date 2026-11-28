export function resolveIntegrationSuite(): jest.Describe {
  const databaseUrl = process.env.TEST_DATABASE_URL?.trim();
  if (databaseUrl) return describe;
  if (
    process.env.CI === 'true' ||
    process.env.REQUIRE_INTEGRATION_DB === 'true'
  ) {
    throw new Error(
      'TEST_DATABASE_URL is required when CI=true or REQUIRE_INTEGRATION_DB=true; refusing to silently skip PostgreSQL integration suites.',
    );
  }
  return describe.skip;
}
