import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import {
  aggregateGraph,
  currentResult,
  ProjectGraph,
} from "../traceability/traceability.logic";
import {
  assertRevision,
  csvCell,
  escapeHtml,
  ratio,
  transaction,
  requireRecord,
} from "./domain.util";
import {
  CreateExecutionDto,
  UpdateRequirementDto,
  CreateCaseDto,
  CreatePlanDto,
  ListDto,
} from "./domain.dto";

const uuid = "aa111111-1111-4111-8111-111111111111";
function requirement(id = "r1", overrides: any = {}): any {
  return {
    id,
    reqCode: id,
    title: "Working title",
    description: "Current draft",
    type: "FUNCTIONAL",
    priority: "HIGH",
    status: "APPROVED",
    currentVersion: "v1",
    currentVersionId: id + "v1",
    approvedVersionId: id + "v1",
    approvedVersion: {
      id: id + "v1",
      versionNumber: "v1",
      title: "Approved title",
      type: "FUNCTIONAL",
      priority: "HIGH",
    },
    ...overrides,
  };
}
function testCase(
  id = "tc1",
  reqs: any[] = [requirement()],
  overrides: any = {},
): any {
  return {
    id,
    testCode: id,
    title: "Test checkout",
    revision: 1,
    status: "READY",
    priority: "HIGH",
    requirementLinks: reqs.map((r) => ({
      requirementId: r.id,
      requirement: r,
      reviewedVersionId: r.approvedVersionId,
      status: "VALID",
    })),
    executions: [
      {
        testCaseRevision: 1,
        status: "PASSED",
        requirementVersions: reqs.map((r) => ({
          requirementVersionId: r.approvedVersionId,
        })),
      },
    ],
    ...overrides,
  };
}
function defect(
  id: string,
  status: string,
  reqId = "r1",
  history: any[] = [],
): any {
  return {
    id,
    defectCode: id,
    title: "Checkout bug",
    severity: "MAJOR",
    source: "EXECUTION",
    status,
    createdAt: new Date("2026-09-21T00:00:00Z"),
    requirementVersions: [{ requirementVersion: { requirementId: reqId } }],
    history,
  };
}
function graph(
  requirements: any[],
  testCases: any[],
  defects: any[] = [],
): ProjectGraph {
  return { requirements, testCases, defects } as ProjectGraph;
}

describe("Version-aware traceability and metrics", () => {
  it("returns N/A rather than fabricated 0 or NaN for an empty project", () => {
    const { metrics, rows } = aggregateGraph(graph([], []));
    expect(rows).toEqual([]);
    expect(metrics).toMatchObject({
      coverageRate: null,
      baselineCoverageRate: null,
      passRate: null,
      executionRate: null,
      meanTimeToResolveHours: null,
      resolutionSampleCount: 0,
      defectDensity: null,
    });
  });
  it("counts draft orphans in design coverage while separating approved baseline coverage", () => {
    const r1 = requirement(),
      draft = requirement("draft", {
        status: "DRAFT",
        approvedVersionId: null,
        approvedVersion: null,
      });
    const { metrics } = aggregateGraph(
      graph([r1, draft], [testCase("t", [r1])]),
    );
    expect(metrics).toMatchObject({
      totalRequirements: 2,
      baselinedRequirements: 1,
      coverageRate: 50,
      baselineCoverageRate: 100,
      orphanRate: 50,
      verifiedRate: 100,
    });
  });
  it("counts one shared case and three bugs without multiplying requirement coverage", () => {
    const r1 = requirement(),
      r2 = requirement("r2"),
      tc = testCase("shared", [r1, r2]);
    const data = aggregateGraph(
      graph(
        [r1, r2],
        [tc],
        [defect("b1", "NEW"), defect("b2", "ASSIGNED"), defect("b3", "CLOSED")],
      ),
    );
    expect(data.metrics).toMatchObject({
      coveredRequirements: 2,
      totalTestCases: 1,
      coverageRate: 100,
      openDefects: 2,
      totalDefects: 3,
    });
    expect(data.rows.find((r) => r.requirement.id === "r1")).toMatchObject({
      coverageStatus: "AT_RISK",
    });
    expect(data.rows.find((r) => r.requirement.id === "r2")).toMatchObject({
      coverageStatus: "VERIFIED",
    });
  });
  it("preserves approved display fields while a different draft is under review", () => {
    const r = requirement("r1", {
      title: "New draft",
      type: "NON_FUNCTIONAL",
      priority: "LOW",
      currentVersionId: "draft2",
      currentVersion: "v2",
      status: "UNDER_REVIEW",
    });
    const row = aggregateGraph(graph([r], [testCase("t", [r])])).rows[0];
    expect(row.requirement).toMatchObject({
      title: "Approved title",
      type: "FUNCTIONAL",
      priority: "HIGH",
      version: "v1",
      pendingDraft: true,
    });
    expect(row.coverageStatus).toBe("VERIFIED");
  });
  it("does not promote old PASS when approved baseline changes, even after link review", () => {
    const r = requirement("r1", {
      approvedVersionId: "r1v2",
      currentVersionId: "r1v2",
    });
    const tc = testCase("t", [r], {
      executions: [
        {
          testCaseRevision: 1,
          status: "PASSED",
          requirementVersions: [{ requirementVersionId: "r1v1" }],
        },
      ],
    });
    const result = aggregateGraph(graph([r], [tc]));
    expect(result.rows[0].testCases[0].latestStatus).toBe("NOT_RUN");
    expect(result.rows[0].coverageStatus).toBe("IN_PROGRESS");
    expect(result.metrics.passRate).toBeNull();
  });
  it("marks suspect links separately without dropping design coverage", () => {
    const r = requirement(),
      tc = testCase("t", [r]);
    tc.requirementLinks[0].status = "NEEDS_REVIEW";
    const { metrics, rows } = aggregateGraph(graph([r], [tc]));
    expect(rows[0].coverageStatus).toBe("NEEDS_REVIEW");
    expect(metrics).toMatchObject({
      coverageRate: 100,
      baselineCoverageRate: 0,
      suspectLinks: 1,
      verifiedRate: 0,
    });
  });
  it("includes BLOCKED in the pass denominator and excludes SKIPPED from executed count", () => {
    const r = requirement();
    const cases = ["PASSED", "FAILED", "BLOCKED", "SKIPPED"].map((status, i) =>
      testCase("t" + i, [r], {
        executions: [
          {
            testCaseRevision: 1,
            status,
            requirementVersions: [
              { requirementVersionId: r.approvedVersionId },
            ],
          },
        ],
      }),
    );
    const { metrics } = aggregateGraph(graph([r], cases));
    expect(metrics).toMatchObject({
      passRate: 33.3,
      executionRate: 75,
      executedTestCases: 3,
      skippedTestCases: 1,
      blockedTestCases: 1,
    });
  });
  it("excludes rejected defects from density and uses first resolution despite reopening", () => {
    const r = requirement();
    const reopened = defect("b1", "REOPENED", "r1", [
      {
        fromStatus: "IN_PROGRESS",
        toStatus: "RESOLVED",
        createdAt: new Date("2026-09-21T02:00:00Z"),
      },
      {
        fromStatus: "RETEST",
        toStatus: "REOPENED",
        createdAt: new Date("2026-09-21T03:00:00Z"),
      },
      {
        fromStatus: "IN_PROGRESS",
        toStatus: "RESOLVED",
        createdAt: new Date("2026-09-21T06:00:00Z"),
      },
    ]);
    const { metrics } = aggregateGraph(
      graph([r], [], [reopened, defect("b2", "REJECTED")]),
    );
    expect(metrics).toMatchObject({
      totalDefects: 2,
      defectDensity: 1,
      resolutionSampleCount: 1,
      meanTimeToResolveHours: 2,
      reopenedDefects: 1,
      openDefects: 1,
    });
  });
  it("treats archived requirement links as outside the current execution scope", () => {
    const live = requirement(),
      old = requirement("old", { status: "DEPRECATED" });
    const tc = testCase("t", [live, old], {
      executions: [
        {
          testCaseRevision: 1,
          status: "PASSED",
          requirementVersions: [
            { requirementVersionId: live.approvedVersionId },
          ],
        },
      ],
    });
    expect(currentResult(tc)).toBe("PASSED");
  });
  it.each([
    [
      "edited case",
      (t: any) => {
        t.revision = 2;
      },
    ],
    [
      "draft case",
      (t: any) => {
        t.status = "DRAFT";
      },
    ],
    [
      "no execution",
      (t: any) => {
        t.executions = [];
      },
    ],
    [
      "unlinked case",
      (t: any) => {
        t.requirementLinks = [];
      },
    ],
    [
      "changed link set",
      (t: any) => {
        t.executions[0].requirementVersions.push({
          requirementVersionId: "extra",
        });
      },
    ],
  ])("rejects stale evidence for %s", (_label, change) => {
    const tc = testCase();
    change(tc);
    expect(currentResult(tc)).toBe("NOT_RUN");
  });
});
describe("Untrusted input and export protections", () => {
  it("rejects explicit null on optional create and partial update fields", async () => {
    const update = plainToInstance(UpdateRequirementDto, {
      expectedRevision: 1,
      changeReason: "Reason",
      title: null,
      priority: null,
    });
    const fields = (await validate(update)).map((e) => e.property);
    expect(fields).toEqual(expect.arrayContaining(["title", "priority"]));
    const plan = plainToInstance(CreatePlanDto, {
      title: "Plan",
      description: null,
    });
    expect((await validate(plan)).map((e) => e.property)).toContain(
      "description",
    );
  });
  it("allows omitted optional fields while requiring a reason for a new snapshot", async () => {
    expect(
      await validate(
        plainToInstance(UpdateRequirementDto, {
          expectedRevision: 1,
          title: "Changed",
          changeReason: "Changed acceptance criteria",
        }),
      ),
    ).toHaveLength(0);
    expect(
      (
        await validate(
          plainToInstance(UpdateRequirementDto, {
            expectedRevision: 1,
            title: "Changed",
          }),
        )
      ).map((e) => e.property),
    ).toContain("changeReason");
  });
  it("requires pinned baseline IDs and a meaningful result for a new execution", async () => {
    const result = plainToInstance(CreateExecutionDto, {
      testCaseId: uuid,
      expectedRevision: 1,
      status: "PASSED",
      actualResult: "   ",
    });
    const fields = (await validate(result)).map((e) => e.property);
    expect(fields).toEqual(
      expect.arrayContaining(["expectedRequirementVersionIds", "actualResult"]),
    );
  });
  it("validates nested test steps instead of accepting arbitrary JSON", async () => {
    const result = plainToInstance(CreateCaseDto, {
      title: "Checkout",
      testSteps: [{ action: " " }],
      expectedResult: "Order created",
    });
    expect((await validate(result)).map((e) => e.property)).toContain(
      "testSteps",
    );
  });
  it("rejects zero or excessive pagination and invalid review filters", async () => {
    const result = plainToInstance(ListDto, {
      page: "0",
      pageSize: "200",
      needsReview: "maybe",
    });
    expect((await validate(result)).map((e) => e.property)).toEqual(
      expect.arrayContaining(["page", "pageSize", "needsReview"]),
    );
  });
  it("validates defect severity and source query filters", async () => {
    expect(
      await validate(
        plainToInstance(ListDto, {
          severity: "CRITICAL",
          source: "MANUAL",
        }),
      ),
    ).toHaveLength(0);
    const invalid = await validate(
      plainToInstance(ListDto, {
        severity: "EXTREME",
        source: "IMPORT",
      }),
    );
    expect(invalid.map((e) => e.property)).toEqual(
      expect.arrayContaining(["severity", "source"]),
    );
  });
  it.each([
    '=HYPERLINK("https://example.invalid")',
    "+1+1",
    "-1+1",
    "@SUM(1)",
    " \t=1+1",
  ])("neutralizes spreadsheet formula %s", (input) => {
    expect(csvCell(input).startsWith("\"'")).toBe(true);
  });
  it("quotes CSV delimiters/newlines and escapes HTML instead of injecting user markup", () => {
    expect(csvCell('A,"B"\nC')).toBe('"A,""B""\nC"');
    expect(escapeHtml("<script>\"&'</script>")).toBe(
      "&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;",
    );
    expect(csvCell(null)).toBe('""');
    expect(escapeHtml(null)).toBe("");
  });
});
describe("Transactional consistency helpers", () => {
  it("rejects stale revision and missing records without continuing a write", () => {
    expect(() => assertRevision({ revision: 2 }, 1)).toThrow(ConflictException);
    expect(() => requireRecord(null)).toThrow(NotFoundException);
    expect(assertRevision({ revision: 2 }, 2)).toBeUndefined();
    expect(ratio(1, 3)).toBe(33.3);
  });
  it("retries a serialization conflict without returning partial results", async () => {
    const error = new Prisma.PrismaClientKnownRequestError(
      "serialization conflict",
      { code: "P2034", clientVersion: "6" },
    );
    const operation = jest.fn().mockResolvedValue({ saved: true });
    const prisma = {
      $transaction: jest
        .fn()
        .mockRejectedValueOnce(error)
        .mockImplementation(async (fn) => fn({})),
    } as any;
    await expect(transaction(prisma, operation)).resolves.toEqual({
      saved: true,
    });
    expect(prisma.$transaction).toHaveBeenCalledTimes(2);
  });
  it("maps uniqueness races to a conflict and never retries business validation errors", async () => {
    const duplicate = new Prisma.PrismaClientKnownRequestError("unique", {
      code: "P2002",
      clientVersion: "6",
    });
    const prisma = {
      $transaction: jest.fn().mockRejectedValue(duplicate),
    } as any;
    await expect(transaction(prisma, jest.fn())).rejects.toThrow(
      ConflictException,
    );
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    prisma.$transaction.mockRejectedValue(new BadRequestException("invalid"));
    await expect(transaction(prisma, jest.fn())).rejects.toThrow(
      BadRequestException,
    );
  });
  it("limits serialization retries to avoid an unbounded request", async () => {
    const error = new Prisma.PrismaClientKnownRequestError("conflict", {
      code: "P2034",
      clientVersion: "6",
    });
    const prisma = { $transaction: jest.fn().mockRejectedValue(error) } as any;
    await expect(transaction(prisma, jest.fn())).rejects.toThrow(
      ConflictException,
    );
    expect(prisma.$transaction).toHaveBeenCalledTimes(3);
  });
});
