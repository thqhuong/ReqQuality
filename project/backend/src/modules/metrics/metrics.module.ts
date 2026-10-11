import {
  Module,
  Controller,
  Get,
  Param,
  Req,
  ParseUUIDPipe,
} from "@nestjs/common";
import { TraceabilityModule } from "../traceability/traceability.module";
import { TraceabilityService } from "../traceability/traceability.service";
@Controller("projects/:projectId/metrics")
export class MetricsController {
  constructor(private traceability: TraceabilityService) {}
  @Get() async get(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() r: any,
  ) {
    return (await this.traceability.data(p, r.user.id)).metrics;
  }
}
@Module({ imports: [TraceabilityModule], controllers: [MetricsController] })
export class MetricsModule {}
