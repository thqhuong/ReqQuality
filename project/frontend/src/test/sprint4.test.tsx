import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react/pure";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProjectContext } from "../lib/session";
import { Project } from "../lib/domain";
import { setToken } from "../lib/api";
import { RequirementsPage, RequirementDetail } from "../workspace/requirements";
import { CasesPage, CaseDetail } from "../workspace/testing";

const project: Project = {
  id: "p1", key: "RQ", name: "Quality", role: "TESTER", status: "ACTIVE",
};
const versions = [
  {
    id: "v2", requirementId: "r1", versionNumber: "1.1",
    title: "Draft title", description: "Draft description",
    acceptanceCriteria: "Draft criteria", type: "USER_STORY", priority: "HIGH",
    storyPoints: 8, reviewStatus: "DRAFT", changeReason: "Clarify scope",
    createdAt: "2026-10-22T03:00:00Z",
    modifiedBy: { id: "dev1", fullName: "Developer One" },
  },
  {
    id: "v1", requirementId: "r1", versionNumber: "1.0",
    title: "Baseline title", description: "Baseline description",
    acceptanceCriteria: "Baseline criteria", type: "FUNCTIONAL", priority: "LOW",
    storyPoints: 0, reviewStatus: "APPROVED", changeReason: "Initial baseline",
    createdAt: "2026-10-20T03:00:00Z",
    modifiedBy: { id: "dev1", fullName: "Developer One" },
  },
];
const requirement = {
  ...versions[0], id: "r1", revision: 2, reqCode: "RQ-REQ-001",
  currentVersion: "1.1", currentVersionRecord: versions[0],
  approvedVersionId: "v1", approvedVersion: versions[1], status: "DRAFT",
};
const testcase = {
  id: "c1", revision: 1, testCode: "RQ-TC-001", title: "Login scenario",
  priority: "HIGH", status: "READY", testSteps: [{ action: "Sign in" }],
  expectedResult: "Dashboard", requirementLinks: [], planMemberships: [],
  executions: [{ id: "e1", status: "FAILED" }],
};
const reqFilters = {
  search: "login", type: "USER_STORY", status: "DRAFT",
  priority: "HIGH", assigneeId: "dev1",
};
const caseFilters = {
  search: "login", status: "READY", testPlanId: "pl1",
  priority: "HIGH", needsReview: "false",
};
const queries: { resource: string; query: URLSearchParams }[] = [];
const clients: QueryClient[] = [];
let empty = false;
function Location() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname + location.search}</output>;
}
function mount(path: string, context: Partial<Project> = {}) {
  global.fetch = jest.fn(async (input: unknown) => {
    const url = new URL(String(input));
    const resource = url.pathname.replace("/api/v1/projects/p1/", "");
    queries.push({ resource, query: url.searchParams });
    let body: unknown;
    if (resource === "requirements/r1/versions") body = versions;
    else if (resource === "requirements/r1") body = requirement;
    else if (resource === "test-cases/c1") body = testcase;
    else {
      const records: Record<string, unknown[]> = {
        requirements: [requirement], "test-cases": [testcase], executions: [],
        members: [
          { id: "m1", userId: "dev1", role: "DEVELOPER",
            user: { id: "dev1", fullName: "Developer One", email: "dev@example.test" } },
          { id: "m2", userId: "dev2", role: "DEVELOPER",
            user: { id: "dev2", fullName: "Developer Two", email: "dev2@example.test" } },
        ],
        "test-plans": [
          { id: "pl1", planCode: "RQ-TP-001", title: "Release checks", status: "ACTIVE" },
          { id: "pl2", planCode: "RQ-TP-002", title: "Archived checks", status: "ARCHIVED" },
        ],
      };
      if (!(resource in records)) throw new Error(`Unexpected request: ${resource}`);
      const list = ["requirements", "test-cases"].includes(resource);
      body = {
        items: list && empty ? [] : records[resource],
        total: list ? (empty ? 0 : 75) : records[resource].length,
        page: Number(url.searchParams.get("page") || 1),
        pageSize: Number(url.searchParams.get("pageSize") || 25),
      };
    }
    return {
      ok: true, status: 200, headers: { get: () => "application/json" },
      json: async () => structuredClone(body),
    } as unknown as Response;
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  clients.push(client);
  render(
    <QueryClientProvider client={client}>
      <ProjectContext.Provider value={{ ...project, ...context }}>
        <MemoryRouter initialEntries={[path]}>
          <Location />
          <Routes>
            <Route path="/projects/:projectId/requirements" element={<RequirementsPage />} />
            <Route path="/projects/:projectId/requirements/:id" element={<RequirementDetail />} />
            <Route path="/projects/:projectId/test-cases" element={<CasesPage />} />
            <Route path="/projects/:projectId/test-cases/:id" element={<CaseDetail />} />
          </Routes>
        </MemoryRouter>
      </ProjectContext.Provider>
    </QueryClientProvider>,
  );
}
function path(resource: string, filters: Record<string, string>, page = "2") {
  return `/projects/p1/${resource}?${new URLSearchParams({ ...filters, page })}`;
}
function currentQuery() {
  return new URLSearchParams(screen.getByTestId("location").textContent!.split("?")[1]);
}
async function requested(resource: string, expected: Record<string, string>) {
  await waitFor(() => expect(queries.some((r) =>
    r.resource === resource && Object.entries(expected).every(([key, value]) =>
      value === "" ? !r.query.has(key) : r.query.get(key) === value),
  )).toBe(true));
  if (resource === "requirements") {
    for (const request of queries.filter((r) => r.resource === resource)) {
      expect(request.query.has("assignedToId")).toBe(false);
    }
    expect(currentQuery().has("assignedToId")).toBe(false);
  }
}
function change(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
beforeEach(() => {
  queries.length = 0;
  empty = false;
  setToken(null);
});
afterEach(() => {
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
});

describe("Sprint 4 requirement filters", () => {
  test("restores all filters from URL and sends their combined API query for a read-only tester", async () => {
    mount(path("requirements", reqFilters));
    await screen.findByRole("link", { name: "RQ-REQ-001" });
    await requested("requirements", { ...reqFilters, page: "2" });
    expect(screen.getByLabelText("Lọc ưu tiên yêu cầu")).toHaveValue("HIGH");
    expect(screen.getByLabelText("Lọc người phụ trách")).toHaveValue("dev1");
    expect(screen.getByRole("option", { name: "Developer One" })).toHaveValue("dev1");
    expect(screen.queryByRole("button", { name: "Thêm yêu cầu" })).not.toBeInTheDocument();
  });
  test.each([
    ["Tìm kiếm", "search", "reset"],
    ["Lọc loại yêu cầu", "type", "NON_FUNCTIONAL"],
    ["Lọc trạng thái yêu cầu", "status", "APPROVED"],
    ["Lọc ưu tiên yêu cầu", "priority", "LOW"],
    ["Lọc người phụ trách", "assigneeId", ""],
    ["Lọc người phụ trách", "assigneeId", "dev2"],
  ])("changing %s to %s=%s resets page and preserves other filters", async (label, key, value) => {
    mount(path("requirements", reqFilters));
    await screen.findByRole("link", { name: "RQ-REQ-001" });
    await screen.findByRole("option", { name: "Developer Two" });
    change(label, value);
    await requested("requirements", { ...reqFilters, [key]: value, page: "1" });
    const query = currentQuery();
    expect(query.get("page") || "1").toBe("1");
    for (const [name, val] of Object.entries(reqFilters)) {
      expect(query.get(name) || "").toBe(name === key ? value : val);
    }
    if (value === "") expect(query.has(key)).toBe(false);
  });
  test.each(["RQ-REQ-001", "Draft title"])("preserves filters and page through %s detail and back", async (linkName) => {
    const initial = path("requirements", reqFilters);
    mount(initial);
    fireEvent.click(await screen.findByRole("link", { name: linkName }));
    await screen.findByRole("heading", { name: "Draft title" });
    const back = screen.getByRole("link", { name: "Yêu cầu & backlog" });
    expect(back).toHaveAttribute("href", initial);
    fireEvent.click(back);
    await screen.findByRole("link", { name: "RQ-REQ-001" });
    expect(currentQuery().get("priority")).toBe("HIGH");
    expect(currentQuery().get("assigneeId")).toBe("dev1");
    expect(currentQuery().get("page")).toBe("2");
    fireEvent.click(screen.getByLabelText("Trang sau"));
    await requested("requirements", { ...reqFilters, page: "3" });
  });
  test("clears filters from an empty result and requests the first unfiltered page", async () => {
    empty = true;
    mount(path("requirements", reqFilters));
    await screen.findByText("Không tìm thấy yêu cầu");
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    await waitFor(() => expect(currentQuery().toString()).toBe(""));
    await requested("requirements", { page: "1" });
    const latest = queries.filter((q) => q.resource === "requirements").pop()!;
    for (const key of Object.keys(reqFilters)) expect(latest.query.has(key)).toBe(false);
  });
});

describe("Sprint 4 testcase filters", () => {
  test.each([
    { role: "DEVELOPER" as const },
    { role: "TESTER" as const, status: "ARCHIVED" },
  ])("read-only context %j can filter without exposing write actions", async (context) => {
    mount(path("test-cases", caseFilters), context);
    await screen.findByRole("link", { name: "RQ-TC-001" });
    await requested("test-cases", { ...caseFilters, page: "2" });
    expect(screen.getByLabelText("Lọc kế hoạch kiểm thử")).toHaveValue("pl1");
    expect(screen.getByRole("option", { name: /Release checks/ })).toHaveValue("pl1");
    expect(screen.getByLabelText("Lọc ưu tiên ca kiểm thử")).toHaveValue("HIGH");
    expect(screen.getByLabelText("Lọc trạng thái rà soát")).toHaveValue("false");
    expect(screen.queryByRole("button", { name: "Thêm ca kiểm thử" })).not.toBeInTheDocument();
  });
  test.each([
    ["Tìm kiếm", "search", "reset"],
    ["Trạng thái ca kiểm thử", "status", "DRAFT"],
    ["Lọc kế hoạch kiểm thử", "testPlanId", ""],
    ["Lọc kế hoạch kiểm thử", "testPlanId", "pl2"],
    ["Lọc ưu tiên ca kiểm thử", "priority", "LOW"],
  ])("changing %s to %s=%s resets page while retaining other filters", async (label, key, value) => {
    mount(path("test-cases", caseFilters));
    await screen.findByRole("link", { name: "RQ-TC-001" });
    await screen.findByRole("option", { name: /Archived checks/ });
    change(label, value);
    await requested("test-cases", { ...caseFilters, [key]: value, page: "1" });
    const query = currentQuery();
    expect(query.get("page") || "1").toBe("1");
    for (const [name, val] of Object.entries(caseFilters)) {
      expect(query.get(name) || "").toBe(name === key ? value : val);
    }
    if (value === "") expect(query.has(key)).toBe(false);
    expect(screen.getByLabelText("Lọc trạng thái rà soát")).toHaveValue("false");
  });
  test("switches review filter between true, false and all without confusing execution status", async () => {
    mount(path("test-cases", caseFilters));
    await screen.findByRole("link", { name: "RQ-TC-001" });
    const select = screen.getByLabelText("Lọc trạng thái rà soát");
    expect(select).toHaveValue("false");
    const choose = (name: RegExp) => fireEvent.change(select, {
      target: { value: (within(select).getByRole("option", { name }) as HTMLOptionElement).value },
    });
    choose(/^Cần rà soát$/);
    await requested("test-cases", { ...caseFilters, needsReview: "true", page: "1" });
    expect(currentQuery().get("needsReview")).toBe("true");
    expect(currentQuery().get("page") || "1").toBe("1");
    expect(select).toHaveValue("true");
    choose(/^Không cần rà soát$/);
    await requested("test-cases", { ...caseFilters, page: "1" });
    expect(currentQuery().get("needsReview")).toBe("false");
    expect(select).toHaveValue("false");
    expect(screen.getByText("Không đạt")).toBeInTheDocument();
    choose(/^Mọi trạng thái rà soát$/);
    await requested("test-cases", { ...caseFilters, needsReview: "", page: "1" });
    expect(currentQuery().has("needsReview")).toBe(false);
    expect(select).toHaveValue("");
  });
  test.each(["RQ-TC-001", "Login scenario"])("preserves filters and page through %s detail and back", async (linkName) => {
    const initial = path("test-cases", caseFilters);
    mount(initial);
    fireEvent.click(await screen.findByRole("link", { name: linkName }));
    await screen.findByRole("heading", { name: "Login scenario" });
    const back = screen.getByRole("link", { name: "Ca kiểm thử" });
    expect(back).toHaveAttribute("href", initial);
    fireEvent.click(back);
    await screen.findByRole("link", { name: "RQ-TC-001" });
    expect(currentQuery().get("needsReview")).toBe("false");
    expect(currentQuery().get("page")).toBe("2");
    expect(screen.getByLabelText("Lọc trạng thái rà soát")).toHaveValue("false");
    fireEvent.click(screen.getByLabelText("Trang sau"));
    await requested("test-cases", { ...caseFilters, page: "3" });
  });
  test("clears an empty filtered result", async () => {
    empty = true;
    mount(path("test-cases", caseFilters));
    await screen.findByText("Không tìm thấy ca kiểm thử");
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    await waitFor(() => expect(currentQuery().toString()).toBe(""));
    await requested("test-cases", { page: "1" });
    const latest = queries.filter((q) => q.resource === "test-cases").pop()!;
    for (const key of Object.keys(caseFilters)) expect(latest.query.has(key)).toBe(false);
    expect(screen.getByLabelText("Lọc trạng thái rà soát")).toHaveValue("");
  });
});

function expectSnapshot(container: HTMLElement, title: string, description: string, criteria: string, type: string, priority: string, points: string) {
  const view = within(container);
  for (const text of [title, description, criteria, type, priority, points]) {
    expect(view.getByText(text, { exact: true })).toBeInTheDocument();
  }
}
describe("Sprint 4 immutable requirement snapshots", () => {
  test("history displays each version's complete content including zero points", async () => {
    mount("/projects/p1/requirements/r1");
    await screen.findByRole("button", { name: "So sánh" });
    const summaries = screen.getAllByText("Xem nội dung snapshot");
    const latest = summaries[0].closest("details")!;
    const baseline = summaries[1].closest("details")!;
    fireEvent.click(summaries[0]);
    fireEvent.click(summaries[1]);
    expectSnapshot(latest, "Draft title", "Draft description", "Draft criteria", "User Story", "Cao", "8");
    expectSnapshot(baseline, "Baseline title", "Baseline description", "Baseline criteria", "Chức năng", "Thấp", "0");
    expect(within(baseline).queryByText("User Story")).not.toBeInTheDocument();
    expect(screen.getByText("Bản làm việc 1.1 · Baseline 1.0")).toBeInTheDocument();
  });
  test("comparison renders all immutable fields and updates when versions change", async () => {
    mount("/projects/p1/requirements/r1");
    fireEvent.click(await screen.findByRole("button", { name: "So sánh" }));
    const dialog = await screen.findByRole("dialog");
    const before = within(dialog).getByLabelText("Phiên bản trước");
    const after = within(dialog).getByLabelText("Phiên bản sau");
    expectSnapshot(before.parentElement!, "Baseline title", "Baseline description", "Baseline criteria", "Chức năng", "Thấp", "0");
    expectSnapshot(after.parentElement!, "Draft title", "Draft description", "Draft criteria", "User Story", "Cao", "8");
    fireEvent.change(before, { target: { value: "v2" } });
    expectSnapshot(before.parentElement!, "Draft title", "Draft description", "Draft criteria", "User Story", "Cao", "8");
    fireEvent.change(after, { target: { value: "v1" } });
    expectSnapshot(after.parentElement!, "Baseline title", "Baseline description", "Baseline criteria", "Chức năng", "Thấp", "0");
  });
});
