import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ProjectRole, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AccessService {
  constructor(private readonly prisma: PrismaService) {}

  async requireMember(projectId: string, userId: string, roles?: ProjectRole[]) {
    const member = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
      include: { project: true },
    });
    if (!member || (roles && !roles.includes(member.role))) {
      throw new ForbiddenException('Bạn không có quyền thực hiện thao tác trong dự án này.');
    }
    return member;
  }

  async ensureEditable(projectId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Không tìm thấy dự án.');
    if (project.status === ProjectStatus.ARCHIVED) {
      throw new ForbiddenException('Dự án đã lưu trữ. Hãy khôi phục dự án trước khi chỉnh sửa.');
    }
    return project;
  }
}
