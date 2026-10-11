import { Module } from "@nestjs/common";
import { AccessModule } from "../../common/access.module";
import { TraceabilityController } from "./traceability.controller";
import { TraceabilityService } from "./traceability.service";
@Module({
  imports: [AccessModule],
  controllers: [TraceabilityController],
  providers: [TraceabilityService],
  exports: [TraceabilityService],
})
export class TraceabilityModule {}
