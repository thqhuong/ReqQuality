module.exports = {
  rootDir: ".",
  testRegex: ".*\\.spec\\.ts$",
  transform: { "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }] },
  testEnvironment: "node",
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/main.ts",
    "!src/**/*.dto.ts",
    "!src/prisma/**",
    "!src/**/*.spec.ts",
  ],
  coverageDirectory: "coverage",
  coverageThreshold: {
    global: { lines: 70, branches: 70, functions: 70, statements: 70 },
  },
  coverageReporters: ["text", "lcov", "json-summary"],
};
