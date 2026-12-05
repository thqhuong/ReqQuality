import {
  Module,
  Controller,
  Get,
  Post,
  Param,
  Req,
  Query,
  ParseUUIDPipe,
  Injectable,
} from "@nestjs/common";
import { IsIn, ValidateIf } from "class-validator";
import { PrismaService } from "../../prisma/prisma.service";
import { AccessModule } from "../../common/access.module";
import { AccessService } from "../../common/access.service";
import { ListDto } from "../domain/domain.dto";
import { pageArgs, requireRecord } from "../domain/domain.util";
export class NotificationListDto extends ListDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsIn(["true", "false"])
  unreadOnly?: string;
}
@Injectable()
export class NotificationsService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}
  async list(projectId: string, userId: string, q: NotificationListDto) {
    await this.access.requireMember(projectId, userId);
    const { page, pageSize, skip, take } = pageArgs(q);
    const baseWhere = { projectId, userId };
    const where =
      q.unreadOnly === "true" ? { ...baseWhere, readAt: null } : baseWhere;
    const [items, total, unreadCount] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { ...baseWhere, readAt: null } }),
    ]);
    return { items, total, unreadCount, page, pageSize };
  }
  async read(projectId: string, userId: string, id?: string) {
    await this.access.requireMember(projectId, userId);
    if (id) {
      const found = requireRecord(
        await this.prisma.notification.findFirst({
          where: { id, projectId, userId },
        }),
        "Thông báo",
      );
      return this.prisma.notification.update({
        where: { id: found.id },
        data: { readAt: found.readAt || new Date() },
      });
    }
    const result = await this.prisma.notification.updateMany({
      where: { projectId, userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { updated: result.count };
  }
}
@Controller("projects/:projectId/notifications")
export class NotificationsController {
  constructor(private service: NotificationsService) {}
  @Get() list(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Query() q: NotificationListDto,
  ) {
    return this.service.list(p, r.user.id, q);
  }
  @Post("read-all") all(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
  ) {
    return this.service.read(p, r.user.id);
  }
  @Post(":id/read") read(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
  ) {
    return this.service.read(p, r.user.id, id);
  }
}
@Module({
  imports: [AccessModule],
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
