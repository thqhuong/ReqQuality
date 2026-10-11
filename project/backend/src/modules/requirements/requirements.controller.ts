import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  Req,
  ParseUUIDPipe,
} from "@nestjs/common";
import { RequirementsService } from "./requirements.service";
import {
  CreateRequirementDto,
  UpdateRequirementDto,
  ListDto,
  RevisionDto,
} from "../domain/domain.dto";
@Controller("projects/:projectId/requirements")
export class RequirementsController {
  constructor(private service: RequirementsService) {}
  @Get() list(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() req: any,
    @Query() q: ListDto,
  ) {
    return this.service.list(p, req.user.id, q);
  }
  @Post() create(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() req: any,
    @Body() d: CreateRequirementDto,
  ) {
    return this.service.create(p, req.user.id, d);
  }
  @Get(":id") get(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    return this.service.get(p, req.user.id, id);
  }
  @Patch(":id") update(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: any,
    @Body() d: UpdateRequirementDto,
  ) {
    return this.service.update(p, req.user.id, id, d);
  }
  @Get(":id/versions") versions(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    return this.service.versions(p, req.user.id, id);
  }
  @Post(":id/submit") submit(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: any,
    @Body() d: RevisionDto,
  ) {
    return this.service.action(
      p,
      req.user.id,
      id,
      d.expectedRevision,
      "submit",
    );
  }
  @Post(":id/approve") approve(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: any,
    @Body() d: RevisionDto,
  ) {
    return this.service.action(
      p,
      req.user.id,
      id,
      d.expectedRevision,
      "approve",
    );
  }
  @Post(":id/archive") archive(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: any,
    @Body() d: RevisionDto,
  ) {
    return this.service.action(
      p,
      req.user.id,
      id,
      d.expectedRevision,
      "archive",
    );
  }
}
