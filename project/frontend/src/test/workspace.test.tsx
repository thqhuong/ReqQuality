import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react/pure";
import App from "../App";
import { setToken } from "../lib/api";

// Requests go through the real API client; only the network boundary is replaced.
type Request = {
  path: string;
  query: URLSearchParams;
  method: string;
  body: any;
};
let state: any;
let requests: Request[];
let failure: { path: string; method: string; message: string; status?: number } | undefined;
const timestamp = "2026-09-23T03:00:00.000Z";
const page = (data: any[], url: URL) => ({
  items: data,
  total: data.length,
  page: Number(url.searchParams.get("page") || 1),
  pageSize: Number(url.searchParams.get("pageSize") || 25),
});

function fixtures() {
  const user = {
    id: "u1",
    fullName: "Quality Tester",
    email: "tester@example.test",
  };
  const developer = {
    id: "dev1",
    fullName: "Developer One",
    email: "dev@example.test",
  };
  const project = {
    id: "p1",
    key: "RQ",
    name: "Release Quality",
    status: "ACTIVE",
    role: "TESTER",
  };
  const old = {
    id: "v1",
    requirementId: "r1",
    versionNumber: "1.0",
    title: "Secure login",
    description: "Original baseline description",
    acceptanceCriteria: "A valid password signs in",
    createdAt: timestamp,
    reviewStatus: "APPROVED",
    modifiedBy: developer,
  };
  const latest = {
    ...old,
    id: "v2",
    versionNumber: "1.1",
    title: "Secure login with audit",
    description: "Record successful authentication",
    acceptanceCriteria: "Successful login is recorded",
    changeReason: "Add audit evidence",
    reviewStatus: "DRAFT",
  };
  const requirement = {
    id: "r1",
    revision: 4,
    reqCode: "RQ-REQ-001",
    title: latest.title,
    description: latest.description,
    acceptanceCriteria: latest.acceptanceCriteria,
    type: "USER_STORY",
    priority: "HIGH",
    status: "DRAFT",
    currentVersion: "1.1",
    approvedVersionId: "v1",
    approvedVersion: old,
    currentVersionRecord: latest,
    storyPoints: 5,
    assignedToId: "dev1",
    assignedTo: developer,
    createdAt: timestamp,
    testCaseLinks: [],
  };
  const plan = {
    id: "pl1",
    revision: 2,
    planCode: "RQ-TP-001",
    title: "Release acceptance",
    description: "Acceptance scope",
    objectives: "Validate login",
    scope: "Authentication",
    entryCriteria: "Build ready",
    exitCriteria: "No critical defects",
    environment: "Staging",
    status: "DRAFT",
    startDate: "2026-09-23",
    endDate: "2026-09-30",
    testCases: [],
  };
  const testCase = {
    id: "tc1",
    revision: 3,
    testCode: "RQ-TC-001",
    title: "Valid sign in",
    preconditions: "Active account",
    testData: "Valid credentials",
    testSteps: [
      { action: "Submit credentials", expectedResult: "Dashboard appears" },
      { action: "Check audit" },
    ],
    expectedResult: "Signed in with audit evidence",
    priority: "HIGH",
    status: "READY",
    requirementLinks: [
      {
        id: "l1",
        requirementId: "r1",
        testCaseId: "tc1",
        status: "VALID",
        reviewedVersionId: "v1",
        reviewedVersion: old,
        requirement: { ...requirement },
      },
    ],
    planMemberships: [{ testPlanId: "pl1", testPlan: { ...plan } }],
    executions: [],
  };
  requirement.testCaseLinks = [
    {
      id: "l1",
      requirementId: "r1",
      testCaseId: "tc1",
      status: "VALID",
      reviewedVersion: old,
      testCase: {
        id: "tc1",
        testCode: testCase.testCode,
        title: testCase.title,
      },
    },
  ] as any;
  plan.testCases = [
    {
      testCaseId: "tc1",
      testCase: {
        id: "tc1",
        testCode: testCase.testCode,
        title: testCase.title,
        status: "READY",
      },
    },
  ] as any;
  const execution = {
    id: "e1",
    testCaseId: "tc1",
    testPlanId: "pl1",
    testCase: { id: "tc1", testCode: testCase.testCode, title: testCase.title },
    testCaseRevision: 3,
    testCaseSnapshot: { ...testCase, title: "Historical login scenario" },
    status: "FAILED",
    actualResult: "Login returns an error",
    environment: "Staging Chrome",
    buildVersion: "build-12",
    executionNotes: "Captured evidence",
    executedAt: timestamp,
    executedBy: user,
    requirementVersions: [{ requirementVersion: old }],
    defects: [],
  };
  const defect = {
    id: "d1",
    revision: 7,
    defectCode: "RQ-BUG-001",
    title: "Login failure",
    description: "Authentication rejects a valid account",
    stepsToReproduce: "Submit valid credentials",
    source: "EXECUTION",
    testExecutionId: "e1",
    severity: "MAJOR",
    priority: "HIGH",
    status: "NEW",
    assigneeId: "dev1",
    assignee: developer,
    reporter: user,
    createdAt: timestamp,
    requirementVersions: [{ requirementVersion: old }],
    history: [
      {
        id: "h1",
        toStatus: "NEW",
        note: "Recorded during acceptance",
        createdAt: timestamp,
        actor: user,
      },
    ],
  };
  const matrix = {
    rows: [
      {
        requirement: {
          id: "r1",
          reqCode: requirement.reqCode,
          title: requirement.title,
          status: "DRAFT",
          version: "1.0",
          pendingDraft: true,
        },
        testCases: [
          {
            id: "tc1",
            testCode: testCase.testCode,
            title: testCase.title,
            latestStatus: "FAILED",
            needsReview: true,
          },
        ],
        defects: [
          {
            id: "d1",
            defectCode: defect.defectCode,
            title: defect.title,
            status: "NEW",
            source: "MANUAL",
          },
        ],
        coverageStatus: "NEEDS_REVIEW",
      },
      {
        requirement: {
          id: "r2",
          reqCode: "RQ-REQ-002",
          title: "Password reset",
          status: "DRAFT",
        },
        testCases: [],
        defects: [],
        coverageStatus: "ORPHAN",
      },
    ],
    summary: {},
  };
  const metrics = {
    totalRequirements: 2,
    baselinedRequirements: 1,
    coveredRequirements: 1,
    verifiedRequirements: 0,
    orphanRequirements: 1,
    suspectLinks: 1,
    coverageRate: 50,
    baselineCoverageRate: 100,
    verifiedRate: 0,
    orphanRate: 50,
    totalTestCases: 1,
    executedTestCases: 1,
    passedTestCases: 0,
    failedTestCases: 1,
    blockedTestCases: 0,
    skippedTestCases: 0,
    executionRate: 100,
    passRate: 0,
    openDefects: 1,
    totalDefects: 1,
    defectDensity: 0.5,
    meanTimeToResolveHours: 4.5,
    resolutionSampleCount: 1,
    reopenedDefects: 0,
    severityDistribution: { MAJOR: 1 },
  };
  return {
    user,
    project,
    projects: [
      project,
      {
        ...project,
        id: "p2",
        key: "NX",
        name: "Next release",
        role: "DEVELOPER",
      },
    ],
    requirements: [requirement],
    versions: [latest, old],
    plans: [plan],
    cases: [testCase],
    executions: [execution],
    defects: [defect],
    members: [
      { id: "m1", userId: "dev1", role: "DEVELOPER", user: developer },
      { id: "m2", userId: "u1", role: "TESTER", user },
    ],
    matrix,
    metrics,
    notifications: [
      {
        id: "n1",
        title: "Baseline changed",
        message: "Review affected test cases",
        entityType: "requirement",
        entityId: "r1",
        createdAt: timestamp,
        readAt: null,
      },
      {
        id: "n2",
        title: "Defect assigned",
        message: "Resolve the failure",
        entityType: "defect",
        entityId: "d1",
        createdAt: timestamp,
        readAt: timestamp,
      },
    ],
  };
}

beforeEach(() => {
  state = fixtures();
  requests = [];
  failure = undefined;
  jest.clearAllMocks();
  (window.confirm as jest.Mock).mockReturnValue(true);
  setToken("workspace-test-token");
  global.fetch = jest.fn(async (input: any, init: any = {}) => {
    const url = new URL(String(input));
    const path = url.pathname.replace(/^\/api\/v1/, "");
    const method = init.method || "GET";
    const body = init.body ? JSON.parse(init.body) : undefined;
    requests.push({ path, query: url.searchParams, method, body });
    const failed = failure?.path === path && failure.method === method;
    let value: any;
    if (failed) value = { message: failure!.message };
    else if (path === "/auth/me") value = state.user;
    else if (path === "/projects") value = page(state.projects, url);
    else if (/^\/projects\/[^/]+$/.test(path))
      value = {
        ...state.project,
        ...state.projects.find((p: any) => p.id === path.split("/")[2]),
        role: state.project.role,
        status: state.project.status,
      };
    else {
      const resource = path.split("/")[3];
      const id = path.split("/")[4];
      const command = path.split("/")[5];
      const collection: any[] | undefined = (
        {
          requirements: state.requirements,
          "test-plans": state.plans,
          "test-cases": state.cases,
          executions: state.executions,
          defects: state.defects,
          members: state.members,
          notifications: state.notifications,
        } as any
      )[resource];
      if (method !== "GET") {
        if (resource === "executions")
          value = { ...state.executions[0], ...body, id: "e1" };
        else
          value = collection?.find((x) => x.id === id) || collection?.[0] || {};
      } else if (command === "versions") value = state.versions;
      else if (resource === "metrics") value = state.metrics;
      else if (resource === "traceability") value = state.matrix;
      else if (resource === "export")
        value =
          url.searchParams.get("format") === "html"
            ? "<!doctype html><html><body><h1>ReqQuality</h1></body></html>"
            : "code,title\nRQ-REQ-001,Secure login";
      else if (collection) {
        if (id) value = collection.find((x) => x.id === id);
        else if (resource === "notifications") {
          const unreadCount = collection.filter((n) => !n.readAt).length;
          const filtered =
            url.searchParams.get("unreadOnly") === "true"
              ? collection.filter((n) => !n.readAt)
              : collection;
          value = { ...page(filtered, url), unreadCount };
        } else value = page(collection, url);
      } else throw new Error(`Unexpected request: ${method} ${path}`);
    }
    const raw = typeof value === "string";
    const contentType = raw
      ? url.searchParams.get("format") === "html"
        ? "text/html; charset=utf-8"
        : "text/csv"
      : "application/json";
    return {
      ok: !failed,
      status: failed ? failure?.status || 409 : 200,
      headers: { get: () => contentType },
      json: async () => structuredClone(value),
      text: async () => String(value),
    } as unknown as Response;
  });
});
afterEach(async () => {
  await act(async () => window.dispatchEvent(new Event("session-expired")));
  cleanup();
  setToken(null);
  window.history.replaceState({}, "", "/");
});

async function open(path: string, role = "TESTER") {
  state.project.role = role;
  window.history.replaceState({}, "", `/projects/p1/${path}`);
  render(<App />);
  await screen.findByLabelText("Chọn dự án");
}
const change = (
  label: string | RegExp,
  value: string,
  scope: ReturnType<typeof within> = screen,
) => fireEvent.change(scope.getByLabelText(label), { target: { value } });
async function sent(path: string, method = "POST") {
  await waitFor(() =>
    expect(
      requests.some(
        (r) => r.path === `/projects/p1/${path}` && r.method === method,
      ),
    ).toBe(true),
  );
  return requests.find(
    (r) => r.path === `/projects/p1/${path}` && r.method === method,
  )!;
}
function save(dialog: HTMLElement, label = "Lưu thay đổi") {
  fireEvent.click(within(dialog).getByRole("button", { name: label }));
}

describe("Requirement workspace", () => {
  test.each([400, 403, 409])("a failed assignment clear (%s) retains the edited form", async (status) => {
    failure = { path: "/projects/p1/requirements/r1", method: "PATCH", message: "Assignment update rejected", status };
    await open("requirements/r1", "PROJECT_MANAGER");
    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }));
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    await form.findByRole("option", { name: "Developer One" });
    change(/Người phụ trách/, "", form);
    change(/Lý do thay đổi/, "Remove assignment", form);
    save(dialog, "Lưu bản nháp");
    expect(await form.findByRole("alert")).toHaveTextContent("Assignment update rejected");
    expect(form.getByLabelText(/Người phụ trách/)).toHaveValue("");
    expect(form.getByLabelText(/Lý do thay đổi/)).toHaveValue("Remove assignment");
    expect((await sent("requirements/r1", "PATCH")).body.assignedToId).toBeNull();
  });
  test("clearing the developer sends explicit null rather than omitting the assignment", async () => {
    await open("requirements/r1", "PROJECT_MANAGER");
    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }));
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    await form.findByRole("option", { name: "Developer One" });
    change(/Người phụ trách/, "", form);
    change(/Lý do thay đổi/, "Remove assignment", form);
    save(dialog, "Lưu bản nháp");
    expect((await sent("requirements/r1", "PATCH")).body).toMatchObject({
      assignedToId: null, expectedRevision: 4, changeReason: "Remove assignment",
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
  test("list filters update server queries and retain list context through detail navigation", async () => {
    await open(
      "requirements?search=login&type=USER_STORY&page=2",
      "PROJECT_MANAGER",
    );
    const link = await screen.findByRole("link", { name: "RQ-REQ-001" });
    expect(
      requests.some(
        (r) =>
          r.query.get("page") === "2" && r.query.get("type") === "USER_STORY",
      ),
    ).toBe(true);
    fireEvent.click(link);
    await screen.findByRole("heading", { name: "Secure login with audit" });
    expect(document.querySelector(".back-link")).toHaveAttribute(
      "href",
      "/projects/p1/requirements?search=login&type=USER_STORY&page=2",
    );
    fireEvent.click(document.querySelector(".back-link")!);
    change("Lọc trạng thái yêu cầu", "APPROVED");
    await waitFor(() =>
      expect(window.location.search).toContain("status=APPROVED"),
    );
    expect(new URLSearchParams(window.location.search).has("page")).toBe(false);
    change("Tìm kiếm", "reset");
    await waitFor(() =>
      expect(requests.some((r) => r.query.get("search") === "reset")).toBe(
        true,
      ),
    );
  });
  test("PM creates a draft with numeric points and a developer assignment", async () => {
    await open("requirements", "PROJECT_MANAGER");
    fireEvent.click(
      await screen.findByRole("button", { name: "Thêm yêu cầu" }),
    );
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Tiêu đề yêu cầu/, "Audit report", form);
    change(/Mô tả chi tiết/, "Record changes", form);
    change(/Tiêu chí chấp nhận/, "Events are retained", form);
    change(/Story points/, "8", form);
    await form.findByRole("option", { name: "Developer One" });
    change(/Người phụ trách/, "dev1", form);
    save(dialog, "Lưu bản nháp");
    expect((await sent("requirements")).body).toMatchObject({
      title: "Audit report",
      storyPoints: 8,
      assignedToId: "dev1",
      type: "FUNCTIONAL",
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });
  test("failed draft edit keeps input and sends the revision captured when opening", async () => {
    failure = {
      path: "/projects/p1/requirements/r1",
      method: "PATCH",
      message: "Revision changed; reload before saving",
    };
    await open("requirements/r1", "DEVELOPER");
    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }));
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Tiêu đề yêu cầu/, "Revised requirement", form);
    change(/Lý do thay đổi/, "Clarify acceptance", form);
    save(dialog, "Lưu bản nháp");
    expect((await sent("requirements/r1", "PATCH")).body).toMatchObject({
      title: "Revised requirement",
      expectedRevision: 4,
      changeReason: "Clarify acceptance",
    });
    expect(await form.findByRole("alert")).toHaveTextContent(
      "Revision changed",
    );
    expect(form.getByLabelText(/Tiêu đề yêu cầu/)).toHaveValue(
      "Revised requirement",
    );
  });
  test("submits draft, approves only after confirmation, and archives with revision", async () => {
    await open("requirements/r1", "PROJECT_MANAGER");
    fireEvent.click(await screen.findByRole("button", { name: "Gửi duyệt" }));
    expect((await sent("requirements/r1/submit")).body).toEqual({
      expectedRevision: 4,
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Ngừng sử dụng" }),
      ).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Ngừng sử dụng" }));
    const confirmArchive = await screen.findByRole("dialog");
    fireEvent.click(
      within(confirmArchive).getByRole("button", { name: "Ngừng sử dụng" }),
    );
    expect((await sent("requirements/r1/archive")).body).toEqual({
      expectedRevision: 4,
    });
  });
  test("baseline approval supports cancellation before any mutation", async () => {
    state.requirements[0].status = "UNDER_REVIEW";
    await open("requirements/r1", "PROJECT_MANAGER");
    const button = await screen.findByRole("button", {
      name: "Phê duyệt baseline",
    });
    fireEvent.click(button);
    let confirm = await screen.findByRole("dialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Hủy" }));
    expect(requests.some((r) => r.path.endsWith("/approve"))).toBe(false);
    fireEvent.click(button);
    confirm = await screen.findByRole("dialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Phê duyệt" }));
    expect((await sent("requirements/r1/approve")).body).toEqual({
      expectedRevision: 4,
    });
  });
  test("Tester compares immutable versions, reviews suspect links and unlinks", async () => {
    state.requirements[0].testCaseLinks[0].status = "NEEDS_REVIEW";
    state.requirements[0].testCaseLinks[0].reviewReason = "Baseline changed";
    await open("requirements/r1");
    fireEvent.click(await screen.findByRole("button", { name: "So sánh" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Original baseline description");
    expect(dialog).toHaveTextContent("Record successful authentication");
    change("Phiên bản trước", "v2", within(dialog));
    change("Phiên bản sau", "v1", within(dialog));
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Đóng hộp thoại" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận rà soát" }));
    expect((await sent("links/l1/review")).body).toEqual({
      requirementVersionId: "v1",
    });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Gỡ liên kết" })).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Gỡ liên kết" }));
    const confirmUnlink = await screen.findByRole("dialog");
    fireEvent.click(
      within(confirmUnlink).getByRole("button", { name: "Gỡ liên kết" }),
    );
    await sent("links/l1", "DELETE");
    expect(
      screen.queryByRole("button", { name: "Chỉnh sửa" }),
    ).not.toBeInTheDocument();
  });
  test("Tester links a case to a baseline requirement", async () => {
    await open("requirements/r1");
    fireEvent.click(await screen.findByRole("button", { name: "Liên kết" }));
    const dialog = await screen.findByRole("dialog");
    change(/Ca kiểm thử/, "tc1", within(dialog));
    save(dialog);
    expect((await sent("links")).body).toEqual({
      requirementId: "r1",
      testCaseId: "tc1",
    });
  });
  test("archived project has no approval or editable requirement actions", async () => {
    state.project.status = "ARCHIVED";
    state.requirements[0].status = "UNDER_REVIEW";
    await open("requirements/r1", "PROJECT_MANAGER");
    await screen.findByRole("heading", { name: "Secure login with audit" });
    expect(screen.getByText(/Dự án đã lưu trữ/)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: /Phê duyệt baseline|Chỉnh sửa|Ngừng sử dụng/,
      }),
    ).not.toBeInTheDocument();
  });
});

describe("Test planning and immutable executions", () => {
  test("Tester creates a plan with dates and selected case membership", async () => {
    await open("test-plans");
    fireEvent.click(
      await screen.findByRole("button", { name: "Tạo kế hoạch" }),
    );
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Tên kế hoạch/, "Regression cycle", form);
    change(/Mục tiêu/, "Verify fixes", form);
    change(/Ngày bắt đầu/, "2026-09-24", form);
    change(/Ngày kết thúc/, "2026-09-25", form);
    const caseGroup = form.getByRole("group", {
      name: /Ca kiểm thử trong kế hoạch/,
    });
    const checkbox = await within(caseGroup).findByRole("checkbox", {
      name: /RQ-TC-001/,
    });
    fireEvent.click(checkbox);
    save(dialog);
    expect((await sent("test-plans")).body).toMatchObject({
      title: "Regression cycle",
      testCaseIds: ["tc1"],
      startDate: "2026-09-24",
      endDate: "2026-09-25",
    });
  });
  test("editing and archiving a plan uses its revision", async () => {
    await open("test-plans/pl1");
    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }));
    const dialog = await screen.findByRole("dialog");
    change(/Tên kế hoạch/, "Updated release", within(dialog));
    save(dialog);
    expect((await sent("test-plans/pl1", "PATCH")).body).toMatchObject({
      title: "Updated release",
      expectedRevision: 2,
      testCaseIds: ["tc1"],
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Lưu trữ" }));
    const confirmPlanArchive = await screen.findByRole("dialog");
    fireEvent.click(
      within(confirmPlanArchive).getByRole("button", { name: "Lưu trữ" }),
    );
    expect((await sent("test-plans/pl1/archive")).body).toEqual({
      expectedRevision: 2,
    });
  });
  test("case creation parses ordered steps and associates selected plans", async () => {
    await open("test-cases");
    fireEvent.click(
      await screen.findByRole("button", { name: "Thêm ca kiểm thử" }),
    );
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Tên ca kiểm thử/, "Reset password", form);
    change(
      /Các bước thực hiện/,
      " Open form → Form visible\n\nSubmit → Email → Sent",
      form,
    );
    change(/Kết quả kỳ vọng tổng thể/, "Reset email delivered", form);
    const planGroup = form.getByRole("group", { name: /Thuộc kế hoạch/ });
    const planCheckbox = await within(planGroup).findByRole("checkbox", {
      name: /RQ-TP-001/,
    });
    fireEvent.click(planCheckbox);
    save(dialog);
    expect((await sent("test-cases")).body).toMatchObject({
      testSteps: [
        { action: "Open form", expectedResult: "Form visible" },
        { action: "Submit", expectedResult: "Email → Sent" },
      ],
      testPlanIds: ["pl1"],
    });
  });
  test("editing case preserves steps and sends expected revision", async () => {
    await open("test-cases/tc1");
    fireEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }));
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    expect(form.getByLabelText(/Các bước thực hiện/)).toHaveValue(
      "Submit credentials → Dashboard appears\nCheck audit",
    );
    change(/Tên ca kiểm thử/, "Verify sign in", form);
    save(dialog);
    expect((await sent("test-cases/tc1", "PATCH")).body).toMatchObject({
      expectedRevision: 3,
      title: "Verify sign in",
      testPlanIds: ["pl1"],
    });
  });
  test.each(["DRAFT", "SUSPECT", "UNLINKED"])(
    "prevents execution for %s case state",
    async (mode) => {
      if (mode === "DRAFT") state.cases[0].status = "DRAFT";
      if (mode === "SUSPECT")
        state.cases[0].requirementLinks[0].status = "NEEDS_REVIEW";
      if (mode === "UNLINKED") state.cases[0].requirementLinks = [];
      await open("test-cases/tc1");
      expect(
        await screen.findByRole("button", { name: "Thực thi" }),
      ).toBeDisabled();
      expect(
        screen.getByText(/Chỉ thực thi khi ca kiểm thử/),
      ).toBeInTheDocument();
    },
  );
  test("execution submits frozen baseline IDs and revision, then offers defect creation", async () => {
    await open("test-cases/tc1");
    fireEvent.click(await screen.findByRole("button", { name: "Thực thi" }));
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Kết quả thực thi/, "FAILED", form);
    change(/Kết quả thực tế/, "Authentication fails", form);
    change(/Môi trường/, "Staging Firefox", form);
    change(/Kế hoạch kiểm thử/, "pl1", form);
    await act(async () => {
      save(dialog, "Ghi nhận kết quả");
      await sent("executions");
    });
    expect((await sent("executions")).body).toMatchObject({
      testCaseId: "tc1",
      expectedRevision: 3,
      expectedRequirementVersionIds: ["v1"],
      status: "FAILED",
      actualResult: "Authentication fails",
      testPlanId: "pl1",
    });
    await waitFor(() =>
      expect(window.location.pathname).toBe("/projects/p1/executions/e1"),
    );
    expect(
      await screen.findByRole("link", { name: "Ghi nhận lỗi" }),
    ).toHaveAttribute("href", "/projects/p1/defects?createFrom=e1");
    expect(screen.getByText(/Đã lưu lượt chạy không đạt/)).toBeInTheDocument();
  });
  test("case review and archive commands have required baseline or revision", async () => {
    state.cases[0].requirementLinks[0].status = "NEEDS_REVIEW";
    await open("test-cases/tc1");
    fireEvent.click(
      await screen.findByRole("button", { name: "Xác nhận rà soát baseline" }),
    );
    expect((await sent("links/l1/review")).body).toEqual({
      requirementVersionId: "v1",
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Ngừng sử dụng" }),
      ).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Ngừng sử dụng" }));
    const confirmCaseArchive = await screen.findByRole("dialog");
    fireEvent.click(
      within(confirmCaseArchive).getByRole("button", { name: "Ngừng sử dụng" }),
    );
    expect((await sent("test-cases/tc1/archive")).body).toEqual({
      expectedRevision: 3,
    });
  });
  test("execution history renders immutable evidence and supports query filters", async () => {
    await open("executions?testCaseId=tc1&testPlanId=pl1");
    fireEvent.click(await screen.findByRole("link", { name: /RQ-TC-001/ }));
    expect(
      await screen.findByText("Historical login scenario"),
    ).toBeInTheDocument();
    expect(screen.getByText("Login returns an error")).toBeInTheDocument();
    expect(screen.getByText("Captured evidence")).toBeInTheDocument();
    expect(
      requests.some(
        (r) =>
          r.path.endsWith("/executions") &&
          r.query.get("testCaseId") === "tc1" &&
          r.query.get("testPlanId") === "pl1",
      ),
    ).toBe(true);
  });
});

describe("Defect lifecycle and role controls", () => {
  test("manual defect explicitly targets baseline versions", async () => {
    await open("defects");
    fireEvent.click(
      await screen.findByRole("button", { name: "Ghi nhận lỗi" }),
    );
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Tiêu đề lỗi/, "Missing audit", form);
    change(/Mô tả \/ kết quả thực tế/, "Audit empty", form);
    change(/Các bước tái hiện/, "Sign in then inspect audit", form);
    const reqGroup = form.getByRole("group", {
      name: /Baseline yêu cầu liên quan/,
    });
    const reqCheckbox = await within(reqGroup).findByRole("checkbox", {
      name: /RQ-REQ-001/,
    });
    fireEvent.click(reqCheckbox);
    save(dialog, "Tạo lỗi");
    expect((await sent("defects")).body).toMatchObject({
      source: "MANUAL",
      requirementVersionIds: ["v1"],
      title: "Missing audit",
    });
    await waitFor(() =>
      expect(window.location.pathname).toBe("/projects/p1/defects/d1"),
    );
  });
  test("execution-sourced defect pre-fills immutable reproduction evidence", async () => {
    await open("defects?createFrom=e1");
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    expect(form.getByLabelText(/Mô tả \/ kết quả thực tế/)).toHaveValue(
      "Login returns an error",
    );
    expect(form.getByLabelText(/Các bước tái hiện/)).toHaveValue(
      "1. Submit credentials\n2. Check audit",
    );
    expect(
      form.queryByLabelText(/Baseline yêu cầu liên quan/),
    ).not.toBeInTheDocument();
    save(dialog, "Tạo lỗi");
    expect((await sent("defects")).body).toMatchObject({
      source: "EXECUTION",
      testExecutionId: "e1",
    });
    await waitFor(() =>
      expect(window.location.pathname).toBe("/projects/p1/defects/d1"),
    );
  });
  test("PM assigns only developers and can reject a new defect with a reason", async () => {
    await open("defects/d1", "PROJECT_MANAGER");
    fireEvent.click(await screen.findByRole("button", { name: "Phân công" }));
    let dialog = await screen.findByRole("dialog");
    let form = within(dialog);
    expect(
      form.queryByRole("option", { name: "Quality Tester" }),
    ).not.toBeInTheDocument();
    change(/Lập trình viên xử lý/, "dev1", form);
    save(dialog);
    expect((await sent("defects/d1/assign")).body).toEqual({
      assigneeId: "dev1",
      expectedRevision: 7,
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Từ chối lỗi" }));
    dialog = await screen.findByRole("dialog");
    form = within(dialog);
    change(/Lý do từ chối lỗi/, "Duplicate evidence", form);
    save(dialog);
    expect((await sent("defects/d1/reject")).body).toEqual({
      reason: "Duplicate evidence",
      expectedRevision: 7,
    });
  });
  test.each(["RESOLVED", "RETEST", "CLOSED", "REJECTED"])(
    "PM cannot assign or reject a %s defect",
    async (status) => {
      state.defects[0].status = status;
      await open("defects/d1", "PROJECT_MANAGER");
      await screen.findByRole("heading", { name: "Login failure" });
      expect(
        screen.queryByRole("button", { name: /Phân công|Từ chối lỗi/ }),
      ).not.toBeInTheDocument();
    },
  );
  test("only the assigned developer can start work", async () => {
    state.user.id = "dev1";
    state.defects[0].status = "ASSIGNED";
    await open("defects/d1", "DEVELOPER");
    fireEvent.click(
      await screen.findByRole("button", { name: "Bắt đầu xử lý" }),
    );
    expect((await sent("defects/d1/start")).body).toEqual({
      expectedRevision: 7,
    });
    expect(
      screen.queryByRole("button", { name: "Kiểm tra lại" }),
    ).not.toBeInTheDocument();
  });
  test("unassigned developer sees no write action", async () => {
    state.defects[0].status = "IN_PROGRESS";
    await open("defects/d1", "DEVELOPER");
    await screen.findByRole("heading", { name: "Login failure" });
    expect(
      screen.queryByRole("button", {
        name: /Bắt đầu xử lý|Đánh dấu đã sửa|Phân công|Kiểm tra lại/,
      }),
    ).not.toBeInTheDocument();
  });
  test("assigned developer resolves with repair evidence", async () => {
    state.user.id = "dev1";
    state.defects[0].status = "IN_PROGRESS";
    await open("defects/d1", "DEVELOPER");
    fireEvent.click(
      await screen.findByRole("button", { name: "Đánh dấu đã sửa" }),
    );
    const dialog = await screen.findByRole("dialog");
    change(
      /Nội dung đã sửa và cách kiểm tra/,
      "Fixed validation; repeat login",
      within(dialog),
    );
    save(dialog);
    expect((await sent("defects/d1/resolve")).body).toEqual({
      resolutionNotes: "Fixed validation; repeat login",
      expectedRevision: 7,
    });
  });
  test("Tester cannot choose verification target or retest before RESOLVED", async () => {
    state.defects[0].status = "REOPENED";
    await open("defects/d1");
    await screen.findByText(/xác nhận lại ca kiểm thử phù hợp sau mỗi lần lỗi được đánh dấu đã sửa/i);
    expect(
      screen.queryByRole("button", { name: "Chọn mục tiêu xác minh" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Kiểm tra lại" }),
    ).not.toBeInTheDocument();
  });
  test("Tester selects a valid verification target before retest", async () => {
    state.defects[0].status = "RESOLVED";
    state.cases.push({
      ...state.cases[0],
      id: "uncovered",
      testCode: "RQ-TC-002",
      title: "Unrelated",
      requirementLinks: [],
    });
    await open("defects/d1");
    expect(
      await screen.findByRole("button", { name: "Kiểm tra lại" }),
    ).toBeDisabled();
    fireEvent.click(
      screen.getByRole("button", { name: "Chọn mục tiêu xác minh" }),
    );
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    expect(
      form.queryByRole("option", { name: /Unrelated/ }),
    ).not.toBeInTheDocument();
    change(/Ca kiểm thử xác minh/, "tc1", form);
    change(
      /Căn cứ chọn mục tiêu xác minh/,
      "Covers original login baseline",
      form,
    );
    save(dialog);
    expect((await sent("defects/d1/verification")).body).toEqual({
      testCaseId: "tc1",
      note: "Covers original login baseline",
      expectedRevision: 7,
    });
  });
  test("fresh retest submits observed result instead of directly closing a defect", async () => {
    Object.assign(state.defects[0], {
      status: "RETEST",
      verificationTestCaseId: "tc1",
      verificationTestCaseRevision: 3,
      verificationNote: "Login regression",
    });
    await open("defects/d1");
    fireEvent.click(
      await screen.findByRole("button", { name: "Kiểm tra lại" }),
    );
    const dialog = await screen.findByRole("dialog");
    const form = within(dialog);
    change(/Kết quả thực thi/, "PASSED", form);
    change(/Kết quả thực tế/, "Sign in succeeds", form);
    save(dialog);
    expect((await sent("defects/d1/retest")).body).toEqual({
      status: "PASSED",
      actualResult: "Sign in succeeds",
      expectedRevision: 7,
    });
    expect(requests.some((r) => r.path.endsWith("/close"))).toBe(false);
  });
  test("mine and status filters request the current user", async () => {
    await open("defects");
    await screen.findByRole("link", { name: "RQ-BUG-001" });
    fireEvent.click(screen.getByLabelText("Được giao cho tôi"));
    change("Trạng thái lỗi", "RESOLVED");
    change("Lọc mức độ lỗi", "MAJOR");
    change("Lọc ưu tiên lỗi", "HIGH");
    change("Lọc nguồn lỗi", "EXECUTION");
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.query.get("assigneeId") === "u1" &&
            r.query.get("status") === "RESOLVED" &&
            r.query.get("severity") === "MAJOR" &&
            r.query.get("priority") === "HIGH" &&
            r.query.get("source") === "EXECUTION",
        ),
      ).toBe(true),
    );
    fireEvent.click(await screen.findByRole("link", { name: "RQ-BUG-001" }));
    await screen.findByRole("heading", { name: "Login failure" });
    const back = document.querySelector(".back-link") as HTMLAnchorElement;
    expect(back.getAttribute("href")).toContain("severity=MAJOR");
    expect(back.getAttribute("href")).toContain("source=EXECUTION");
    fireEvent.click(back);
    await screen.findByRole("button", { name: "Xóa bộ lọc" });
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    await waitFor(() => expect(window.location.search).toBe(""));
  });
});

describe("Evidence views and workspace navigation", () => {
  test("matrix combines coverage, search and open-defect filters", async () => {
    await open("traceability");
    await screen.findByRole("link", { name: "RQ-REQ-002" });
    fireEvent.click(screen.getByRole("button", { name: "Chưa có test" }));
    expect(
      screen.queryByRole("link", { name: "RQ-REQ-001" }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cần rà soát" }));
    expect(
      screen.getByRole("link", { name: "RQ-REQ-001" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Có lỗi đang mở" }));
    expect(
      screen.getByRole("link", { name: "RQ-BUG-001" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Có rủi ro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Đã xác minh" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xóa bộ lọc" }));
    expect(screen.getByRole("link", { name: "RQ-REQ-002" })).toBeInTheDocument();
    change("Tìm kiếm", "missing");
    expect(
      await screen.findByText("Không có yêu cầu phù hợp"),
    ).toBeInTheDocument();
    change("Tìm kiếm", "");
    fireEvent.click(screen.getByRole("button", { name: "Tất cả" }));
    expect(
      screen.getByRole("link", { name: "RQ-REQ-002" }),
    ).toBeInTheDocument();
  });
  test("dashboard presents metrics and navigable attention items", async () => {
    await open("overview");
    await screen.findByText("4.5 giờ");
    expect(screen.getByRole("link", { name: "RQ-REQ-001" })).toHaveAttribute(
      "href",
      "/projects/p1/requirements/r1",
    );
    expect(
      screen.getByLabelText("Phân bố kết quả kiểm thử"),
    ).toBeInTheDocument();
    expect(screen.getByText("0.50")).toBeInTheDocument();
    expect(screen.getByText("Độ bao phủ baseline")).toBeInTheDocument();
  });
  test("empty dashboard does not invent ratios or repair time", async () => {
    Object.keys(state.metrics).forEach((key) => {
      if (typeof state.metrics[key] === "number") state.metrics[key] = 0;
    });
    Object.assign(state.metrics, {
      coverageRate: null,
      baselineCoverageRate: null,
      passRate: null,
      executionRate: null,
      orphanRate: null,
      verifiedRate: null,
      defectDensity: null,
      meanTimeToResolveHours: null,
    });
    state.matrix.rows = [];
    await open("overview");
    expect(await screen.findByText("Chưa có lỗi đã sửa")).toBeInTheDocument();
    expect(screen.getAllByText("Chưa có dữ liệu").length).toBeGreaterThan(0);
    expect(screen.getByText("Không có yêu cầu cần chú ý")).toBeInTheDocument();
  });
  test("notifications use backend entity names and persist read commands", async () => {
    await open("notifications");
    const links = await screen.findAllByRole("link", {
      name: "Xem chi tiết →",
    });
    expect(links[0]).toHaveAttribute("href", "/projects/p1/requirements/r1");
    expect(links[1]).toHaveAttribute("href", "/projects/p1/defects/d1");
    fireEvent.click(screen.getByRole("button", { name: "Đã đọc" }));
    await sent("notifications/n1/read");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }),
      ).toBeEnabled(),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }),
    );
    await sent("notifications/read-all");
  });
  test("report downloads server CSV and prints only after data is loaded", async () => {
    const click = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    await open("reports");
    const print = await screen.findByRole("button", { name: "In / Lưu PDF" });
    await waitFor(() => expect(print).toBeEnabled());
    fireEvent.click(print);
    expect(window.print).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Xuất CSV" }));
    await sent("export", "GET");
    await waitFor(() =>
      expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob)),
    );
    expect(click).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
    click.mockRestore();
  });
  test("report export errors remain actionable", async () => {
    failure = {
      path: "/projects/p1/export",
      method: "GET",
      message: "Export unavailable",
    };
    await open("reports");
    fireEvent.click(await screen.findByRole("button", { name: "Xuất CSV" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Export unavailable",
    );
    expect(screen.getByRole("button", { name: "Xuất CSV" })).toBeEnabled();
  });
  test("project picker resets context and mobile navigation closes on route selection", async () => {
    await open("requirements");
    await screen.findByRole("link", { name: "RQ-REQ-001" });
    expect(document.title).toBe("Yêu cầu & backlog · RQ · ReqQuality");
    fireEvent.click(screen.getByRole("button", { name: "Mở menu" }));
    expect(
      screen.getByRole("button", { name: "Đóng điều hướng" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Ma trận truy vết" }));
    expect(document.title).toBe("Ma trận truy vết · RQ · ReqQuality");
    expect(
      screen.queryByRole("button", { name: "Đóng điều hướng" }),
    ).not.toBeInTheDocument();
    change("Chọn dự án", "p2");
    await waitFor(() =>
      expect(window.location.pathname).toBe("/projects/p2/overview"),
    );
    await waitFor(() =>
      expect(requests.some((r) => r.path === "/projects/p2/metrics")).toBe(
        true,
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất" }));
    await waitFor(() => expect(window.location.pathname).toBe("/login"));
    expect(sessionStorage.getItem("reqquality.token")).toBeNull();
  });
  test("notifications page filters unread items, shows topbar unread count, and emits read toasts", async () => {
    await open("notifications");
    expect(
      await screen.findByRole("link", { name: "Thông báo (1 chưa đọc)" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Defect assigned")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Chưa đọc/ }));
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.path === "/projects/p1/notifications" &&
            r.query.get("unreadOnly") === "true",
        ),
      ).toBe(true),
    );
    expect(await screen.findByText("Baseline changed")).toBeInTheDocument();
    expect(screen.queryByText("Defect assigned")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đã đọc" }));
    await sent("notifications/n1/read");
    expect(
      await screen.findByText("Đã đánh dấu thông báo đã đọc."),
    ).toBeInTheDocument();
  });
  test("notifications page disables mark-all button when unread count is zero", async () => {
    state.notifications = state.notifications.map((n: any) => ({
      ...n,
      readAt: timestamp,
    }));
    await open("notifications");
    const markAll = await screen.findByRole("button", {
      name: "Đánh dấu tất cả đã đọc",
    });
    await waitFor(() => expect(markAll).toBeDisabled());
  });
  test("reports page supports resource selection and HTML export alongside CSV", async () => {
    const click = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    await open("reports");
    await screen.findByRole("button", { name: "Xuất HTML" });
    change("Dữ liệu xuất", "requirements");
    fireEvent.click(screen.getByRole("button", { name: "Xuất HTML" }));
    await waitFor(() =>
      expect(
        requests.some(
          (r) =>
            r.path === "/projects/p1/export" &&
            r.query.get("format") === "html" &&
            r.query.get("resource") === "requirements",
        ),
      ).toBe(true),
    );
    expect(
      await screen.findByText("Đã xuất báo cáo HTML."),
    ).toBeInTheDocument();
    expect(click).toHaveBeenCalledTimes(1);
    click.mockRestore();
  });
});
