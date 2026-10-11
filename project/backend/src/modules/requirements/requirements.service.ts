import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from "@nestjs/common";
import { ProjectRole, RequirementStatus, ReviewStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AccessService } from "../../common/access.service";
import {
  CreateRequirementDto,
  UpdateRequirementDto,
  ListDto,
} from "../domain/domain.dto";
import {
  transaction,
  assertRevision,
  requireRecord,
  pageArgs,
  nextCode,
  personSelect,
  validateAssignee,
  notify,
} from "../domain/domain.util";

export const requirementInclude = {
  currentVersionRecord: true,
  approvedVersion: true,
  assignedTo: { select: personSelect },
  createdBy: { select: personSelect },
  testCaseLinks: { include: { testCase: true, reviewedVersion: true } },
};
@Injectable()
export class RequirementsService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}
  async list(projectId: string, userId: string, query: ListDto) {
    await this.access.requireMember(projectId, userId);
    const { page, pageSize, skip, take } = pageArgs(query);
    if (
      query.status &&
      !Object.values(RequirementStatus).includes(
        query.status as RequirementStatus,
      )
    )
      throw new BadRequestException("Trạng thái yêu cầu không hợp lệ.");
    const where = {
      projectId,
      ...(query.type ? { type: query.type } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.assigneeId ? { assignedToId: query.assigneeId } : {}),
      ...(query.status ? { status: query.status as RequirementStatus } : {}),
      ...(query.search
        ? {
            OR: [
              {
                title: { contains: query.search, mode: "insensitive" as const },
              },
              {
                reqCode: {
                  contains: query.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.requirement.findMany({
        where,
        include: requirementInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      this.prisma.requirement.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }
  async get(projectId: string, userId: string, id: string) {
    await this.access.requireMember(projectId, userId);
    return requireRecord(
      await this.prisma.requirement.findFirst({
        where: { id, projectId },
        include: requirementInclude,
      }),
      "Yêu cầu",
    );
  }
  async versions(projectId: string, userId: string, id: string) {
    await this.get(projectId, userId, id);
    return this.prisma.requirementVersion.findMany({
      where: { requirementId: id },
      orderBy: { sequence: "desc" },
      include: {
        modifiedBy: { select: personSelect },
        approvedBy: { select: personSelect },
      },
    });
  }
  async create(projectId: string, userId: string, dto: CreateRequirementDto) {
    await this.access.requireMember(projectId, userId, [
      ProjectRole.PROJECT_MANAGER,
      ProjectRole.DEVELOPER,
    ]);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      await validateAssignee(tx, projectId, dto.assignedToId);
      const req = await tx.requirement.create({
        data: {
          ...dto,
          projectId,
          createdById: userId,
          reqCode: await nextCode(tx, projectId, "REQ"),
        },
      });
      const version = await tx.requirementVersion.create({
        data: {
          requirementId: req.id,
          versionNumber: "v1",
          sequence: 1,
          title: req.title,
          description: req.description,
          type: req.type,
          priority: req.priority,
          acceptanceCriteria: req.acceptanceCriteria,
          storyPoints: req.storyPoints,
          modifiedById: userId,
          changeReason: "Initial draft",
        },
      });
      return tx.requirement.update({
        where: { id: req.id },
        data: { currentVersionId: version.id },
        include: requirementInclude,
      });
    });
  }
  async update(
    projectId: string,
    userId: string,
    id: string,
    dto: UpdateRequirementDto,
  ) {
    const member = await this.access.requireMember(projectId, userId, [
      ProjectRole.PROJECT_MANAGER,
      ProjectRole.DEVELOPER,
    ]);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      const req = requireRecord(
        await tx.requirement.findFirst({
          where: { id, projectId },
          include: { currentVersionRecord: true },
        }),
        "Yêu cầu",
      );
      assertRevision(req, dto.expectedRevision);
      if (
        member.role === ProjectRole.DEVELOPER &&
        req.currentVersionRecord?.reviewStatus !== ReviewStatus.DRAFT
      )
        throw new ForbiddenException(
          "Developer chỉ được chỉnh sửa bản nháp. PM tạo bản nháp mới khi thay đổi baseline.",
        );
      if (req.status === RequirementStatus.DEPRECATED)
        throw new ConflictException("Yêu cầu đã lưu trữ.");
      await validateAssignee(tx, projectId, dto.assignedToId);
      const { expectedRevision, changeReason, ...content } = dto;
      const merged = { ...req, ...content };
      const sequence = (req.currentVersionRecord?.sequence || 0) + 1;
      const version = await tx.requirementVersion.create({
        data: {
          requirementId: id,
          versionNumber: "v" + sequence,
          sequence,
          title: merged.title,
          description: merged.description,
          type: merged.type,
          priority: merged.priority,
          acceptanceCriteria: merged.acceptanceCriteria,
          storyPoints: merged.storyPoints,
          modifiedById: userId,
          changeReason,
        },
      });
      return tx.requirement.update({
        where: { id },
        data: {
          ...content,
          currentVersionId: version.id,
          currentVersion: version.versionNumber,
          status: RequirementStatus.DRAFT,
          revision: { increment: 1 },
        },
        include: requirementInclude,
      });
    });
  }
  async action(
    projectId: string,
    userId: string,
    id: string,
    expectedRevision: number,
    action: "submit" | "approve" | "archive",
  ) {
    const roles =
      action === "submit"
        ? [ProjectRole.PROJECT_MANAGER, ProjectRole.DEVELOPER]
        : [ProjectRole.PROJECT_MANAGER];
    await this.access.requireMember(projectId, userId, roles);
    await this.access.ensureEditable(projectId);
    return transaction(this.prisma, async (tx) => {
      const req = requireRecord(
        await tx.requirement.findFirst({
          where: { id, projectId },
          include: { currentVersionRecord: true },
        }),
        "Yêu cầu",
      );
      assertRevision(req, expectedRevision);
      if (req.status === RequirementStatus.DEPRECATED)
        throw new ConflictException("Yêu cầu đã lưu trữ.");
      if (action === "archive")
        return tx.requirement.update({
          where: { id },
          data: {
            status: RequirementStatus.DEPRECATED,
            revision: { increment: 1 },
          },
          include: requirementInclude,
        });
      const version = requireRecord(req.currentVersionRecord, "Phiên bản");
      if (action === "submit") {
        if (version.reviewStatus !== ReviewStatus.DRAFT)
          throw new BadRequestException("Chỉ gửi duyệt bản nháp.");
        await tx.requirementVersion.update({
          where: { id: version.id },
          data: { reviewStatus: ReviewStatus.UNDER_REVIEW },
        });
        await notify(
          tx,
          projectId,
          userId,
          {
            type: "REQUIREMENT_SUBMITTED",
            title: "Yêu cầu chờ duyệt",
            message:
              req.reqCode +
              " " +
              version.versionNumber +
              " đang chờ phê duyệt.",
            entityType: "requirement",
            entityId: id,
          },
          [ProjectRole.PROJECT_MANAGER],
        );
        return tx.requirement.update({
          where: { id },
          data: {
            status: RequirementStatus.UNDER_REVIEW,
            revision: { increment: 1 },
          },
          include: requirementInclude,
        });
      }
      if (version.reviewStatus !== ReviewStatus.UNDER_REVIEW)
        throw new BadRequestException("Phiên bản phải được gửi duyệt trước.");
      await tx.requirementVersion.update({
        where: { id: version.id },
        data: {
          reviewStatus: ReviewStatus.APPROVED,
          approvedById: userId,
          approvedAt: new Date(),
        },
      });
      await tx.requirementTestCase.updateMany({
        where: { requirementId: id, reviewedVersionId: { not: version.id } },
        data: {
          status: "NEEDS_REVIEW",
          reviewReason:
            req.reqCode +
            " được duyệt " +
            version.versionNumber +
            ": " +
            (version.changeReason || "Nội dung mới"),
        },
      });
      await notify(tx, projectId, userId, {
        type: "BASELINE_CHANGED",
        title: "Baseline yêu cầu đã thay đổi",
        message:
          req.reqCode +
          " " +
          version.versionNumber +
          " đã duyệt. Rà soát liên kết và chạy lại kiểm thử.",
        entityType: "requirement",
        entityId: id,
      });
      return tx.requirement.update({
        where: { id },
        data: {
          status: RequirementStatus.APPROVED,
          approvedVersionId: version.id,
          revision: { increment: 1 },
        },
        include: requirementInclude,
      });
    });
  }
}
