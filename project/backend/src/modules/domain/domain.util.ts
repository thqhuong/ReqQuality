import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, ProjectRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

export const personSelect = { id: true, fullName: true, email: true };
export type Db = Prisma.TransactionClient;
export function assertRevision(record: { revision: number }, expected: number) {
  if (record.revision !== expected)
    throw new ConflictException(
      "Dữ liệu đã thay đổi. Hãy tải lại trước khi lưu.",
    );
}
export function requireRecord<T>(record: T | null, label = "Dữ liệu"): T {
  if (!record)
    throw new NotFoundException(label + " không tồn tại trong dự án.");
  return record;
}
export function pageArgs(query: { page?: number; pageSize?: number }) {
  const page = query.page || 1,
    pageSize = query.pageSize || 25;
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}
export async function transaction<T>(
  prisma: PrismaService,
  operation: (tx: Db) => Promise<T>,
): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 15000,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034"
      ) {
        if (attempt < 2) continue;
        throw new ConflictException("Có thay đổi đồng thời. Hãy thử lại.");
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      )
        throw new ConflictException("Mã hoặc liên kết đã tồn tại.");
      throw error;
    }
  }
  throw new ConflictException("Có thay đổi đồng thời. Hãy thử lại.");
}
export async function nextCode(
  tx: Db,
  projectId: string,
  kind: "REQ" | "TC" | "TP" | "BUG",
) {
  const project = requireRecord(
    await tx.project.findUnique({ where: { id: projectId } }),
    "Dự án",
  );
  const count =
    kind === "REQ"
      ? await tx.requirement.count({ where: { projectId } })
      : kind === "TC"
        ? await tx.testCase.count({ where: { projectId } })
        : kind === "TP"
          ? await tx.testPlan.count({ where: { projectId } })
          : await tx.defect.count({ where: { projectId } });
  return project.key + "-" + kind + "-" + String(count + 1).padStart(3, "0");
}
export async function notify(
  tx: Db,
  projectId: string,
  actorId: string,
  event: {
    type: string;
    title: string;
    message: string;
    entityType: string;
    entityId: string;
  },
  roles?: ProjectRole[],
  userIds?: string[],
) {
  const members = await tx.projectMember.findMany({
    where: {
      projectId,
      ...(roles ? { role: { in: roles } } : {}),
      ...(userIds ? { userId: { in: userIds } } : {}),
    },
  });
  const recipients = members.filter((m) => m.userId !== actorId);
  if (recipients.length)
    await tx.notification.createMany({
      data: recipients.map((m) => ({ ...event, projectId, userId: m.userId })),
    });
}
export async function validateAssignee(
  tx: Db,
  projectId: string,
  userId?: string | null,
) {
  if (!userId) return;
  const member = await tx.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    include: { user: true },
  });
  if (!member || member.role !== ProjectRole.DEVELOPER || !member.user.isActive)
    throw new BadRequestException(
      "Người được giao phải là Developer đang hoạt động của dự án.",
    );
}
export function unique(values: string[]) {
  return [...new Set(values)];
}
export function ratio(numerator: number, denominator: number) {
  return denominator ? Math.round((numerator / denominator) * 1000) / 10 : null;
}
export function csvCell(value: unknown) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
export function escapeHtml(value: unknown) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ] as string,
  );
}
