import { Controller, Get, Param, Req, ParseUUIDPipe } from "@nestjs/common";
import { TraceabilityService } from "./traceability.service";
@Controller("projects/:projectId/traceability")
export class TraceabilityController {
  constructor(private service: TraceabilityService) {}
  @Get() matrix(@Param("projectId", ParseUUIDPipe) p: string, @Req() r: any) {
    return this.service.getTraceabilityMatrix(p, r.user.id);
  }
}
