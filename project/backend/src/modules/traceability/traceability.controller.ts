import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { TraceabilityService } from './traceability.service';

@Controller('traceability')
export class TraceabilityController {
  constructor(private readonly traceabilityService: TraceabilityService) {}

  @Get('project/:projectId')
  async getMatrix(@Param('projectId') projectId: string) {
    return this.traceabilityService.getTraceabilityMatrix(projectId);
  }

  @Get('project/:projectId/orphans')
  async getOrphans(@Param('projectId') projectId: string) {
    return this.traceabilityService.getOrphanRequirements(projectId);
  }

  @Post('impact-analysis')
  async runImpact(@Body() body: { requirementId: string; newVersion: string }) {
    return this.traceabilityService.runImpactAnalysis(body.requirementId, body.newVersion);
  }
}
