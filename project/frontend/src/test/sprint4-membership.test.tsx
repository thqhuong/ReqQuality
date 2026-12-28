import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProjectContext } from "../lib/session";
import { Plan, Project, TestCase } from "../lib/domain";
import { setToken } from "../lib/api";
import { CaseDetail, PlanDetail } from "../workspace/testing";

const project: Project = {
  id: "p1", key: "SHOP", name: "Shop", role: "TESTER", status: "ACTIVE",
};
const activePlan: Plan = {
  id: "active-plan", revision: 4, planCode: "SHOP-TP-001",
  title: "Active regression plan", status: "ACTIVE",
  description: "Checkout regression", objectives: "Preserve stock",
  scope: "Cart", entryCriteria: "Approved requirements",
  exitCriteria: "Critical cases pass", environment: "Staging",
  startDate: "2026-10-26T00:00:00Z", endDate: "2026-11-08T00:00:00Z",
};
const archivedPlan: Plan = {
  ...activePlan, id: "archived-plan", planCode: "SHOP-TP-OLD",
  title: "Archived regression plan", status: "ARCHIVED", revision: 8,
};
const activeCase: TestCase = {
  id: "active-case", revision: 3, testCode: "SHOP-TC-001",
  title: "Reject excessive quantity", status: "DRAFT", priority: "HIGH",
  preconditions: "Stock is five", testData: "Quantity six",
  testSteps: [{ action: "Add six products", expectedResult: "Stock error" }],
  expectedResult: "Cart remains unchanged", requirementLinks: [], executions: [],
};
const retiredCase: TestCase = {
  ...activeCase, id: "retired-case", testCode: "SHOP-TC-OLD",
  title: "Retired stock scenario", status: "DEPRECATED", revision: 6,
};
const scenarios = [
  {
    name: "case with an archived plan", kind: "case", resource: "test-cases",
    id: activeCase.id, title: activeCase.title, revision: activeCase.revision,
    titleLabel: "Tên ca kiểm thử *", membershipLabel: /^Thuộc kế hoạch/,
    payloadKey: "testPlanIds", activeId: activePlan.id,
    activeCode: activePlan.planCode, archivedCode: archivedPlan.planCode,
  },
  {
    name: "plan with a deprecated case", kind: "plan", resource: "test-plans",
    id: activePlan.id, title: activePlan.title, revision: activePlan.revision,
    titleLabel: "Tên kế hoạch *", membershipLabel: /^Ca kiểm thử trong kế hoạch/,
    payloadKey: "testCaseIds", activeId: activeCase.id,
    activeCode: activeCase.testCode, archivedCode: retiredCase.testCode,
  },
] as const;
type Scenario = (typeof scenarios)[number];
type Write = { path: string; body: Record<string, unknown> };
const writes: Write[] = [];
const clients: QueryClient[] = [];
const response = (body: unknown, status = 200): Response => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: () => "application/json" },
  json: async () => body,
  text: async () => JSON.stringify(body),
}) as unknown as Response;
const page = <T,>(records: T[]) => ({
  items: records, total: records.length, page: 1, pageSize: 100,
});

async function openEditor(spec: Scenario, failFirstWrite = false) {
  const cases: TestCase[] = [{
    ...activeCase,
    planMemberships: [
      { testPlanId: activePlan.id, testPlan: activePlan },
      { testPlanId: archivedPlan.id, testPlan: archivedPlan },
    ],
  }, retiredCase];
  const plans: Plan[] = [{
    ...activePlan,
    testCases: [
      { testCaseId: activeCase.id, testCase: activeCase },
      { testCaseId: retiredCase.id, testCase: retiredCase },
    ],
  }, archivedPlan];
  global.fetch = jest.fn(async (input: string | URL | globalThis.Request, init?: RequestInit) => {
    const path = new URL(String(input)).pathname.replace("/api/v1", "");
    if (init?.method === "PATCH") {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      writes.push({ path, body });
      if (failFirstWrite && writes.length === 1)
        return response({ message: "Membership revision conflict" }, 409);
      // Return the complete record; historical memberships remain server-owned.
      const original = spec.kind === "case" ? cases[0] : plans[0];
      return response({ ...original, title: body.title, revision: spec.revision + 1 });
    }
    if (path === "/projects/p1/test-cases") return response(page(cases));
    if (path === "/projects/p1/test-plans") return response(page(plans));
    if (path === "/projects/p1/requirements" || path === "/projects/p1/executions")
      return response(page([]));
    if (path === `/projects/p1/test-cases/${activeCase.id}`) return response(cases[0]);
    if (path === `/projects/p1/test-plans/${activePlan.id}`) return response(plans[0]);
    return response({ message: "Not found" }, 404);
  }) as jest.Mock;
  const client = new QueryClient({ defaultOptions: {
    queries: { retry: false, gcTime: 0 }, mutations: { retry: false },
  } });
  clients.push(client);
  render(
    <QueryClientProvider client={client}>
      <ProjectContext.Provider value={project}>
        <MemoryRouter initialEntries={[`/projects/p1/${spec.resource}/${spec.id}`]}>
          <Routes>
            <Route path={`/projects/:projectId/${spec.resource}/:id`}
              element={spec.kind === "case" ? <CaseDetail /> : <PlanDetail />} />
          </Routes>
        </MemoryRouter>
      </ProjectContext.Provider>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { name: spec.title });
  await userEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }));
  const dialog = screen.getByRole("dialog");
  await within(dialog).findByRole("checkbox", { name: new RegExp(spec.activeCode) });
  return dialog;
}

beforeEach(() => {
  writes.length = 0;
  jest.clearAllMocks();
  setToken(null);
  window.confirm = jest.fn(() => true);
});
afterEach(() => clients.splice(0).forEach((client) => client.clear()));

describe("Archived test memberships", () => {
  test.each(scenarios)("editing $name shows history and submits only active IDs", async (spec) => {
    const dialog = await openEditor(spec);
    const selector = within(dialog).getByRole("group", { name: spec.membershipLabel });
    expect(dialog).toHaveTextContent(spec.archivedCode);
    expect(dialog).toHaveTextContent(/lịch sử|chỉ đọc|giữ nguyên|giữ lại/i);
    expect(within(selector).getAllByRole("checkbox")).toHaveLength(1);
    expect(within(selector).queryByRole("checkbox", {
      name: new RegExp(spec.archivedCode),
    })).not.toBeInTheDocument();
    expect(within(selector).getByRole("checkbox", { name: new RegExp(spec.activeCode) })).toBeChecked();
    await userEvent.clear(within(dialog).getByLabelText(spec.titleLabel));
    await userEvent.type(within(dialog).getByLabelText(spec.titleLabel), "Updated active artifact");
    await userEvent.click(within(dialog).getByRole("button", { name: "Lưu thay đổi" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(writes).toHaveLength(1);
    expect(writes[0].path).toBe(`/projects/p1/${spec.resource}/${spec.id}`);
    expect(writes[0].body).toMatchObject({
      title: "Updated active artifact", expectedRevision: spec.revision,
    });
    expect(writes[0].body[spec.payloadKey]).toEqual([spec.activeId]);
  });

  test.each(scenarios)("clearing active membership in $name survives an API error", async (spec) => {
    const dialog = await openEditor(spec, true);
    const selector = within(dialog).getByRole("group", { name: spec.membershipLabel });
    const checkbox = within(selector).getByRole("checkbox", { name: new RegExp(spec.activeCode) });
    await userEvent.click(checkbox);
    await userEvent.clear(within(dialog).getByLabelText(spec.titleLabel));
    await userEvent.type(within(dialog).getByLabelText(spec.titleLabel), "Keep historical association");
    await userEvent.click(within(dialog).getByRole("button", { name: "Lưu thay đổi" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Membership revision conflict");
    expect(checkbox).not.toBeChecked();
    expect(dialog).toHaveTextContent(spec.archivedCode);
    expect(within(dialog).getByLabelText(spec.titleLabel)).toHaveValue("Keep historical association");
    await userEvent.click(within(dialog).getByRole("button", { name: "Lưu thay đổi" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(writes).toHaveLength(2);
    for (const write of writes) {
      expect(write.path).toBe(`/projects/p1/${spec.resource}/${spec.id}`);
      expect(write.body[spec.payloadKey]).toEqual([]);
      expect(write.body).toMatchObject({
        title: "Keep historical association", expectedRevision: spec.revision,
      });
    }
  });
});
