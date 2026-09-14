import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { TraceabilityModule } from './modules/traceability/traceability.module';

@Module({
  imports: [
    PrismaModule,
    TraceabilityModule,
  ],
})
export class AppModule {}
