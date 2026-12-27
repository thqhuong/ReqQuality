import {
  Module,
  Controller,
  Get,
  Param,
  Req,
  Res,
  Query,
  ParseUUIDPipe,
  BadRequestException,
} from "@nestjs/common";
import { IsIn, IsOptional } from "class-validator";
import { Response } from "express";
import { DefectStatus, RequirementStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { AccessModule } from "../../common/access.module";
import { AccessService } from "../../common/access.service";
import { TraceabilityModule } from "../traceability/traceability.module";
import { TraceabilityService } from "../traceability/traceability.service";
import { ListDto } from "../domain/domain.dto";
import { csvCell, escapeHtml } from "../domain/domain.util";
export class ExportQueryDto extends ListDto {
  @IsOptional() @IsIn(["csv", "html"]) format?: "csv" | "html";
  @IsOptional() @IsIn(["requirements", "defects", "traceability"]) resource?:
    "requirements" | "defects" | "traceability";
}
@Controller("projects/:projectId/export")
export class ExportsController {
  constructor(
    private service: TraceabilityService,
    private prisma: PrismaService,
    private access: AccessService,
  ) {}
  @Get() async export(
    @Param("projectId", ParseUUIDPipe) p: string,
    @Req() req: any,
    @Query() q: ExportQueryDto,
    @Res() res: Response,
  ) {
    await this.access.requireMember(p, req.user.id);
    const format = q.format || "csv",
      resource = q.resource || "traceability";
    let headers: string[], rows: unknown[][];
    const data = await this.service.data(p, req.user.id);
    if (resource === "requirements") {
      if (
        q.status &&
        !Object.values(RequirementStatus).includes(
          q.status as RequirementStatus,
        )
      )
        throw new BadRequestException("Trạng thái yêu cầu không hợp lệ.");
      const records = await this.prisma.requirement.findMany({
        where: {
          projectId: p,
          ...(q.status ? { status: q.status as RequirementStatus } : {}),
          ...(q.type ? { type: q.type } : {}),
          ...(q.priority ? { priority: q.priority } : {}),
          ...(q.assigneeId ? { assignedToId: q.assigneeId } : {}),
          ...(q.search
            ? {
                OR: [
                  { title: { contains: q.search, mode: "insensitive" } },
                  { reqCode: { contains: q.search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        include: {
          approvedVersion: true,
          assignedTo: { select: { fullName: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      headers = [
        "Mã yêu cầu",
        "Tiêu đề bản làm việc",
        "Loại",
        "Ưu tiên",
        "Trạng thái",
        "Phiên bản làm việc",
        "Baseline",
        "Tiêu chí chấp nhận",
        "Người phụ trách",
      ];
      rows = records.map((r) => [
        r.reqCode,
        r.title,
        r.type,
        r.priority,
        r.status,
        r.currentVersion,
        r.approvedVersion?.versionNumber || "",
        r.acceptanceCriteria,
        r.assignedTo?.fullName || "",
      ]);
    } else if (resource === "defects") {
      if (
        q.status &&
        !Object.values(DefectStatus).includes(q.status as DefectStatus)
      )
        throw new BadRequestException("Trạng thái lỗi không hợp lệ.");
      const records = await this.prisma.defect.findMany({
        where: {
          projectId: p,
          ...(q.status ? { status: q.status as DefectStatus } : {}),
          ...(q.priority ? { priority: q.priority } : {}),
          ...(q.severity ? { severity: q.severity } : {}),
          ...(q.source ? { source: q.source } : {}),
          ...(q.assigneeId ? { assigneeId: q.assigneeId } : {}),
          ...(q.search
            ? {
                OR: [
                  { title: { contains: q.search, mode: "insensitive" } },
                  { defectCode: { contains: q.search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        include: {
          assignee: { select: { fullName: true } },
          requirementVersions: {
            include: {
              requirementVersion: {
                include: { requirement: { select: { reqCode: true } } },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      headers = [
        "Mã lỗi",
        "Tiêu đề",
        "Nguồn",
        "Mức độ",
        "Ưu tiên",
        "Trạng thái",
        "Người xử lý",
        "Yêu cầu nguồn",
        "Ngày tạo",
        "Ngày sửa xong",
      ];
      rows = records.map((d) => [
        d.defectCode,
        d.title,
        d.source,
        d.severity,
        d.priority,
        d.status,
        d.assignee?.fullName || "",
        d.requirementVersions
          .map(
            (v) =>
              v.requirementVersion.requirement.reqCode +
              " " +
              v.requirementVersion.versionNumber,
          )
          .join("; "),
        d.createdAt.toISOString(),
        d.resolvedAt?.toISOString() || "",
      ]);
    } else {
      const filtered = data.rows.filter(
        (row) =>
          (!q.type || row.requirement.type === q.type) &&
          (!q.priority || row.requirement.priority === q.priority) &&
          (!q.status ||
            (q.status === "OPEN_DEFECTS" &&
              row.defects.some(
                (defect) =>
                  defect.status !== "CLOSED" && defect.status !== "REJECTED",
              )) ||
            row.coverageStatus === q.status ||
            row.requirement.status === q.status) &&
          (!q.search ||
            (row.requirement.reqCode + " " + row.requirement.title)
              .toLocaleLowerCase()
              .includes(q.search.toLocaleLowerCase())),
      );
      headers = [
        "Mã yêu cầu",
        "Baseline",
        "Tiêu đề",
        "Trạng thái truy vết",
        "Ca kiểm thử",
        "Lỗi",
      ];
      rows = filtered.map((row) => [
        row.requirement.reqCode,
        row.requirement.version,
        row.requirement.title,
        row.coverageStatus,
        row.testCases
          .map((tc) => tc.testCode + " (" + tc.latestStatus + ")")
          .join("; "),
        row.defects.map((d) => d.defectCode + " (" + d.status + ")").join("; "),
      ]);
    }
    const metrics = Object.entries(data.metrics)
      .filter(([, v]) => typeof v !== "object" || v === null)
      .map(([k, v]) => [k, v === null ? "N/A" : v]);
    const filters =
      Object.entries(q)
        .filter(
          ([key, value]) =>
            !["format", "resource", "page", "pageSize"].includes(key) &&
            value !== undefined,
        )
        .map(([key, value]) => key + "=" + value)
        .join("; ") || "Không lọc";
    if (format === "csv") {
      const body =
        "\uFEFF" +
        [
          headers,
          ...rows,
          [],
          ["Exported records", rows.length],
          ["Filters", filters],
          [],
          ["Project-wide metric", "Value"],
          ...metrics,
        ]
          .map((row) => row.map(csvCell).join(","))
          .join("\r\n");
      res
        .type("text/csv; charset=utf-8")
        .setHeader(
          "Content-Disposition",
          'attachment; filename="reqquality-' + resource + '.csv"',
        );
      return res.send(body);
    }
    const metricHtml = metrics
      .map(
        ([k, v]) =>
          "<tr><th>" +
          escapeHtml(k) +
          "</th><td>" +
          escapeHtml(v) +
          "</td></tr>",
      )
      .join("");
    const body =
      '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>ReqQuality — Báo cáo</title><style>body{font:14px system-ui;margin:36px;color:#172033}table{border-collapse:collapse;width:100%;margin:24px 0}th,td{border:1px solid #ccd3db;padding:10px;text-align:left;vertical-align:top}th{background:#edf2f7}h1{font-size:24px}@media print{body{margin:0}tr{break-inside:avoid}@page{size:A4 landscape;margin:15mm}}</style></head><body><h1>ReqQuality · Báo cáo ' +
      escapeHtml(resource) +
      "</h1><p>Ngày xuất: " +
      escapeHtml(new Date().toISOString()) +
      "</p><p>Bộ lọc: " +
      escapeHtml(filters) +
      " · " +
      rows.length +
      " bản ghi.</p><table><thead><tr>" +
      headers.map((h) => "<th>" + escapeHtml(h) + "</th>").join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          (row) =>
            "<tr>" +
            row.map((cell) => "<td>" + escapeHtml(cell) + "</td>").join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table><h2>Chỉ số toàn dự án</h2><p>Chỉ số không thay đổi theo bộ lọc của bảng xuất. N/A: chưa có mẫu số. Dùng chức năng Print của trình duyệt để lưu PDF.</p><table>" +
      metricHtml +
      "</table></body></html>";
    res
      .type("text/html; charset=utf-8")
      .setHeader(
        "Content-Disposition",
        'attachment; filename="reqquality-' + resource + '.html"',
      );
    return res.send(body);
  }
}
@Module({
  imports: [TraceabilityModule, AccessModule],
  controllers: [ExportsController],
})
export class ExportsModule {}
