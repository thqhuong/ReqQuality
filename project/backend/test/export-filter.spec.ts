import { ExportsController } from "../src/modules/exports/exports.module";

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
});
