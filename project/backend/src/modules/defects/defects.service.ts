import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from "@nestjs/common";
import { ProjectRole, DefectStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AccessService } from "../../common/access.service";
import {
  CreateDefectDto,
  ListDto,
  VerificationDto,
  RetestDto,
} from "../domain/domain.dto";
import {
  transaction,
  assertRevision,
  requireRecord,
  pageArgs,
  nextCode,
  personSelect,
  unique,
  notify,
  validateAssignee,
} from "../domain/domain.util";
import {
  executableCase,
  recordExecution,
  sameSet,
} from "../tests/execution.util";
export const defectInclude = {
  reporter: { select: personSelect },
  assignee: { select: personSelect },
  requirementVersions: {
    include: {
      requirementVersion: {
        include: {
          requirement: {
            select: {
              id: true,
              reqCode: true,
              title: true,
              approvedVersionId: true,
            },
          },
        },
      },
    },
  },
  testExecution: { include: { testCase: true } },
  verificationTestCase: true,
  history: {
    orderBy: { createdAt: "asc" as const },
    include: { actor: { select: personSelect }, testExecution: true },
  },
};
@Injectable()
export class DefectsService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}
  async list(projectId: string, userId: string, query: ListDto) {
    await this.access.requireMember(projectId, userId);
    const { page, pageSize, skip, take } = pageArgs(query);
    if (
      query.status &&
      !Object.values(DefectStatus).includes(query.status as DefectStatus)
    )
      throw new BadRequestException("Trạng thái lỗi không hợp lệ.");
    const where = {
      projectId,
      ...(query.status ? { status: query.status as DefectStatus } : {}),
      ...(query.assigneeId ? { assigneeId: query.assigneeId } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.severity ? { severity: query.severity } : {}),
      ...(query.source ? { source: query.source } : {}),
      ...(query.search
        ? {
            OR: [
              {
                title: { contains: query.search, mode: "insensitive" as const },
              },
              {
                defectCode: {
                  contains: query.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.defect.findMany({
        where,
        include: defectInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      this.prisma.defect.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }
  async get(projectId: string, userId: string, id: string) {
    await this.access.requireMember(projectId, userId);
    return requireRecord(
      await this.prisma.defect.findFirst({
        where: { id, projectId },
        include: defectInclude,
      }),
      "Lỗi",
    );
  }
  async create(projectId: string, userId: string, dto: CreateDefectDto) {
    await this.access.requireMember(projectId, userId, [ProjectRole.TESTER]);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      let versionIds: string[];
      if (dto.source === "EXECUTION") {
        if (!dto.testExecutionId || dto.requirementVersionIds?.length)
          throw new BadRequestException(
            "Nguồn EXECUTION cần đúng một execution; yêu cầu được lấy từ snapshot thực thi.",
          );
        const execution = requireRecord(
          await tx.testExecution.findFirst({
            where: { id: dto.testExecutionId, projectId },
            include: { requirementVersions: true },
          }),
          "Lượt thực thi",
        );
        if (execution.status !== "FAILED")
          throw new BadRequestException("Chỉ tạo lỗi từ lượt thực thi FAILED.");
        versionIds = execution.requirementVersions.map(
          (r) => r.requirementVersionId,
        );
      } else {
        if (dto.testExecutionId || !dto.requirementVersionIds?.length)
          throw new BadRequestException(
            "Lỗi thủ công cần ít nhất một baseline yêu cầu và không có execution nguồn.",
          );
        versionIds = unique(dto.requirementVersionIds);
        const versions = await tx.requirementVersion.findMany({
          where: { id: { in: versionIds } },
          include: { requirement: true },
        });
        if (
          versions.length !== versionIds.length ||
          versions.some(
            (v) =>
              v.requirement.projectId !== projectId ||
              v.requirement.status === "DEPRECATED" ||
              v.requirement.approvedVersionId !== v.id,
          )
        )
          throw new BadRequestException(
            "Chọn baseline hiện hành của các yêu cầu trong dự án.",
          );
      }
      if (!versionIds.length)
        throw new BadRequestException(
          "Nguồn lỗi không có bằng chứng truy vết yêu cầu.",
        );
      const defect = await tx.defect.create({
        data: {
          projectId,
          defectCode: await nextCode(tx, projectId, "BUG"),
          source: dto.source,
          testExecutionId: dto.testExecutionId,
          title: dto.title,
          description: dto.description,
          stepsToReproduce: dto.stepsToReproduce,
          severity: dto.severity,
          priority: dto.priority,
          reporterId: userId,
          requirementVersions: {
            create: versionIds.map((requirementVersionId) => ({
              requirementVersionId,
            })),
          },
          history: {
            create: {
              actorId: userId,
              toStatus: "NEW",
              note: "Defect reported from " + dto.source,
            },
          },
        },
        include: defectInclude,
      });
      await notify(
        tx,
        projectId,
        userId,
        {
          type: "DEFECT_CREATED",
          title: "Lỗi mới cần phân công",
          message: defect.defectCode + ": " + defect.title,
          entityType: "defect",
          entityId: defect.id,
        },
        [ProjectRole.PROJECT_MANAGER],
      );
      return defect;
    });
  }
  async transition(
    projectId: string,
    userId: string,
    id: string,
    action: "assign" | "start" | "resolve" | "reject",
    dto: {
      expectedRevision: number;
      assigneeId?: string;
      resolutionNotes?: string;
      reason?: string;
    },
  ) {
    const role =
      action === "assign" || action === "reject"
        ? ProjectRole.PROJECT_MANAGER
        : ProjectRole.DEVELOPER;
    await this.access.requireMember(projectId, userId, [role]);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      const defect = requireRecord(
        await tx.defect.findFirst({ where: { id, projectId } }),
        "Lỗi",
      );
      assertRevision(defect, dto.expectedRevision);
      let next: DefectStatus;
      let note: string;
      let historyCreatedAt: Date | undefined;
      const data: Prisma.DefectUpdateInput = { revision: { increment: 1 } };
      if (action === "assign") {
        if (
          !["NEW", "ASSIGNED", "IN_PROGRESS", "REOPENED"].includes(
            defect.status,
          )
        )
          throw new ConflictException(
            "Không thể phân công lỗi ở trạng thái hiện tại.",
          );
        await validateAssignee(tx, projectId, dto.assigneeId);
        data.assignee = { connect: { id: dto.assigneeId! } };
        next = "ASSIGNED";
        note = "Assigned to developer";
      } else if (action === "reject") {
        if (defect.status !== "NEW")
          throw new ConflictException("Chỉ từ chối lỗi mới.");
        next = "REJECTED";
        note = dto.reason!;
      } else {
        if (defect.assigneeId !== userId)
          throw new ForbiddenException(
            "Chỉ Developer được phân công được xử lý lỗi.",
          );
        if (action === "start") {
          if (!["ASSIGNED", "REOPENED"].includes(defect.status))
            throw new ConflictException("Lỗi chưa sẵn sàng bắt đầu xử lý.");
          next = "IN_PROGRESS";
          note = "Investigation started";
        } else {
          if (defect.status !== "IN_PROGRESS")
            throw new ConflictException(
              "Chỉ đánh dấu sửa xong khi lỗi đang IN_PROGRESS.",
            );
          next = "RESOLVED";
          note = dto.resolutionNotes!;
          const resolvedAt = new Date();
          data.resolutionNotes = note;
          data.resolvedAt = resolvedAt;
          data.closedAt = null;
          data.verificationTestCase = { disconnect: true };
          data.verificationTestCaseRevision = null;
          data.verificationVersionIds = [];
          data.verificationNote = null;
          historyCreatedAt = resolvedAt;
        }
      }
      data.status = next;
      const updated = await tx.defect.update({
        where: { id },
        data: {
          ...data,
          history: {
            create: {
              fromStatus: defect.status,
              toStatus: next,
              actorId: userId,
              note,
              ...(historyCreatedAt ? { createdAt: historyCreatedAt } : {}),
            },
          },
        },
        include: defectInclude,
      });
      await notify(
        tx,
        projectId,
        userId,
        {
          type: "DEFECT_" + next,
          title: "Lỗi chuyển trạng thái " + next,
          message: defect.defectCode + ": " + defect.title,
          entityType: "defect",
          entityId: id,
        },
        action === "resolve" ? [ProjectRole.TESTER] : undefined,
        action === "assign" ? [dto.assigneeId!] : undefined,
      );
      return updated;
    });
  }
  async verification(
    projectId: string,
    userId: string,
    id: string,
    dto: VerificationDto,
  ) {
    await this.access.requireMember(projectId, userId, [ProjectRole.TESTER]);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      const defect = requireRecord(
        await tx.defect.findFirst({
          where: { id, projectId },
          include: {
            requirementVersions: { include: { requirementVersion: true } },
          },
        }),
        "Lỗi",
      );
      assertRevision(defect, dto.expectedRevision);
      if (["CLOSED", "REJECTED"].includes(defect.status))
        throw new ConflictException("Lỗi đã kết thúc.");
      if (!["RESOLVED", "RETEST"].includes(defect.status) || !defect.resolvedAt)
        throw new ConflictException(
          "Chỉ chọn hoặc xác nhận mục tiêu xác minh sau khi lỗi đã được sửa xong.",
        );
      const context = await executableCase(tx, projectId, dto.testCaseId);
      const requiredIds = unique(
        defect.requirementVersions.map(
          (r) => r.requirementVersion.requirementId,
        ),
      );
      if (!requiredIds.every((reqId) => context.requirementIds.includes(reqId)))
        throw new BadRequestException(
          "Ca xác minh phải bao phủ tất cả yêu cầu gốc của lỗi.",
        );
      const confirmedAt = new Date(
        Math.max(Date.now(), defect.resolvedAt.getTime()),
      );
      return tx.defect.update({
        where: { id },
        data: {
          verificationTestCaseId: context.tc.id,
          verificationTestCaseRevision: context.tc.revision,
          verificationVersionIds: context.versionIds,
          verificationNote: dto.note,
          revision: { increment: 1 },
          history: {
            create: {
              fromStatus: defect.status,
              toStatus: defect.status,
              actorId: userId,
              note:
                "Verification target: " +
                context.tc.testCode +
                " r" +
                context.tc.revision +
                ". " +
                dto.note,
              createdAt: confirmedAt,
            },
          },
        },
        include: defectInclude,
      });
    });
  }
  async retest(projectId: string, userId: string, id: string, dto: RetestDto) {
    await this.access.requireMember(projectId, userId, [ProjectRole.TESTER]);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      const defect = requireRecord(
        await tx.defect.findFirst({
          where: { id, projectId },
          include: { history: { orderBy: { createdAt: "asc" } } },
        }),
        "Lỗi",
      );
      assertRevision(defect, dto.expectedRevision);
      if (!["RESOLVED", "RETEST"].includes(defect.status) || !defect.resolvedAt)
        throw new ConflictException(
          "Chỉ retest lỗi đã được Developer sửa xong.",
        );
      if (!defect.verificationTestCaseId)
        throw new ConflictException(
          "Cần chọn và xác nhận mục tiêu xác minh sau lần RESOLVED gần nhất trước khi kiểm tra lại.",
        );
      const latestResolved = [...defect.history]
        .reverse()
        .find((h) => h.toStatus === "RESOLVED" && h.fromStatus !== "RESOLVED");
      const latestVerification = [...defect.history]
        .reverse()
        .find(
          (h) =>
            h.fromStatus === h.toStatus &&
            !h.testExecutionId &&
            h.note?.startsWith("Verification target: "),
        );
      if (
        latestVerification &&
        (!["RESOLVED", "RETEST"].includes(
          latestVerification.fromStatus || "",
        ) ||
          latestVerification.createdAt < defect.resolvedAt ||
          (latestResolved &&
            latestVerification.createdAt < latestResolved.createdAt))
      )
        throw new ConflictException(
          "Mục tiêu xác minh được chọn trước lần RESOLVED gần nhất. Hãy xác nhận lại verification target.",
        );
      const context = await executableCase(
        tx,
        projectId,
        defect.verificationTestCaseId,
      );
      if (
        context.tc.revision !== defect.verificationTestCaseRevision ||
        !sameSet(context.versionIds, defect.verificationVersionIds as string[])
      )
        throw new ConflictException(
          "Ca xác minh hoặc baseline đã thay đổi. Hãy xác nhận lại verification target.",
        );
      const execution = await recordExecution(
        tx,
        projectId,
        userId,
        context,
        dto,
      );
      const next: DefectStatus =
        dto.status === "PASSED"
          ? "CLOSED"
          : dto.status === "FAILED"
            ? "REOPENED"
            : "RETEST";
      const updated = await tx.defect.update({
        where: { id },
        data: {
          status: next,
          closedAt: next === "CLOSED" ? new Date() : null,
          ...(next === "REOPENED"
            ? {
                verificationTestCase: { disconnect: true },
                verificationTestCaseRevision: null,
                verificationVersionIds: [],
                verificationNote: null,
              }
            : {}),
          revision: { increment: 1 },
          history: {
            create: {
              fromStatus: defect.status,
              toStatus: next,
              actorId: userId,
              note: dto.actualResult,
              testExecutionId: execution.id,
            },
          },
        },
        include: defectInclude,
      });
      await notify(tx, projectId, userId, {
        type: "DEFECT_RETEST",
        title: "Kết quả kiểm thử lại: " + next,
        message: defect.defectCode + ": " + defect.title,
        entityType: "defect",
        entityId: id,
      });
      return updated;
    });
  }
}
