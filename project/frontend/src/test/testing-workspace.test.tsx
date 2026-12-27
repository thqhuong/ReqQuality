import { ReactElement } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProjectContext } from "../lib/session";
import { Project, TestCase, Plan, Requirement, Execution } from "../lib/domain";
import { setToken } from "../lib/api";
import {
  PlansPage,
  PlanDetail,
  CasesPage,
  CaseDetail,
  ExecutionsPage,
  ExecutionDetail,
  parseTestSteps,
} from "../workspace/testing";

const project: Project = {
  id: "p1",
  key: "SHOP",
  name: "Shop",
  role: "TESTER",
  status: "ACTIVE",
};
const version = {
  id: "v1",
  requirementId: "r1",
  versionNumber: "v1",
  title: "Original stock rule",
  description: "Do not sell more than stock",
  createdAt: "2026-09-21T01:00:00Z",
};
const requirement: Requirement = {
  id: "r1",
  revision: 1,
  reqCode: "SHOP-REQ-001",
  title: "Stock requirement",
  description: "Protect stock",
  type: "FUNCTIONAL",
  priority: "HIGH",
  status: "APPROVED",
  currentVersion: "v1",
  approvedVersionId: "v1",
  approvedVersion: version,
  createdAt: version.createdAt,
};
const plan: Plan = {
  id: "pl1",
  revision: 4,
  planCode: "SHOP-TP-001",
  title: "Checkout campaign",
  description: "Checkout regression",
  objectives: "Stock remains valid",
  scope: "Cart",
  entryCriteria: "Approved baseline",
  exitCriteria: "All critical cases passed",
  environment: "Staging",
  startDate: "2026-09-21T00:00:00Z",
  endDate: "2026-10-04T00:00:00Z",
  status: "ACTIVE",
};
const testcase: TestCase = {
  id: "c1",
  revision: 3,
  testCode: "SHOP-TC-001",
  title: "Reject excessive quantity",
  preconditions: "Stock is five",
  testData: "Quantity: six",
  testSteps: [
    { action: "Add six products", expectedResult: "Show stock error" },
    { action: "Inspect cart" },
  ],
  expectedResult: "Cart remains unchanged",
  priority: "HIGH",
  status: "READY",
  requirementLinks: [
    {
      id: "l1",
      requirementId: "r1",
      testCaseId: "c1",
      status: "VALID",
      reviewedVersionId: "v1",
      requirement,
      reviewedVersion: version,
    },
  ],
  planMemberships: [{ testPlanId: "pl1", testPlan: plan }],
};
const execution: Execution = {
  id: "e1",
  testCaseId: "c1",
  testPlanId: "pl1",
  testCase: testcase,
  testCaseRevision: 2,
  testCaseSnapshot: {
    ...testcase,
    title: "Historical case title",
    revision: 2,
    testSteps: [
      { action: "Historical action", expectedResult: "Historical expectation" },
    ],
  },
  status: "FAILED",
  actualResult: "Quantity six was accepted",
  executionNotes: "Captured on staging",
  environment: "Chrome / staging",
  buildVersion: "build-42",
  executedAt: "2026-09-21T02:00:00Z",
  executedBy: { id: "u1", fullName: "QA member", email: "qa@example.test" },
  requirementVersions: [{ requirementVersion: version }],
};
const page = <T,>(records: T[], total = records.length, current = 1) => ({
  items: records,
  total,
  page: current,
  pageSize: 25,
});
type Fixture = {
  plans: Plan[];
  cases: TestCase[];
  requirements: Requirement[];
  executions: Execution[];
};
function fixtures(): Fixture {
  return structuredClone({
    plans: [{ ...plan, testCases: [{ testCaseId: "c1", testCase: testcase }] }],
    cases: [{ ...testcase, executions: [execution] }],
    requirements: [requirement],
    executions: [execution],
  });
}
type Request = {
  path: string;
  query: URLSearchParams;
  method: string;
  body: any;
};
const ok = (body: unknown, status = 200): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: async () => body,
    text: async () => String(body),
  }) as unknown as Response;
type Handler = (
  request: Request,
  state: Fixture,
) => Response | Promise<Response> | undefined;
const requests: Request[] = [];
const clients: QueryClient[] = [];
function Location() {
  const location = useLocation();
  return (
    <output data-testid="location">
      {location.pathname + location.search}
    </output>
  );
}
function mount(
  element: ReactElement,
  route: string,
  pattern: string,
  options: {
    project?: Partial<Project>;
    state?: Fixture;
    handler?: Handler;
  } = {},
) {
  const state = options.state || fixtures();
  global.fetch = jest.fn(
    async (url: string | URL | globalThis.Request, init?: RequestInit) => {
      const parsed = new URL(String(url));
      const request = {
        path: parsed.pathname.replace("/api/v1", ""),
        query: parsed.searchParams,
        method: init?.method || "GET",
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
      };
      requests.push(request);
      const custom = await options.handler?.(request, state);
      if (custom) return custom;
      if (request.method !== "GET")
        return ok({ id: "created", ...request.body }, 201);
      const prefix = "/projects/p1/";
      const resource = request.path.slice(prefix.length);
      if (resource === "test-plans") return ok(page(state.plans));
      if (resource === "test-cases") return ok(page(state.cases));
      if (resource === "requirements") return ok(page(state.requirements));
      if (resource === "executions") return ok(page(state.executions));
      if (resource.startsWith("test-plans/"))
        return ok(state.plans.find((p) => p.id === resource.split("/")[1]));
      if (resource.startsWith("test-cases/"))
        return ok(state.cases.find((tc) => tc.id === resource.split("/")[1]));
      if (resource.startsWith("executions/"))
        return ok(
          state.executions.find((e) => e.id === resource.split("/")[1]),
        );
      return ok({ message: "Not found" }, 404);
    },
  ) as jest.Mock;
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  clients.push(client);
  const view = render(
    <QueryClientProvider client={client}>
      <ProjectContext.Provider value={{ ...project, ...options.project }}>
        <MemoryRouter initialEntries={[route]}>
          <Location />
          <Routes>
            <Route path={pattern} element={element} />
            <Route path="*" element={<p>Navigation target</p>} />
          </Routes>
        </MemoryRouter>
      </ProjectContext.Provider>
    </QueryClientProvider>,
  );
  return { ...view, client, state };
}
const writes = (path: string, method = "POST") =>
  requests.filter((r) => r.path === path && r.method === method);
beforeEach(() => {
  requests.length = 0;
  jest.clearAllMocks();
  setToken(null);
  window.confirm = jest.fn(() => true);
});
afterEach(() => {
  clients.splice(0).forEach((client) => client.clear());
});

describe("Test plan workspace", () => {
  test("uses server search and pagination while preserving the requested page", async () => {
    mount(
      <PlansPage />,
      "/projects/p1/test-plans",
      "/projects/:projectId/test-plans",
      {
        handler: (r) =>
          r.path.endsWith("/test-plans")
            ? ok(page([plan], 52, Number(r.query.get("page") || 1)))
            : undefined,
      },
    );
    expect(screen.getByText("Đang tải dữ liệu…")).toBeInTheDocument();
    expect(
      await screen.findByRole("link", { name: "Checkout campaign" }),
    ).toHaveAttribute("href", "/projects/p1/test-plans/pl1");
    await userEvent.click(screen.getByLabelText("Trang sau"));
    await waitFor(() =>
      expect(requests.some((r) => r.query.get("page") === "2")).toBe(true),
    );
    fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
      target: { value: "cart" },
    });
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.query.get("search") === "cart" && r.query.get("page") === "1",
        ),
      ).toBe(true),
    );
  });
  test("supports a retry after a failed list request and an empty project", async () => {
    let attempt = 0;
    mount(
      <PlansPage />,
      "/projects/p1/test-plans",
      "/projects/:projectId/test-plans",
      {
        handler: (r) => {
          if (r.path.endsWith("/test-plans") && ++attempt === 1)
            return ok({ message: "Database unavailable" }, 503);
          return ok(page([]));
        },
      },
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Database unavailable",
    );
    await userEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    await waitFor(() =>
      expect(screen.queryByRole("alert")).not.toBeInTheDocument(),
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
  test("creates a plan with dates and selected active cases, excluding deprecated cases", async () => {
    const state = fixtures();
    state.cases.push({
      ...testcase,
      id: "retired",
      testCode: "OLD",
      title: "Retired case",
      status: "DEPRECATED",
    });
    mount(
      <PlansPage />,
      "/projects/p1/test-plans",
      "/projects/:projectId/test-plans",
      { state },
    );
    await screen.findByText("Checkout campaign");
    await userEvent.click(screen.getByRole("button", { name: "Tạo kế hoạch" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText("Tên kế hoạch *"),
      "Sprint checkout",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Mục tiêu"),
      "No stock loss",
    );
    fireEvent.change(within(dialog).getByLabelText("Ngày bắt đầu"), {
      target: { value: "2026-09-23" },
    });
    fireEvent.change(within(dialog).getByLabelText("Ngày kết thúc"), {
      target: { value: "2026-09-30" },
    });
    const caseGroup = within(dialog).getByRole("group", {
      name: /Ca kiểm thử trong kế hoạch/,
    });
    await within(caseGroup).findByRole("checkbox", { name: /SHOP-TC-001/ });
    expect(
      within(caseGroup).queryByRole("checkbox", { name: /Retired case/ }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      within(caseGroup).getByRole("checkbox", { name: /SHOP-TC-001/ }),
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Lưu thay đổi" }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(writes("/projects/p1/test-plans")[0].body).toMatchObject({
      title: "Sprint checkout",
      objectives: "No stock loss",
      startDate: "2026-09-23",
      endDate: "2026-09-30",
      testCaseIds: ["c1"],
    });
  });
  test("shows plan-linked execution context and pins the revision when editing", async () => {
    mount(
      <PlanDetail />,
      "/projects/p1/test-plans/pl1",
      "/projects/:projectId/test-plans/:id",
    );
    await screen.findByRole("heading", { name: "Checkout campaign" });
    expect(screen.getByRole("link", { name: "SHOP-TC-001" })).toHaveAttribute(
      "href",
      "/projects/p1/test-cases/c1?plan=pl1",
    );
    expect(
      screen.getByRole("link", { name: /Xem các lượt thực thi/ }),
    ).toHaveAttribute("href", "/projects/p1/executions?testPlanId=pl1");
    await userEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Ngày bắt đầu")).toHaveValue(
      "2026-09-21",
    );
    await userEvent.clear(within(dialog).getByLabelText("Tên kế hoạch *"));
    await userEvent.type(
      within(dialog).getByLabelText("Tên kế hoạch *"),
      "Updated campaign",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Lưu thay đổi" }),
    );
    await waitFor(() =>
      expect(writes("/projects/p1/test-plans/pl1", "PATCH")).toHaveLength(1),
    );
    expect(
      writes("/projects/p1/test-plans/pl1", "PATCH")[0].body,
    ).toMatchObject({
      expectedRevision: 4,
      title: "Updated campaign",
      testCaseIds: ["c1"],
    });
  });
  test("does not archive without confirmation and surfaces a failed archive", async () => {
    mount(
      <PlanDetail />,
      "/projects/p1/test-plans/pl1",
      "/projects/:projectId/test-plans/:id",
      {
        handler: (r) =>
          r.method === "POST"
            ? ok({ message: "Plan changed; reload" }, 409)
            : undefined,
      },
    );
    await screen.findByRole("heading", { name: "Checkout campaign" });
    await userEvent.click(screen.getByRole("button", { name: "Lưu trữ" }));
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Hủy",
      }),
    );
    expect(writes("/projects/p1/test-plans/pl1/archive")).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: "Lưu trữ" }));
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Lưu trữ",
      }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Plan changed; reload",
    );
    expect(writes("/projects/p1/test-plans/pl1/archive")[0].body).toEqual({
      expectedRevision: 4,
    });
  });
  test("filters plans by status and clears filters cleanly without blank search", async () => {
    mount(
      <PlansPage />,
      "/projects/p1/test-plans?status=ACTIVE&search=cart",
      "/projects/:projectId/test-plans",
    );
    await screen.findByRole("link", { name: "Checkout campaign" });
    await userEvent.selectOptions(
      screen.getByLabelText("Lọc trạng thái kế hoạch"),
      "COMPLETED",
    );
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.path.endsWith("/test-plans") &&
            r.query.get("status") === "COMPLETED" &&
            r.query.get("search") === "cart",
        ),
      ).toBe(true),
    );
    await userEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent(
        /^\/projects\/p1\/test-plans$/,
      ),
    );
  });
  test("shows missing plan information without inventing dates or cases", async () => {
    const state = fixtures();
    state.plans = [
      {
        id: "pl1",
        revision: 1,
        planCode: "P-EMPTY",
        title: "Empty plan",
        status: "ACTIVE",
      },
    ];
    mount(
      <PlanDetail />,
      "/projects/p1/test-plans/pl1",
      "/projects/:projectId/test-plans/:id",
      { state },
    );
    expect(
      await screen.findByRole("heading", { name: "Empty plan" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Chưa thêm ca kiểm thử")).toBeInTheDocument();
    expect(screen.getAllByText("Chưa thiết lập")).toHaveLength(5);
    await userEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }));
    await userEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Lưu thay đổi",
      }),
    );
    await waitFor(() =>
      expect(writes("/projects/p1/test-plans/pl1", "PATCH")).toHaveLength(1),
    );
    expect(
      writes("/projects/p1/test-plans/pl1", "PATCH")[0].body,
    ).not.toHaveProperty("startDate");
  });
});

describe("Test cases and execution evidence", () => {
  test("parses multiple steps and keeps arrows inside the expected result", () => {
    expect(
      parseTestSteps("  Add item → Basket → Summary\n\n Inspect total\n"),
    ).toEqual([
      { action: "Add item", expectedResult: "Basket → Summary" },
      { action: "Inspect total", expectedResult: "" },
    ]);
  });
  test("sends case status/search filters to the server and displays unlinked or suspect cases", async () => {
    const state = fixtures();
    state.cases[0].requirementLinks![0].status = "NEEDS_REVIEW";
    state.cases.push({
      ...testcase,
      id: "c2",
      testCode: "TC-UNLINKED",
      title: "Unlinked case",
      requirementLinks: [],
      executions: [],
    });
    mount(
      <CasesPage />,
      "/projects/p1/test-cases?page=2",
      "/projects/:projectId/test-cases",
      { state },
    );
    await screen.findByRole("link", { name: "Unlinked case" });
    expect(screen.getByText("Chưa liên kết")).toBeInTheDocument();
    expect(screen.getByText(/SHOP-REQ-001 · Cần rà soát/)).toBeInTheDocument();
    await userEvent.selectOptions(
      screen.getByLabelText("Trạng thái ca kiểm thử"),
      "READY",
    );
    fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
      target: { value: "stock" },
    });
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.query.get("status") === "READY" &&
            r.query.get("search") === "stock" &&
            r.query.get("page") === "1",
        ),
      ).toBe(true),
    );
  });
  test("creates a structured testcase and excludes archived plans from selection", async () => {
    const state = fixtures();
    state.plans.push({
      ...plan,
      id: "old-plan",
      title: "Archived plan",
      status: "ARCHIVED",
    });
    mount(
      <CasesPage />,
      "/projects/p1/test-cases",
      "/projects/:projectId/test-cases",
      { state },
    );
    await screen.findByText("Reject excessive quantity");
    await userEvent.click(
      screen.getByRole("button", { name: "Thêm ca kiểm thử" }),
    );
    const dialog = screen.getByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText("Tên ca kiểm thử *"),
      "Verify exact stock",
    );
    await userEvent.type(
      within(dialog).getByLabelText(/Các bước thực hiện/),
      "Set quantity to five → Accepted\nOpen cart",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Kết quả kỳ vọng tổng thể *"),
      "Five items",
    );
    const planGroup = within(dialog).getByRole("group", {
      name: /Thuộc kế hoạch/,
    });
    await within(planGroup).findByRole("checkbox", {
      name: /Checkout campaign/,
    });
    expect(
      within(planGroup).queryByRole("checkbox", { name: /Archived plan/ }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      within(planGroup).getByRole("checkbox", { name: /Checkout campaign/ }),
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Lưu thay đổi" }),
    );
    await waitFor(() =>
      expect(writes("/projects/p1/test-cases")).toHaveLength(1),
    );
    expect(writes("/projects/p1/test-cases")[0].body).toMatchObject({
      title: "Verify exact stock",
      priority: "MEDIUM",
      status: "DRAFT",
      testPlanIds: ["pl1"],
      testSteps: [
        { action: "Set quantity to five", expectedResult: "Accepted" },
        { action: "Open cart", expectedResult: "" },
      ],
    });
  });
  test("keeps an edited testcase and its original revision when a concurrent save conflicts", async () => {
    const { client } = mount(
      <CaseDetail />,
      "/projects/p1/test-cases/c1",
      "/projects/:projectId/test-cases/:id",
      {
        handler: (r) =>
          r.method === "PATCH"
            ? ok({ message: "Concurrent case edit" }, 409)
            : undefined,
      },
    );
    await screen.findByRole("heading", { name: "Reject excessive quantity" });
    await userEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText(/Các bước thực hiện/)).toHaveValue(
      "Add six products → Show stock error\nInspect cart",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Tên ca kiểm thử *"),
      " updated",
    );
    act(() =>
      client.setQueryData(["project", "p1", "test-cases", "c1"], {
        ...testcase,
        revision: 4,
        title: "Another tester change",
      }),
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Lưu thay đổi" }),
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Concurrent case edit",
    );
    expect(within(dialog).getByLabelText("Tên ca kiểm thử *")).toHaveValue(
      "Reject excessive quantity updated",
    );
    expect(
      writes("/projects/p1/test-cases/c1", "PATCH")[0].body.expectedRevision,
    ).toBe(3);
  });
  test.each(["DRAFT", "UNLINKED", "NEEDS_REVIEW"])(
    "blocks execution for %s and explains the prerequisite",
    async (reason) => {
      const state = fixtures();
      if (reason === "DRAFT") state.cases[0].status = "DRAFT";
      if (reason === "UNLINKED") state.cases[0].requirementLinks = [];
      if (reason === "NEEDS_REVIEW")
        state.cases[0].requirementLinks![0].status = "NEEDS_REVIEW";
      mount(
        <CaseDetail />,
        "/projects/p1/test-cases/c1",
        "/projects/:projectId/test-cases/:id",
        { state },
      );
      await screen.findByRole("heading", { name: "Reject excessive quantity" });
      expect(screen.getByRole("button", { name: "Thực thi" })).toBeDisabled();
      expect(
        screen.getByText(/Chỉ thực thi khi ca kiểm thử/),
      ).toBeInTheDocument();
      expect(writes("/projects/p1/executions")).toHaveLength(0);
    },
  );
  test("links only an approved active requirement and reviews the current baseline", async () => {
    const state = fixtures();
    state.cases[0].requirementLinks![0] = {
      ...state.cases[0].requirementLinks![0],
      status: "NEEDS_REVIEW",
      reviewReason: "Requirement updated to v2",
      requirement: { ...requirement, approvedVersionId: "v2" },
    };
    state.requirements.push(
      {
        ...requirement,
        id: "draft",
        reqCode: "REQ-DRAFT",
        title: "Unapproved",
        approvedVersionId: undefined,
      },
      {
        ...requirement,
        id: "retired",
        reqCode: "REQ-RETIRED",
        title: "Retired requirement",
        status: "DEPRECATED",
      },
    );
    mount(
      <CaseDetail />,
      "/projects/p1/test-cases/c1",
      "/projects/:projectId/test-cases/:id",
      { state },
    );
    await screen.findByText("Requirement updated to v2");
    await userEvent.click(
      screen.getByRole("button", { name: "Xác nhận rà soát baseline" }),
    );
    await waitFor(() =>
      expect(writes("/projects/p1/links/l1/review")).toHaveLength(1),
    );
    expect(writes("/projects/p1/links/l1/review")[0].body).toEqual({
      requirementVersionId: "v2",
    });
    await userEvent.click(screen.getByLabelText("Thêm liên kết yêu cầu"));
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).queryByRole("option", {
        name: /Unapproved|Retired requirement/,
      }),
    ).not.toBeInTheDocument();
    await userEvent.selectOptions(
      within(dialog).getByLabelText("Baseline yêu cầu *"),
      "r1",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Lưu thay đổi" }),
    );
    await waitFor(() => expect(writes("/projects/p1/links")).toHaveLength(1));
    expect(writes("/projects/p1/links")[0].body).toEqual({
      requirementId: "r1",
      testCaseId: "c1",
    });
  });
  test("archives a case only after confirmation and uses its current revision", async () => {
    mount(
      <CaseDetail />,
      "/projects/p1/test-cases/c1",
      "/projects/:projectId/test-cases/:id",
    );
    await screen.findByRole("heading", { name: "Reject excessive quantity" });
    await userEvent.click(
      screen.getByRole("button", { name: "Ngừng sử dụng" }),
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Hủy",
      }),
    );
    expect(writes("/projects/p1/test-cases/c1/archive")).toHaveLength(0);
    await userEvent.click(
      screen.getByRole("button", { name: "Ngừng sử dụng" }),
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Ngừng sử dụng",
      }),
    );
    await waitFor(() =>
      expect(writes("/projects/p1/test-cases/c1/archive")).toHaveLength(1),
    );
    expect(writes("/projects/p1/test-cases/c1/archive")[0].body).toEqual({
      expectedRevision: 3,
    });
  });
  test("executions page filters by status, plan, and case and clears filters", async () => {
    mount(
      <ExecutionsPage />,
      "/projects/p1/executions?testPlanId=pl1",
      "/projects/:projectId/executions",
    );
    await screen.findByRole("link", { name: /SHOP-TC-001/ });
    await userEvent.selectOptions(
      screen.getByLabelText("Lọc kết quả thực thi"),
      "FAILED",
    );
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.path.endsWith("/executions") &&
            r.query.get("status") === "FAILED" &&
            r.query.get("testPlanId") === "pl1",
        ),
      ).toBe(true),
    );
    await userEvent.selectOptions(
      screen.getByLabelText("Lọc ca kiểm thử"),
      "c1",
    );
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.path.endsWith("/executions") && r.query.get("testCaseId") === "c1",
        ),
      ).toBe(true),
    );
    await userEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent(
        /^\/projects\/p1\/executions$/,
      ),
    );
  });
  test("records a failed execution with pinned revisions and navigates to its defect offer", async () => {
    mount(
      <CaseDetail />,
      "/projects/p1/test-cases/c1?plan=pl1",
      "/projects/:projectId/test-cases/:id",
      {
        handler: (r) =>
          r.method === "POST" && r.path.endsWith("/executions")
            ? ok({ ...execution, id: "new-exec" }, 201)
            : undefined,
      },
    );
    await screen.findByRole("heading", { name: "Reject excessive quantity" });
    await userEvent.click(screen.getByRole("button", { name: "Thực thi" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Kế hoạch kiểm thử")).toHaveValue(
      "pl1",
    );
    await userEvent.selectOptions(
      within(dialog).getByLabelText("Kết quả thực thi *"),
      "FAILED",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Kết quả thực tế *"),
      "Six products accepted",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Ghi nhận kết quả" }),
    );
    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent(
        "/projects/p1/executions/new-exec?offerDefect=1",
      ),
    );
    expect(writes("/projects/p1/executions")[0].body).toMatchObject({
      testCaseId: "c1",
      testPlanId: "pl1",
      expectedRevision: 3,
      expectedRequirementVersionIds: ["v1"],
      status: "FAILED",
      actualResult: "Six products accepted",
    });
  });
  test("retains original execution evidence after a refreshed baseline and displays the conflict", async () => {
    const { client } = mount(
      <CaseDetail />,
      "/projects/p1/test-cases/c1",
      "/projects/:projectId/test-cases/:id",
      {
        handler: (r) =>
          r.method === "POST"
            ? ok({ message: "Baseline changed; review before submitting" }, 409)
            : undefined,
      },
    );
    await screen.findByRole("heading", { name: "Reject excessive quantity" });
    await userEvent.click(screen.getByRole("button", { name: "Thực thi" }));
    const dialog = screen.getByRole("dialog");
    const changed = {
      ...testcase,
      revision: 4,
      title: "New test content",
      requirementLinks: [
        { ...testcase.requirementLinks![0], reviewedVersionId: "v2" },
      ],
    };
    act(() =>
      client.setQueryData(["project", "p1", "test-cases", "c1"], changed),
    );
    expect(
      within(dialog).getByRole("heading", {
        name: "Reject excessive quantity",
      }),
    ).toBeInTheDocument();
    await userEvent.selectOptions(
      within(dialog).getByLabelText("Kết quả thực thi *"),
      "PASSED",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Kết quả thực tế *"),
      "Observed against original steps",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Ghi nhận kết quả" }),
    );
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Baseline changed",
    );
    expect(within(dialog).getByLabelText("Kết quả thực tế *")).toHaveValue(
      "Observed against original steps",
    );
    expect(writes("/projects/p1/executions")[0].body).toMatchObject({
      expectedRevision: 3,
      expectedRequirementVersionIds: ["v1"],
    });
    expect(writes("/projects/p1/executions")[0].body).not.toHaveProperty(
      "testPlanId",
    );
    expect(screen.getByTestId("location")).toHaveTextContent(
      "/projects/p1/test-cases/c1",
    );
  });
});

describe("Read-only roles and durable execution history", () => {
  test.each([
    ["PROJECT_MANAGER", "ACTIVE"],
    ["DEVELOPER", "ACTIVE"],
    ["TESTER", "ARCHIVED"],
  ] as const)(
    "hides test mutations for %s on %s project",
    async (role, status) => {
      mount(
        <CaseDetail />,
        "/projects/p1/test-cases/c1",
        "/projects/:projectId/test-cases/:id",
        { project: { role, status } },
      );
      await screen.findByRole("heading", { name: "Reject excessive quantity" });
      expect(
        screen.queryByRole("button", { name: "Thực thi" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Chỉnh sửa" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByLabelText("Thêm liên kết yêu cầu"),
      ).not.toBeInTheDocument();
    },
  );
  test("hides plan creation and detail editing for a non-tester", async () => {
    const view = mount(
      <PlansPage />,
      "/projects/p1/test-plans",
      "/projects/:projectId/test-plans",
      { project: { role: "PROJECT_MANAGER" } },
    );
    await screen.findByText("Checkout campaign");
    expect(
      screen.queryByRole("button", { name: "Tạo kế hoạch" }),
    ).not.toBeInTheDocument();
    view.unmount();
    mount(
      <PlanDetail />,
      "/projects/p1/test-plans/pl1",
      "/projects/:projectId/test-plans/:id",
      { project: { role: "PROJECT_MANAGER" } },
    );
    await screen.findByRole("heading", { name: "Checkout campaign" });
    expect(
      screen.queryByRole("button", { name: "Chỉnh sửa" }),
    ).not.toBeInTheDocument();
  });
  test("keeps both case and plan filters when paging execution history", async () => {
    mount(
      <ExecutionsPage />,
      "/projects/p1/executions?testCaseId=c1&testPlanId=pl1",
      "/projects/:projectId/executions",
      {
        handler: (r) =>
          r.path.endsWith("/executions")
            ? ok(page([execution], 52, Number(r.query.get("page") || 1)))
            : undefined,
      },
    );
    await screen.findByRole("link", { name: /SHOP-TC-001/ });
    await userEvent.click(screen.getByLabelText("Trang sau"));
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.query.get("testCaseId") === "c1" &&
            r.query.get("testPlanId") === "pl1" &&
            r.query.get("page") === "2",
        ),
      ).toBe(true),
    );
  });
  test("renders immutable historical content and the failed-run defect entry", async () => {
    mount(
      <ExecutionDetail />,
      "/projects/p1/executions/e1?offerDefect=1",
      "/projects/:projectId/executions/:id",
    );
    expect(await screen.findByText("Historical action")).toBeInTheDocument();
    expect(screen.getByText("Historical expectation")).toBeInTheDocument();
    expect(screen.getByText("Original stock rule")).toHaveAttribute(
      "href",
      "/projects/p1/requirements/r1",
    );
    expect(screen.getByText("v1")).toBeInTheDocument();
    expect(screen.getByText(/Đã lưu lượt chạy không đạt/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ghi nhận lỗi" })).toHaveAttribute(
      "href",
      "/projects/p1/defects?createFrom=e1",
    );
  });
  test("handles execution records without optional historical fields and hides defect creation for developer", async () => {
    const state = fixtures();
    state.executions = [
      {
        id: "e1",
        testCaseId: "c1",
        status: "FAILED",
        executedAt: execution.executedAt,
        testCaseRevision: 1,
      },
    ];
    mount(
      <ExecutionDetail />,
      "/projects/p1/executions/e1",
      "/projects/:projectId/executions/:id",
      { state, project: { role: "DEVELOPER" } },
    );
    await screen.findByRole("heading", { name: "Kết quả kiểm thử" });
    expect(screen.getByText("Không có ghi chú")).toBeInTheDocument();
    expect(screen.getAllByText("Chưa ghi")).toHaveLength(2);
    expect(
      screen.queryByRole("link", { name: "Ghi nhận lỗi" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Nội dung ca kiểm thử tại thời điểm chạy"),
    ).not.toBeInTheDocument();
  });
  test.each([
    ["test-plans", <PlanDetail />],
    ["test-cases", <CaseDetail />],
    ["executions", <ExecutionDetail />],
  ] as const)(
    "shows an access failure instead of fabricating %s detail",
    async (resource, component) => {
      mount(
        component,
        `/projects/p1/${resource}/missing`,
        `/projects/:projectId/${resource}/:id`,
        {
          handler: (r) =>
            r.path.endsWith("/missing")
              ? ok({ message: "You cannot access this record" }, 403)
              : undefined,
        },
      );
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "You cannot access this record",
      );
      expect(
        screen.getByRole("button", { name: "Thử lại" }),
      ).toBeInTheDocument();
    },
  );
});
