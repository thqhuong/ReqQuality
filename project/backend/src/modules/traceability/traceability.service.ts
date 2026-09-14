import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ExecutionStatus, DefectStatus, LinkStatus } from '@prisma/client';

export interface TraceabilityRow {
  requirement: {
    id: string;
    reqCode: string;
    title: string;
    type: string;
    priority: string;
    status: string;
    version: string;
  };
  testCases: Array<{
    id: string;
    testCode: string;
    title: string;
    priority: string;
    latestStatus: ExecutionStatus | 'NOT_RUN';
    needsReview: boolean;
  }>;
  defects: Array<{
    id: string;
    defectCode: string;
    title: string;
    severity: string;
    status: DefectStatus;
  }>;
  coverageStatus: 'VERIFIED' | 'IN_PROGRESS' | 'AT_RISK' | 'ORPHAN';
}

@Injectable()
export class TraceabilityService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generates the Full Bi-directional Traceability Matrix for a Project
   */
  async getTraceabilityMatrix(projectId: string): Promise<TraceabilityRow[]> {
    const requirements = await this.prisma.requirement.findMany({
      where: { projectId },
      include: {
        traceabilityLinks: {
          include: {
            testCase: {
              include: {
                executions: {
                  orderBy: { executedAt: 'desc' },
                  take: 1,
                },
              },
            },
            defect: true,
          },
        },
      },
      orderBy: { reqCode: 'asc' },
    });

    const matrix: TraceabilityRow[] = [];

    for (const req of requirements) {
      const tcMap = new Map<string, any>();
      const defectMap = new Map<string, any>();

      for (const link of req.traceabilityLinks) {
        if (link.testCase) {
          const latestExec = link.testCase.executions[0];
          tcMap.set(link.testCase.id, {
            id: link.testCase.id,
            testCode: link.testCase.testCode,
            title: link.testCase.title,
            priority: link.testCase.priority,
            latestStatus: latestExec ? latestExec.status : 'NOT_RUN',
            needsReview: link.testCase.needsReview,
          });
        }
        if (link.defect) {
          defectMap.set(link.defect.id, {
            id: link.defect.id,
            defectCode: link.defect.defectCode,
            title: link.defect.title,
            severity: link.defect.severity,
            status: link.defect.status,
          });
        }
      }

      const testCases = Array.from(tcMap.values());
      const defects = Array.from(defectMap.values());

      // Calculate Coverage Status
      let coverageStatus: 'VERIFIED' | 'IN_PROGRESS' | 'AT_RISK' | 'ORPHAN';
      if (testCases.length === 0) {
        coverageStatus = 'ORPHAN';
      } else {
        const hasFailedTest = testCases.some((t) => t.latestStatus === ExecutionStatus.FAILED);
        const hasOpenDefect = defects.some((d) => d.status !== DefectStatus.CLOSED && d.status !== DefectStatus.REJECTED);
        const allPassed = testCases.every((t) => t.latestStatus === ExecutionStatus.PASSED);

        if (hasFailedTest || hasOpenDefect) {
          coverageStatus = 'AT_RISK';
        } else if (allPassed) {
          coverageStatus = 'VERIFIED';
        } else {
          coverageStatus = 'IN_PROGRESS';
        }
      }

      matrix.push({
        requirement: {
          id: req.id,
          reqCode: req.reqCode,
          title: req.title,
          type: req.type,
          priority: req.priority,
          status: req.status,
          version: req.currentVersion,
        },
        testCases,
        defects,
        coverageStatus,
      });
    }

    return matrix;
  }

  /**
   * Detects Orphan Requirements (Requirements without any linked Test Cases)
   */
  async getOrphanRequirements(projectId: string) {
    const matrix = await this.getTraceabilityMatrix(projectId);
    return matrix.filter((row) => row.coverageStatus === 'ORPHAN');
  }

  /**
   * Change Impact Analysis: Calculates graph traversal impact when a requirement changes version
   */
  async runImpactAnalysis(requirementId: string, newVersion: string) {
    const links = await this.prisma.traceabilityLink.findMany({
      where: { requirementId },
      include: {
        testCase: true,
        defect: true,
      },
    });

    const testCaseIds = links.map((l) => l.testCaseId);
    const openDefects = links.filter((l) => l.defect && l.defect.status !== DefectStatus.CLOSED).map((l) => l.defect);

    // Update affected test cases with flag needsReview = true
    if (testCaseIds.length > 0) {
      await this.prisma.testCase.updateMany({
        where: { id: { in: testCaseIds } },
        data: { needsReview: true },
      });

      // Update link status
      await this.prisma.traceabilityLink.updateMany({
        where: { requirementId },
        data: { status: LinkStatus.NEEDS_REVIEW },
      });
    }

    return {
      requirementId,
      newVersion,
      impactedTestCasesCount: testCaseIds.length,
      impactedTestCaseIds: testCaseIds,
      impactedOpenDefectsCount: openDefects.length,
      impactedDefects: openDefects,
      message: `Impact analysis completed for version ${newVersion}. ${testCaseIds.length} test cases flagged for review.`,
    };
  }
}
