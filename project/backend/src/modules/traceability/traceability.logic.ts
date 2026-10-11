import { Db, ratio } from "../domain/domain.util";
import { sameSet } from "../tests/execution.util";
export async function loadGraph(tx: Db, projectId: string) {
  const [requirements, testCases, defects] = await Promise.all([
    tx.requirement.findMany({
      where: { projectId, status: { not: "DEPRECATED" } },
      include: { approvedVersion: true },
      orderBy: { reqCode: "asc" },
    }),
    tx.testCase.findMany({
      where: { projectId, status: { not: "DEPRECATED" } },
      include: {
        requirementLinks: { include: { requirement: true } },
        executions: {
          orderBy: [{ executedAt: "desc" }, { id: "desc" }],
          take: 1,
          include: { requirementVersions: true },
        },
      },
      orderBy: { testCode: "asc" },
    }),
    tx.defect.findMany({
      where: { projectId },
      include: {
        requirementVersions: { include: { requirementVersion: true } },
        history: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { defectCode: "asc" },
    }),
  ]);
  return { requirements, testCases, defects };
}
export type ProjectGraph = Awaited<ReturnType<typeof loadGraph>>;
export function currentResult(tc: ProjectGraph["testCases"][number]) {
  const links = tc.requirementLinks.filter(
    (l) => l.requirement.status !== "DEPRECATED",
  );
  const latest = tc.executions[0];
  if (
    tc.status !== "READY" ||
    !latest ||
    latest.testCaseRevision !== tc.revision ||
    !links.length ||
    links.some(
      (l) =>
        l.status !== "VALID" ||
        l.reviewedVersionId !== l.requirement.approvedVersionId,
    )
  )
    return "NOT_RUN" as const;
  const versionIds = [...new Set(links.map((l) => l.reviewedVersionId))];
  return sameSet(
    versionIds,
    latest.requirementVersions.map((v) => v.requirementVersionId),
  )
    ? latest.status
    : ("NOT_RUN" as const);
}
export function isOpenDefect(status: string) {
  return status !== "CLOSED" && status !== "REJECTED";
}
export function aggregateGraph(graph: ProjectGraph) {
  const { requirements, testCases, defects } = graph;
  const rows = requirements.map((req) => {
    const relatedCases = testCases.filter((tc) =>
      tc.requirementLinks.some((l) => l.requirementId === req.id),
    );
    const relatedDefects = defects.filter((d) =>
      d.requirementVersions.some(
        (v) => v.requirementVersion.requirementId === req.id,
      ),
    );
    const caseRows = relatedCases.map((tc) => {
      const link = tc.requirementLinks.find((l) => l.requirementId === req.id)!;
      return {
        id: tc.id,
        testCode: tc.testCode,
        title: tc.title,
        priority: tc.priority,
        latestStatus: currentResult(tc),
        needsReview:
          link.status !== "VALID" ||
          link.reviewedVersionId !== req.approvedVersionId,
        reviewedVersionId: link.reviewedVersionId,
      };
    });
    let coverageStatus:
      "ORPHAN" | "NEEDS_REVIEW" | "IN_PROGRESS" | "AT_RISK" | "VERIFIED";
    if (!caseRows.length) coverageStatus = "ORPHAN";
    else if (
      caseRows.some((t) => t.latestStatus === "FAILED") ||
      relatedDefects.some((d) => isOpenDefect(d.status))
    )
      coverageStatus = "AT_RISK";
    else if (caseRows.some((t) => t.needsReview))
      coverageStatus = "NEEDS_REVIEW";
    else if (
      req.approvedVersionId &&
      caseRows.every((t) => t.latestStatus === "PASSED")
    )
      coverageStatus = "VERIFIED";
    else coverageStatus = "IN_PROGRESS";
    return {
      requirement: {
        id: req.id,
        reqCode: req.reqCode,
        title: req.approvedVersion?.title || req.title,
        type: req.approvedVersion?.type || req.type,
        priority: req.approvedVersion?.priority || req.priority,
        status: req.status,
        version: req.approvedVersion?.versionNumber || req.currentVersion,
        approvedVersionId: req.approvedVersionId,
        pendingDraft: req.currentVersionId !== req.approvedVersionId,
      },
      testCases: caseRows,
      defects: relatedDefects.map((d) => ({
        id: d.id,
        defectCode: d.defectCode,
        title: d.title,
        severity: d.severity,
        status: d.status,
        source: d.source,
      })),
      coverageStatus,
    };
  });
  const results = testCases.map(currentResult);
  const passed = results.filter((s) => s === "PASSED").length,
    failed = results.filter((s) => s === "FAILED").length,
    blocked = results.filter((s) => s === "BLOCKED").length,
    skipped = results.filter((s) => s === "SKIPPED").length;
  const baselined = requirements.filter((r) => r.approvedVersionId).length;
  const baselineCovered = rows.filter(
    (r) =>
      r.requirement.approvedVersionId &&
      r.testCases.some((t) => !t.needsReview),
  ).length;
  const covered = rows.filter((r) => r.testCases.length).length;
  const verified = rows.filter((r) => r.coverageStatus === "VERIFIED").length;
  const suspect = testCases.reduce(
    (n, tc) =>
      n +
      tc.requirementLinks.filter(
        (l) =>
          l.requirement.status !== "DEPRECATED" &&
          (l.status !== "VALID" ||
            l.reviewedVersionId !== l.requirement.approvedVersionId),
      ).length,
    0,
  );
  const resolutionHours = defects.flatMap((d) => {
    const first = d.history.find(
      (h) => h.toStatus === "RESOLVED" && h.fromStatus !== "RESOLVED",
    );
    return first
      ? [
          Math.max(
            0,
            (new Date(first.createdAt).getTime() -
              new Date(d.createdAt).getTime()) /
              3600000,
          ),
        ]
      : [];
  });
  const severityDistribution = {
    BLOCKER: 0,
    CRITICAL: 0,
    MAJOR: 0,
    MINOR: 0,
    TRIVIAL: 0,
  };
  defects.forEach((d) => severityDistribution[d.severity]++);
  const metrics = {
    totalRequirements: requirements.length,
    baselinedRequirements: baselined,
    coveredRequirements: covered,
    baselineCoveredRequirements: baselineCovered,
    verifiedRequirements: verified,
    orphanRequirements: requirements.length - covered,
    suspectLinks: suspect,
    coverageRate: ratio(covered, requirements.length),
    baselineCoverageRate: ratio(baselineCovered, baselined),
    verifiedRate: ratio(verified, baselined),
    orphanRate: ratio(requirements.length - covered, requirements.length),
    totalTestCases: testCases.length,
    executedTestCases: passed + failed + blocked,
    passedTestCases: passed,
    failedTestCases: failed,
    blockedTestCases: blocked,
    skippedTestCases: skipped,
    executionRate: ratio(passed + failed + blocked, testCases.length),
    passRate: ratio(passed, passed + failed + blocked),
    openDefects: defects.filter((d) => isOpenDefect(d.status)).length,
    totalDefects: defects.length,
    defectDensity: requirements.length
      ? Math.round(
          (defects.filter((d) => d.status !== "REJECTED").length /
            requirements.length) *
            100,
        ) / 100
      : null,
    reopenedDefects: defects.filter((d) => d.status === "REOPENED").length,
    resolutionSampleCount: resolutionHours.length,
    meanTimeToResolveHours: resolutionHours.length
      ? Math.round(
          (resolutionHours.reduce((a, b) => a + b, 0) /
            resolutionHours.length) *
            100,
        ) / 100
      : null,
    severityDistribution,
  };
  return { rows, metrics };
}
