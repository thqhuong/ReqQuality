import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { TraceabilityModule } from './modules/traceability/traceability.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { AccessModule } from './common/access.module';
import { HealthController } from './health.controller';
import { RequirementsModule } from './modules/requirements/requirements.module';
import { TestsModule } from './modules/tests/tests.module';
import { DefectsModule } from './modules/defects/defects.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ExportsModule } from './modules/exports/exports.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    AccessModule,
    ProjectsModule,
    RequirementsModule,
    TestsModule,
    DefectsModule,
    TraceabilityModule,
    MetricsModule,
    NotificationsModule,
    ExportsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
