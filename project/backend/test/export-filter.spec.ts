import { BadRequestException, NotFoundException } from "@nestjs/common";
import { ExportsController } from "../src/modules/exports/exports.module";
import { NotificationsService } from "../src/modules/notifications/notifications.module";
import { TestsService } from "../src/modules/tests/tests.service";
import { DefectsService } from "../src/modules/defects/defects.service";

describe("Filtered traceability report", () => {
  it("exports only rows with an open defect when OPEN_DEFECTS is selected", async () => {
    const makeRow = (code: string, statuses: string[]) => ({
      requirement: {
        reqCode: code,
        version: "v1",
        title: code,
        type: "FUNCTIONAL",
        priority: "HIGH",
        status: "APPROVED",
      },
      coverageStatus: "AT_RISK",
      testCases: [],
      defects: statuses.map((status, i) => ({
        defectCode: code + "-BUG-" + i,
        status,
      })),
    });
    const service = {
      data: jest.fn().mockResolvedValue({
        rows: [
          makeRow("REQ-OPEN", ["NEW"]),
          makeRow("REQ-RESOLVED", ["RESOLVED"]),
          makeRow("REQ-CLOSED", ["CLOSED"]),
          makeRow("REQ-REJECTED", ["REJECTED"]),
          makeRow("REQ-NO-BUG", []),
        ],
        metrics: { totalRequirements: 5 },
      }),
    };
    const access = {
      requireMember: jest.fn().mockResolvedValue({ role: "TESTER" }),
    };
    const controller = new ExportsController(
      service as any,
      {} as any,
      access as any,
    );
    const response = { type: jest.fn(), setHeader: jest.fn(), send: jest.fn() };
    response.type.mockReturnValue(response);
    response.setHeader.mockReturnValue(response);
    await controller.export(
      "project",
      { user: { id: "tester" } },
      { format: "csv", resource: "traceability", status: "OPEN_DEFECTS" },
      response as any,
    );
    const body = response.send.mock.calls[0][0];
    expect(body).toContain("REQ-OPEN");
    expect(body).toContain("REQ-RESOLVED");
    expect(body).not.toContain("REQ-CLOSED");
    expect(body).not.toContain("REQ-REJECTED");
    expect(body).not.toContain("REQ-NO-BUG");
    expect(body).toContain('"Exported records","2"');
  });

  it("neutralizes CSV formula injection, keeps UTF-8 BOM & Vietnamese, and reports N/A when denominator is missing", async () => {
    const service = {
      data: jest.fn().mockResolvedValue({
        rows: [
          {
            requirement: {
              reqCode: "REQ-01",
              version: "1.0",
              title: "=SUM(A1)+1 · Đăng nhập tiếng Việt",
              type: "FUNCTIONAL",
              priority: "HIGH",
              status: "APPROVED",
            },
            coverageStatus: "COVERED",
            testCases: [{ testCode: "TC-01", latestStatus: "  =HYPERLINK(1)" }],
            defects: [{ defectCode: "@BUG-1", status: "+cmd" }],
          },
        ],
        metrics: {
          totalRequirements: 1,
          baselineCoverageRate: null,
        },
      }),
    };
    const access = { requireMember: jest.fn().mockResolvedValue({ role: "PM" }) };
    const controller = new ExportsController(
      service as any,
      {} as any,
      access as any,
    );
    const response = { type: jest.fn(), setHeader: jest.fn(), send: jest.fn() };
    response.type.mockReturnValue(response);
    response.setHeader.mockReturnValue(response);

    await controller.export(
      "project",
      { user: { id: "pm" } },
      { format: "csv", resource: "traceability" },
      response as any,
    );

    const body: string = response.send.mock.calls[0][0];
    expect(body.startsWith("\uFEFF")).toBe(true);
    expect(body).toContain("Đăng nhập tiếng Việt");
    expect(body).toContain("\"'=SUM(A1)+1");
    expect(body).toContain("\"'@BUG-1 (+cmd)\"");
    expect(body).toContain('"baselineCoverageRate","N/A"');
    expect(response.type).toHaveBeenCalledWith("text/csv; charset=utf-8");
  });

  it("exports HTML safely with XSS escaping across requirements and defects resources", async () => {
    const service = {
      data: jest.fn().mockResolvedValue({
        rows: [],
        metrics: { totalRequirements: 1, baselineCoverageRate: 100 },
      }),
    };
    const prisma = {
      requirement: {
        findMany: jest.fn().mockResolvedValue([
          {
            reqCode: "REQ-XSS",
            title: "<script>alert(1)</script> Yêu cầu",
            type: "FUNCTIONAL",
            priority: "HIGH",
            status: "APPROVED",
            currentVersion: "1.0",
            approvedVersion: { versionNumber: "1.0" },
            acceptanceCriteria: "<b>OK</b>",
            assignedTo: { fullName: "Quốc Hướng" },
          },
        ]),
      },
      defect: {
        findMany: jest.fn().mockResolvedValue([
          {
            defectCode: "BUG-01",
            title: '<img src=x onerror="alert(2)"> Lỗi',
            source: "EXECUTION",
            severity: "MAJOR",
            priority: "HIGH",
            status: "NEW",
            assignee: { fullName: "Đức Huy" },
            requirementVersions: [],
            createdAt: new Date("2026-12-05T00:00:00.000Z"),
            resolvedAt: null,
          },
        ]),
      },
    };
    const access = { requireMember: jest.fn().mockResolvedValue({ role: "PM" }) };
    const controller = new ExportsController(
      service as any,
      prisma as any,
      access as any,
    );
    const response = { type: jest.fn(), setHeader: jest.fn(), send: jest.fn() };
    response.type.mockReturnValue(response);
    response.setHeader.mockReturnValue(response);

    await controller.export(
      "project",
      { user: { id: "pm" } },
      { format: "html", resource: "requirements" },
      response as any,
    );
    const reqHtml: string = response.send.mock.calls[0][0];
    expect(response.type).toHaveBeenCalledWith("text/html; charset=utf-8");
    expect(response.setHeader).toHaveBeenCalledWith(
      "Content-Disposition",
      'attachment; filename="reqquality-requirements.html"',
    );
    expect(reqHtml).toContain("&lt;script&gt;alert(1)&lt;/script&gt; Yêu cầu");
    expect(reqHtml).not.toContain("<script>");

    await controller.export(
      "project",
      { user: { id: "pm" } },
      { format: "html", resource: "defects" },
      response as any,
    );
    const defectHtml: string = response.send.mock.calls[1][0];
    expect(defectHtml).toContain("&lt;img src=x onerror=&quot;alert(2)&quot;&gt;");
    expect(defectHtml).toContain("Đức Huy");
  });
});

describe("NotificationsService isolation & unread filtering", () => {
  it("filters unreadOnly, returns unreadCount, and isolates reads by member even on archived projects", async () => {
    const now = new Date("2026-12-05T05:00:00.000Z");
    const prisma: any = {
      notification: {
        findMany: jest.fn().mockResolvedValue([{ id: "n1", title: "Baseline", readAt: null }]),
        count: jest.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(1),
        findFirst: jest.fn().mockResolvedValueOnce({ id: "n1", readAt: null }).mockResolvedValueOnce(null),
        update: jest.fn().mockResolvedValue({ id: "n1", readAt: now }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $transaction: jest.fn((ops: Promise<any>[]) => Promise.all(ops)),
    };
    const access = { requireMember: jest.fn().mockResolvedValue({ role: "TESTER" }) };
    const service = new NotificationsService(prisma, access as any);

    const listed = await service.list("p1", "u1", { unreadOnly: "true", page: 1, pageSize: 10 });
    expect(access.requireMember).toHaveBeenCalledWith("p1", "u1");
    expect(prisma.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { projectId: "p1", userId: "u1", readAt: null },
      }),
    );
    expect(listed.unreadCount).toBe(1);
    expect(listed.items).toHaveLength(1);

    const single = await service.read("p1", "u1", "n1");
    expect((single as { readAt?: Date | null }).readAt).toEqual(now);

    await expect(service.read("p1", "u2", "n1")).rejects.toThrow(NotFoundException);

    const all = await service.read("p1", "u1");
    expect(prisma.notification.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { projectId: "p1", userId: "u1", readAt: null },
      }),
    );
    expect(all).toEqual({ updated: 1 });
  });
});

describe("TestsService and DefectsService search/filter queries", () => {
  it("searches plans by planCode or title and cases by testCode or title", async () => {
    const prisma: any = {
      testPlan: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
      },
      testCase: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
      },
      testExecution: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
      },
      $transaction: jest.fn((ops: Promise<any>[]) => Promise.all(ops)),
    };
    const access = { requireMember: jest.fn().mockResolvedValue({ role: "TESTER" }) };
    const service = new TestsService(prisma, access as any);

    await service.list("p1", "u1", "plans", { search: "TP-001", status: "ACTIVE" });
    expect(prisma.testPlan.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          projectId: "p1",
          status: "ACTIVE",
          OR: [
            { title: { contains: "TP-001", mode: "insensitive" } },
            { planCode: { contains: "TP-001", mode: "insensitive" } },
          ],
        },
      }),
    );

    await service.list("p1", "u1", "cases", { search: "TC-009" });
    expect(prisma.testCase.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          projectId: "p1",
          OR: [
            { title: { contains: "TC-009", mode: "insensitive" } },
            { testCode: { contains: "TC-009", mode: "insensitive" } },
          ],
        },
      }),
    );

    await service.list("p1", "u1", "executions", { status: "FAILED" });
    expect(prisma.testExecution.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { projectId: "p1", status: "FAILED" },
      }),
    );

    await expect(
      service.list("p1", "u1", "executions", { status: "INVALID" }),
    ).rejects.toThrow(BadRequestException);
  });

  it("filters defects list and defects export by severity, priority, and source", async () => {
    const prisma: any = {
      defect: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
      },
      $transaction: jest.fn((ops: Promise<any>[]) => Promise.all(ops)),
    };
    const access = { requireMember: jest.fn().mockResolvedValue({ role: "PM" }) };
    const defectsService = new DefectsService(prisma, access as any);

    await defectsService.list("p1", "u1", {
      severity: "CRITICAL",
      priority: "HIGH",
      source: "MANUAL",
    });
    expect(prisma.defect.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          projectId: "p1",
          severity: "CRITICAL",
          priority: "HIGH",
          source: "MANUAL",
        },
      }),
    );

    const traceService = {
      data: jest.fn().mockResolvedValue({ rows: [], metrics: {} }),
    };
    const exportsController = new ExportsController(
      traceService as any,
      prisma,
      access as any,
    );
    const response = { type: jest.fn(), setHeader: jest.fn(), send: jest.fn() };
    response.type.mockReturnValue(response);
    response.setHeader.mockReturnValue(response);

    await exportsController.export(
      "p1",
      { user: { id: "u1" } },
      {
        format: "csv",
        resource: "defects",
        severity: "CRITICAL",
        priority: "HIGH",
        source: "MANUAL",
      },
      response as any,
    );
    expect(prisma.defect.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: {
          projectId: "p1",
          severity: "CRITICAL",
          priority: "HIGH",
          source: "MANUAL",
        },
      }),
    );
  });
});
