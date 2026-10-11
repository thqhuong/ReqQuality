import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Req,
  ParseUUIDPipe,
} from "@nestjs/common";
import { DefectsService } from "./defects.service";
import {
  ListDto,
  CreateDefectDto,
  AssignDto,
  ResolveDto,
  RejectDto,
  RevisionDto,
  VerificationDto,
  RetestDto,
} from "../domain/domain.dto";
@Controller("projects/:projectId/defects")
export class DefectsController {
  constructor(private service: DefectsService) {}
  @Get() list(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Query() q: ListDto,
  ) {
    return this.service.list(p, r.user.id, q);
  }
  @Post() create(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Body() d: CreateDefectDto,
  ) {
    return this.service.create(p, r.user.id, d);
  }
  @Get(":id") get(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
  ) {
    return this.service.get(p, r.user.id, id);
  }
  @Post(":id/assign") assign(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: AssignDto,
  ) {
    return this.service.transition(p, r.user.id, id, "assign", d);
  }
  @Post(":id/start") start(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: RevisionDto,
  ) {
    return this.service.transition(p, r.user.id, id, "start", d);
  }
  @Post(":id/resolve") resolve(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: ResolveDto,
  ) {
    return this.service.transition(p, r.user.id, id, "resolve", d);
  }
  @Post(":id/reject") reject(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: RejectDto,
  ) {
    return this.service.transition(p, r.user.id, id, "reject", d);
  }
  @Post(":id/verification") verification(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: VerificationDto,
  ) {
    return this.service.verification(p, r.user.id, id, d);
  }
  @Post(":id/retest") retest(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: RetestDto,
  ) {
    return this.service.retest(p, r.user.id, id, d);
  }
}
