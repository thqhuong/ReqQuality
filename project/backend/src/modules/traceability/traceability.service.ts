import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AccessService } from "../../common/access.service";
import { transaction } from "../domain/domain.util";
import { loadGraph, aggregateGraph } from "./traceability.logic";
@Injectable()
export class TraceabilityService {
  constructor(
    private prisma: PrismaService,
    private access: AccessService,
  ) {}
  async data(projectId: string, userId: string) {
    await this.access.requireMember(projectId, userId);
    return transaction(this.prisma, async (tx) =>
      aggregateGraph(await loadGraph(tx, projectId)),
    );
  }
  async getTraceabilityMatrix(projectId: string, userId: string) {
    const data = await this.data(projectId, userId);
    return { rows: data.rows, summary: data.metrics };
  }
}
