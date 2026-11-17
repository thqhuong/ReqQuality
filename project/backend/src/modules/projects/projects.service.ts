import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProjectRole } from '@prisma/client';
import { AccessService } from '../../common/access.service';
import { publicUserSelect } from '../../common/auth.types';
import { PrismaService } from '../../prisma/prisma.service';
import { AddMemberDto, CreateProjectDto, ProjectListDto, UpdateMemberDto, UpdateProjectDto } from './projects.dto';

const PM = [ProjectRole.PROJECT_MANAGER];

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService, private readonly access: AccessService) {}

  async list(userId: string, query: ProjectListDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 25;
    const where: Prisma.ProjectWhereInput = {
      members: { some: { userId } },
      ...(query.search ? { OR: [{ name: { contains: query.search, mode: 'insensitive' } }, { key: { contains: query.search, mode: 'insensitive' } }] } : {}),
    };
    const [projects, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({ where, skip: (page - 1) * pageSize, take: pageSize,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        include: { members: { where: { userId }, select: { role: true } }, _count: { select: { members: true, requirements: true } } },
      }),
      this.prisma.project.count({ where }),
    ]);
    return { items: projects.map(({ members, ...project }) => ({ ...project, role: members[0].role })), total, page, pageSize };
  }

  async get(projectId: string, userId: string) {
    const member = await this.access.requireMember(projectId, userId);
    const project = await this.prisma.project.findUnique({
      where: { id: projectId }, include: { _count: { select: { members: true, requirements: true } } },
    });
    return { ...project, role: member.role };
  }

  private checkDates(start?: string | Date | null, target?: string | Date | null) {
    if (start && target && new Date(start).getTime() > new Date(target).getTime()) {
      throw new BadRequestException('Ngày kết thúc không được trước ngày bắt đầu.');
    }
  }

  async create(userId: string, input: CreateProjectDto) {
    this.checkDates(input.startDate, input.targetDate);
    const project = await this.prisma.project.create({ data: {
      key: input.key, name: input.name, description: input.description,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      targetDate: input.targetDate ? new Date(input.targetDate) : undefined,
      ownerId: userId, members: { create: { userId, role: ProjectRole.PROJECT_MANAGER } },
    } });
    return { ...project, role: ProjectRole.PROJECT_MANAGER };
  }

  async update(projectId: string, userId: string, input: UpdateProjectDto) {
    const member = await this.access.requireMember(projectId, userId, PM);
    this.checkDates(input.startDate === undefined ? member.project.startDate : input.startDate,
      input.targetDate === undefined ? member.project.targetDate : input.targetDate);
    const updated = await this.prisma.project.update({ where: { id: projectId }, data: {
      ...input,
      startDate: input.startDate === null ? null : input.startDate ? new Date(input.startDate) : undefined,
      targetDate: input.targetDate === null ? null : input.targetDate ? new Date(input.targetDate) : undefined,
    } });
    return { ...updated, role: member.role };
  }

  async members(projectId: string, userId: string, query: ProjectListDto) {
    await this.access.requireMember(projectId, userId);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 25;
    const where: Prisma.ProjectMemberWhereInput = { projectId,
      ...(query.search ? { user: { OR: [{ fullName: { contains: query.search, mode: 'insensitive' } }, { email: { contains: query.search, mode: 'insensitive' } }] } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.projectMember.findMany({ where, include: { user: { select: publicUserSelect } },
        orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.projectMember.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async addMember(projectId: string, userId: string, input: AddMemberDto) {
    await this.access.requireMember(projectId, userId, PM);
    await this.access.ensureEditable(projectId);
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user?.isActive) throw new NotFoundException('Tài khoản chưa đăng ký hoặc đã ngừng hoạt động.');
    return this.prisma.projectMember.create({ data: { projectId, userId: user.id, role: input.role },
      include: { user: { select: publicUserSelect } } });
  }

  async updateMember(projectId: string, memberId: string, userId: string, input?: UpdateMemberDto) {
    await this.access.requireMember(projectId, userId, PM);
    await this.access.ensureEditable(projectId);
    return this.prisma.$transaction(async (tx) => {
      const member = await tx.projectMember.findFirst({ where: { id: memberId, projectId } });
      if (!member) throw new NotFoundException('Không tìm thấy thành viên trong dự án.');
      if (member.role === ProjectRole.PROJECT_MANAGER && input?.role !== ProjectRole.PROJECT_MANAGER) {
        const managers = await tx.projectMember.count({ where: { projectId, role: ProjectRole.PROJECT_MANAGER } });
        if (managers <= 1) throw new ConflictException('Dự án phải có ít nhất một Project Manager.');
      }
      if (!input) {
        await tx.projectMember.delete({ where: { id: memberId } });
        return { deleted: true };
      }
      return tx.projectMember.update({ where: { id: memberId }, data: { role: input.role }, include: { user: { select: publicUserSelect } } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }
}
