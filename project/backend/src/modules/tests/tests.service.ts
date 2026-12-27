import {
  Injectable,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import {
  ExecutionStatus,
  Prisma,
  ProjectRole,
  TestCaseStatus,
  TestPlanStatus,
} from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AccessService } from "../../common/access.service";
import {
  ListDto,
  CreatePlanDto,
  UpdatePlanDto,
  CreateCaseDto,
  UpdateCaseDto,
  CreateLinkDto,
  CreateExecutionDto,
} from "../domain/domain.dto";
import {
  transaction,
  assertRevision,
  requireRecord,
  pageArgs,
  nextCode,
  unique,
  Db,
} from "../domain/domain.util";
import {
  executableCase,
  recordExecution,
  executionInclude,
  sameSet,
} from "./execution.util";
export const planInclude = { testCases: { include: { testCase: true } } };
export const caseInclude = {
  requirementLinks: { include: { requirement: true, reviewedVersion: true } },
  planMemberships: { include: { testPlan: true } },
  executions: {
    orderBy: [{ executedAt: "desc" as const }, { id: "desc" as const }],
    take: 1,
    include: { requirementVersions: true },
  },
};
@Injectable()
export class TestsService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}
  async canWrite(projectId: string, userId: string) {
    await this.access.requireMember(projectId, userId, [ProjectRole.TESTER]);
    await this.access.ensureEditable(projectId);
  }
  async list(
    projectId: string,
    userId: string,
    kind: "plans" | "cases" | "executions",
    query: ListDto,
  ) {
    await this.access.requireMember(projectId, userId);
    const { page, pageSize, skip, take } = pageArgs(query);
    if (kind === "executions") {
      if (
        query.status &&
        !Object.values(ExecutionStatus).includes(
          query.status as ExecutionStatus,
        )
      )
        throw new BadRequestException("Kết quả thực thi không hợp lệ.");
      const where = {
        projectId,
        ...(query.status ? { status: query.status as ExecutionStatus } : {}),
        ...(query.testCaseId ? { testCaseId: query.testCaseId } : {}),
        ...(query.testPlanId ? { testPlanId: query.testPlanId } : {}),
      };
      const [items, total] = await this.prisma.$transaction([
        this.prisma.testExecution.findMany({
          where,
          include: executionInclude,
          orderBy: [{ executedAt: "desc" }, { id: "desc" }],
          skip,
          take,
        }),
        this.prisma.testExecution.count({ where }),
      ]);
      return { items, total, page, pageSize };
    }
    if (kind === "plans") {
      if (
        query.status &&
        !Object.values(TestPlanStatus).includes(query.status as TestPlanStatus)
      )
        throw new BadRequestException("Trạng thái kế hoạch không hợp lệ.");
      const planWhere: Prisma.TestPlanWhereInput = {
        projectId,
        ...(query.status ? { status: query.status as TestPlanStatus } : {}),
        ...(query.search
          ? {
              OR: [
                {
                  title: {
                    contains: query.search,
                    mode: "insensitive" as const,
                  },
                },
                {
                  planCode: {
                    contains: query.search,
                    mode: "insensitive" as const,
                  },
                },
              ],
            }
          : {}),
      };
      const [items, total] = await this.prisma.$transaction([
        this.prisma.testPlan.findMany({
          where: planWhere,
          include: planInclude,
          orderBy: { createdAt: "desc" },
          skip,
          take,
        }),
        this.prisma.testPlan.count({ where: planWhere }),
      ]);
      return { items, total, page, pageSize };
    }
    if (
      query.status &&
      !Object.values(TestCaseStatus).includes(query.status as TestCaseStatus)
    )
      throw new BadRequestException("Trạng thái ca kiểm thử không hợp lệ.");
    const caseWhere: Prisma.TestCaseWhereInput = {
      projectId,
      ...(query.search
        ? {
            OR: [
              {
                title: {
                  contains: query.search,
                  mode: "insensitive" as const,
                },
              },
              {
                testCode: {
                  contains: query.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
      ...(query.status ? { status: query.status as TestCaseStatus } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.testPlanId
        ? { planMemberships: { some: { testPlanId: query.testPlanId } } }
        : {}),
      ...(query.needsReview === "true"
        ? {
            requirementLinks: {
              some: {
                status: "NEEDS_REVIEW",
                requirement: { status: { not: "DEPRECATED" } },
              },
            },
          }
        : query.needsReview === "false"
          ? {
              requirementLinks: {
                none: {
                  status: "NEEDS_REVIEW",
                  requirement: { status: { not: "DEPRECATED" } },
                },
              },
            }
          : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.testCase.findMany({
        where: caseWhere,
        include: caseInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      this.prisma.testCase.count({ where: caseWhere }),
    ]);
    return { items, total, page, pageSize };
  }
  async get(
    projectId: string,
    userId: string,
    id: string,
    kind: "plans" | "cases",
  ) {
    await this.access.requireMember(projectId, userId);
    return kind === "plans"
      ? requireRecord(
          await this.prisma.testPlan.findFirst({
            where: { id, projectId },
            include: planInclude,
          }),
          "Kế hoạch kiểm thử",
        )
      : requireRecord(
          await this.prisma.testCase.findFirst({
            where: { id, projectId },
            include: caseInclude,
          }),
          "Ca kiểm thử",
        );
  }
  async getExecution(projectId: string, userId: string, id: string) {
    await this.access.requireMember(projectId, userId);
    return requireRecord(
      await this.prisma.testExecution.findFirst({
        where: { id, projectId },
        include: executionInclude,
      }),
      "Lượt thực thi",
    );
  }
  async validateCases(tx: Db, projectId: string, ids: string[]) {
    const wanted = unique(ids);
    const count = await tx.testCase.count({
      where: { id: { in: wanted }, projectId, status: { not: "DEPRECATED" } },
    });
    if (count !== wanted.length)
      throw new BadRequestException(
        "Danh sách ca kiểm thử có phần tử không hợp lệ hoặc thuộc dự án khác.",
      );
    return wanted;
  }
  async validatePlans(tx: Db, projectId: string, ids: string[]) {
    const wanted = unique(ids);
    const count = await tx.testPlan.count({
      where: { id: { in: wanted }, projectId, status: { not: "ARCHIVED" } },
    });
    if (count !== wanted.length)
      throw new BadRequestException(
        "Danh sách kế hoạch có phần tử không hợp lệ hoặc thuộc dự án khác.",
      );
    return wanted;
  }
  async createPlan(projectId: string, userId: string, dto: CreatePlanDto) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      const { testCaseIds = [], startDate, endDate, ...fields } = dto;
      if (startDate && endDate && new Date(startDate) > new Date(endDate))
        throw new BadRequestException("Ngày bắt đầu phải trước ngày kết thúc.");
      const ids = await this.validateCases(tx, projectId, testCaseIds);
      return tx.testPlan.create({
        data: {
          ...fields,
          startDate: startDate ? new Date(startDate) : undefined,
          endDate: endDate ? new Date(endDate) : undefined,
          projectId,
          leadTesterId: userId,
          planCode: await nextCode(tx, projectId, "TP"),
          testCases: { create: ids.map((testCaseId) => ({ testCaseId })) },
        },
        include: planInclude,
      });
    });
  }
  async updatePlan(
    projectId: string,
    userId: string,
    id: string,
    dto: UpdatePlanDto,
  ) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      const plan = requireRecord(
        await tx.testPlan.findFirst({ where: { id, projectId } }),
        "Kế hoạch",
      );
      assertRevision(plan, dto.expectedRevision);
      if (plan.status === "ARCHIVED")
        throw new ConflictException("Kế hoạch đã lưu trữ.");
      const { expectedRevision, testCaseIds, startDate, endDate, ...fields } =
        dto;
      const start = startDate ? new Date(startDate) : plan.startDate,
        end = endDate ? new Date(endDate) : plan.endDate;
      if (start && end && start > end)
        throw new BadRequestException("Ngày bắt đầu phải trước ngày kết thúc.");
      if (testCaseIds) {
        const historical = await tx.testPlanCase.findMany({
          where: {
            testPlanId: id,
            testCase: { projectId, status: "DEPRECATED" },
          },
          select: { testCaseId: true },
        });
        const retainedIds = historical.map((entry) => entry.testCaseId);
        const retained = new Set(retainedIds);
        const ids = await this.validateCases(
          tx, projectId, testCaseIds.filter((caseId) => !retained.has(caseId)),
        );
        // Historical join rows stay untouched, including for an empty selection.
        await tx.testPlanCase.deleteMany({
          where: { testPlanId: id, testCaseId: { notIn: retainedIds } },
        });
        if (ids.length)
          await tx.testPlanCase.createMany({
            data: ids.map((testCaseId) => ({ testCaseId, testPlanId: id })),
          });
      }
      return tx.testPlan.update({
        where: { id },
        data: {
          ...fields,
          startDate: start,
          endDate: end,
          revision: { increment: 1 },
        },
        include: planInclude,
      });
    });
  }
  async createCase(projectId: string, userId: string, dto: CreateCaseDto) {
    await this.canWrite(projectId, userId);
    if (dto.status === "DEPRECATED")
      throw new BadRequestException(
        "Không tạo ca kiểm thử ở trạng thái lưu trữ.",
      );
    return transaction(this.prisma, async (tx) => {
      const { testPlanIds = [], testSteps, ...fields } = dto;
      const plans = await this.validatePlans(tx, projectId, testPlanIds);
      return tx.testCase.create({
        data: {
          ...fields,
          testSteps: testSteps as unknown as Prisma.InputJsonValue,
          projectId,
          authorId: userId,
          testCode: await nextCode(tx, projectId, "TC"),
          planMemberships: {
            create: plans.map((testPlanId) => ({ testPlanId })),
          },
        },
        include: caseInclude,
      });
    });
  }
  async updateCase(
    projectId: string,
    userId: string,
    id: string,
    dto: UpdateCaseDto,
  ) {
    await this.canWrite(projectId, userId);
    if (dto.status === "DEPRECATED")
      throw new BadRequestException("Sử dụng thao tác lưu trữ riêng.");
    return transaction(this.prisma, async (tx) => {
      const tc = requireRecord(
        await tx.testCase.findFirst({ where: { id, projectId } }),
        "Ca kiểm thử",
      );
      assertRevision(tc, dto.expectedRevision);
      if (tc.status === "DEPRECATED")
        throw new ConflictException("Ca kiểm thử đã lưu trữ.");
      const { expectedRevision, testPlanIds, testSteps, ...fields } = dto;
      if (testPlanIds) {
        const historical = await tx.testPlanCase.findMany({
          where: {
            testCaseId: id,
            testPlan: { projectId, status: "ARCHIVED" },
          },
          select: { testPlanId: true },
        });
        const retainedIds = historical.map((entry) => entry.testPlanId);
        const retained = new Set(retainedIds);
        const plans = await this.validatePlans(
          tx, projectId, testPlanIds.filter((planId) => !retained.has(planId)),
        );
        // Historical join rows stay untouched, including for an empty selection.
        await tx.testPlanCase.deleteMany({
          where: { testCaseId: id, testPlanId: { notIn: retainedIds } },
        });
        if (plans.length)
          await tx.testPlanCase.createMany({
            data: plans.map((testPlanId) => ({ testPlanId, testCaseId: id })),
          });
      }
      return tx.testCase.update({
        where: { id },
        data: {
          ...fields,
          ...(testSteps
            ? { testSteps: testSteps as unknown as Prisma.InputJsonValue }
            : {}),
          revision: { increment: 1 },
        },
        include: caseInclude,
      });
    });
  }
  async archive(
    projectId: string,
    userId: string,
    id: string,
    revision: number,
    kind: "plans" | "cases",
  ) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      if (kind === "plans") {
        const value = requireRecord(
          await tx.testPlan.findFirst({ where: { id, projectId } }),
        );
        assertRevision(value, revision);
        return tx.testPlan.update({
          where: { id },
          data: { status: "ARCHIVED", revision: { increment: 1 } },
          include: planInclude,
        });
      }
      const value = requireRecord(
        await tx.testCase.findFirst({ where: { id, projectId } }),
      );
      assertRevision(value, revision);
      return tx.testCase.update({
        where: { id },
        data: { status: "DEPRECATED", revision: { increment: 1 } },
        include: caseInclude,
      });
    });
  }
  async createLink(projectId: string, userId: string, dto: CreateLinkDto) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      const req = requireRecord(
        await tx.requirement.findFirst({
          where: {
            id: dto.requirementId,
            projectId,
            status: { not: "DEPRECATED" },
          },
        }),
        "Yêu cầu",
      );
      requireRecord(
        await tx.testCase.findFirst({
          where: {
            id: dto.testCaseId,
            projectId,
            status: { not: "DEPRECATED" },
          },
        }),
        "Ca kiểm thử",
      );
      if (!req.approvedVersionId)
        throw new BadRequestException(
          "Yêu cầu cần baseline đã duyệt trước khi liên kết kiểm thử.",
        );
      return tx.requirementTestCase.create({
        data: {
          ...dto,
          projectId,
          reviewedVersionId: req.approvedVersionId,
          reviewedById: userId,
        },
        include: { requirement: true, testCase: true, reviewedVersion: true },
      });
    });
  }
  async reviewLink(
    projectId: string,
    userId: string,
    id: string,
    versionId: string,
  ) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      const link = requireRecord(
        await tx.requirementTestCase.findFirst({
          where: { id, projectId },
          include: { requirement: true, testCase: true },
        }),
        "Liên kết",
      );
      if (
        link.requirement.status === "DEPRECATED" ||
        link.testCase.status === "DEPRECATED"
      )
        throw new ConflictException("Hiện vật đã lưu trữ.");
      if (link.requirement.approvedVersionId !== versionId)
        throw new ConflictException(
          "Baseline đã thay đổi. Hãy tải lại và rà soát bản hiện hành.",
        );
      return tx.requirementTestCase.update({
        where: { id },
        data: {
          reviewedVersionId: versionId,
          status: "VALID",
          reviewReason: null,
          reviewedAt: new Date(),
          reviewedById: userId,
        },
        include: { requirement: true, testCase: true, reviewedVersion: true },
      });
    });
  }
  async unlink(projectId: string, userId: string, id: string) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      requireRecord(
        await tx.requirementTestCase.findFirst({ where: { id, projectId } }),
        "Liên kết",
      );
      await tx.requirementTestCase.delete({ where: { id } });
      return { deleted: true };
    });
  }
  async execute(projectId: string, userId: string, dto: CreateExecutionDto) {
    await this.canWrite(projectId, userId);
    return transaction(this.prisma, async (tx) => {
      const context = await executableCase(tx, projectId, dto.testCaseId);
      assertRevision(context.tc, dto.expectedRevision);
      if (
        !sameSet(context.versionIds, unique(dto.expectedRequirementVersionIds))
      )
        throw new ConflictException(
          "Baseline hoặc liên kết đã thay đổi từ lúc mở phiếu kiểm thử. Hãy tải lại.",
        );
      return recordExecution(
        tx,
        projectId,
        userId,
        context,
        dto,
        dto.testPlanId,
      );
    });
  }
}
