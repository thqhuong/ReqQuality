import { Module } from "@nestjs/common";
import { AccessModule } from "../../common/access.module";
import { TestsController } from "./tests.controller";
import { TestsService } from "./tests.service";
@Module({
  imports: [AccessModule],
  controllers: [TestsController],
  providers: [TestsService],
  exports: [TestsService],
})
export class TestsModule {}
