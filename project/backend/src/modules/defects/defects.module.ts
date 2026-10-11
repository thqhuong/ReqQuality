import { Module } from "@nestjs/common";
import { AccessModule } from "../../common/access.module";
import { DefectsController } from "./defects.controller";
import { DefectsService } from "./defects.service";
@Module({
  imports: [AccessModule],
  controllers: [DefectsController],
  providers: [DefectsService],
})
export class DefectsModule {}
