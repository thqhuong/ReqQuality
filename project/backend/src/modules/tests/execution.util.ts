import { BadRequestException, ConflictException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Db, requireRecord, unique, personSelect } from "../domain/domain.util";
import { ExecutionResultDto } from "../domain/domain.dto";
export const executionInclude = {
  testCase: true,
  executedBy: { select: personSelect },
  testPlan: true,
  requirementVersions: {
    include: {
      requirementVersion: {
        include: {
          requirement: { select: { id: true, reqCode: true, title: true } },
        },
      },
    },
  },
};
export async function executableCase(
  tx: Db,
  projectId: string,
  testCaseId: string,
) {
  const tc = requireRecord(
    await tx.testCase.findFirst({
      where: { id: testCaseId, projectId },
      include: { requirementLinks: { include: { requirement: true } } },
    }),
    "Ca kiểm thử",
  );
  if (tc.status !== "READY")
    throw new BadRequestException("Chỉ thực thi ca kiểm thử READY.");
  const links = tc.requirementLinks.filter(
    (l) => l.requirement.status !== "DEPRECATED",
  );
  if (!links.length)
    throw new BadRequestException(
      "Ca kiểm thử cần liên kết ít nhất một yêu cầu đã duyệt.",
    );
  if (
    links.some(
      (l) =>
        l.status !== "VALID" ||
        l.reviewedVersionId !== l.requirement.approvedVersionId,
    )
  )
    throw new ConflictException(
      "Liên kết yêu cầu cần được rà soát cho baseline hiện hành.",
    );
  return {
    tc,
    versionIds: unique(links.map((l) => l.reviewedVersionId)),
    requirementIds: unique(links.map((l) => l.requirementId)),
  };
}
export async function recordExecution(
  tx: Db,
  projectId: string,
  userId: string,
  context: Awaited<ReturnType<typeof executableCase>>,
  dto: ExecutionResultDto,
  testPlanId?: string,
) {
  const { tc, versionIds } = context;
  if (testPlanId) {
    const plan = await tx.testPlan.findFirst({
      where: {
        id: testPlanId,
        projectId,
        status: { not: "ARCHIVED" },
        testCases: { some: { testCaseId: tc.id } },
      },
    });
    if (!plan)
      throw new BadRequestException(
        "Ca kiểm thử không nằm trong kế hoạch đang hoạt động của dự án.",
      );
  }
  const snapshot = {
    id: tc.id,
    testCode: tc.testCode,
    title: tc.title,
    revision: tc.revision,
    preconditions: tc.preconditions,
    testSteps: tc.testSteps,
    testData: tc.testData,
    expectedResult: tc.expectedResult,
  };
  return tx.testExecution.create({
    data: {
      projectId,
      testCaseId: tc.id,
      testPlanId,
      testCaseRevision: tc.revision,
      testCaseSnapshot: snapshot as Prisma.InputJsonValue,
      executedById: userId,
      status: dto.status,
      actualResult: dto.actualResult,
      executionNotes: dto.executionNotes,
      environment: dto.environment,
      buildVersion: dto.buildVersion,
      requirementVersions: {
        create: versionIds.map((requirementVersionId) => ({
          requirementVersionId,
        })),
      },
    },
    include: executionInclude,
  });
}
export function sameSet(a: string[], b: string[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}
