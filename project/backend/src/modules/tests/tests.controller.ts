import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Req,
  ParseUUIDPipe,
} from "@nestjs/common";
import { TestsService } from "./tests.service";
import {
  ListDto,
  CreatePlanDto,
  UpdatePlanDto,
  CreateCaseDto,
  UpdateCaseDto,
  CreateLinkDto,
  ReviewLinkDto,
  CreateExecutionDto,
  RevisionDto,
} from "../domain/domain.dto";
@Controller("projects/:projectId")
export class TestsController {
  constructor(private service: TestsService) {}
  @Get("test-plans") plans(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Query() q: ListDto,
  ) {
    return this.service.list(p, r.user.id, "plans", q);
  }
  @Post("test-plans") createPlan(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Body() d: CreatePlanDto,
  ) {
    return this.service.createPlan(p, r.user.id, d);
  }
  @Get("test-plans/:id") plan(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
  ) {
    return this.service.get(p, r.user.id, id, "plans");
  }
  @Patch("test-plans/:id") updatePlan(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: UpdatePlanDto,
  ) {
    return this.service.updatePlan(p, r.user.id, id, d);
  }
  @Post("test-plans/:id/archive") archivePlan(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: RevisionDto,
  ) {
    return this.service.archive(p, r.user.id, id, d.expectedRevision, "plans");
  }
  @Get("test-cases") cases(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Query() q: ListDto,
  ) {
    return this.service.list(p, r.user.id, "cases", q);
  }
  @Post("test-cases") createCase(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Body() d: CreateCaseDto,
  ) {
    return this.service.createCase(p, r.user.id, d);
  }
  @Get("test-cases/:id") testCase(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
  ) {
    return this.service.get(p, r.user.id, id, "cases");
  }
  @Patch("test-cases/:id") updateCase(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: UpdateCaseDto,
  ) {
    return this.service.updateCase(p, r.user.id, id, d);
  }
  @Post("test-cases/:id/archive") archiveCase(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: RevisionDto,
  ) {
    return this.service.archive(p, r.user.id, id, d.expectedRevision, "cases");
  }
  @Post("links") link(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Body() d: CreateLinkDto,
  ) {
    return this.service.createLink(p, r.user.id, d);
  }
  @Post("links/:id/review") review(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
    @Body() d: ReviewLinkDto,
  ) {
    return this.service.reviewLink(p, r.user.id, id, d.requirementVersionId);
  }
  @Delete("links/:id") unlink(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
  ) {
    return this.service.unlink(p, r.user.id, id);
  }
  @Get("executions") executions(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Query() q: ListDto,
  ) {
    return this.service.list(p, r.user.id, "executions", q);
  }
  @Get("executions/:id") execution(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Req() r: any,
  ) {
    return this.service.getExecution(p, r.user.id, id);
  }
  @Post("executions") execute(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
    @Body() d: CreateExecutionDto,
  ) {
    return this.service.execute(p, r.user.id, d);
  }
}
