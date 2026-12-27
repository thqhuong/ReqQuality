import { ReactNode } from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AuthPage,
  MembersPage,
  ProjectsPage,
  SettingsPage,
} from "../workspace/projects";
import {
  AuthProvider,
  ProjectContext,
  useAuth,
  useProject,
} from "../lib/session";
import { hasToken, setToken } from "../lib/api";
import { Project } from "../lib/domain";

const project: Project = {
  id: "p1",
  key: "SHOP",
  name: "Cửa hàng",
  description: "Dự án bán hàng",
  role: "PROJECT_MANAGER",
  status: "ACTIVE",
  startDate: "2026-09-20T00:00:00Z",
  targetDate: "2026-12-20T00:00:00Z",
};
const person = {
  id: "u1",
  fullName: "Người quản lý",
  email: "pm@example.test",
};
const member = {
  id: "m1",
  userId: "u1",
  role: "PROJECT_MANAGER",
  user: person,
};
const envelope = (rows: unknown[]) => ({
  items: rows,
  total: rows.length,
  page: 1,
  pageSize: 100,
});
const reply = (data: unknown, status = 200) => ({
  ok: status < 400,
  status,
  headers: { get: () => "application/json" },
  json: async () => data,
});
function renderPage(element: ReactNode, initialPath = "/", context = project) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AuthProvider>
          <ProjectContext.Provider value={context}>
            <Routes>
              <Route path="/" element={element} />
              <Route
                path="/projects"
                element={<div>Dự án sau đăng nhập</div>}
              />
              <Route
                path="/projects/p1/overview"
                element={<div>Tổng quan dự án mới</div>}
              />
              <Route path="/login" element={<div>Về đăng nhập</div>} />
            </Routes>
          </ProjectContext.Provider>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  setToken(null);
  jest.clearAllMocks();
  window.confirm = jest.fn(() => true);
  global.fetch = jest.fn(async (input: string, options?: RequestInit) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/auth/me")) return reply(person);
    if (path.endsWith("/auth/login") || path.endsWith("/auth/register"))
      return reply({ accessToken: "signed-token", user: person });
    if (path.endsWith("/members") && !options?.method)
      return reply(envelope([member]));
    if (path.endsWith("/projects") && !options?.method)
      return reply(envelope([project]));
    if (options?.method === "DELETE") return reply(null, 204);
    return reply(project);
  }) as jest.Mock;
});
test("login submits credentials, stores signed session and moves to the project list", async () => {
  renderPage(<AuthPage />);
  expect(document.title).toBe("Đăng nhập · ReqQuality");
  const passwordInput = screen.getByLabelText("Mật khẩu");
  expect(passwordInput).toHaveAttribute("type", "password");
  await userEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
  expect(passwordInput).toHaveAttribute("type", "text");
  await userEvent.click(screen.getByRole("button", { name: "Ẩn mật khẩu" }));
  expect(passwordInput).toHaveAttribute("type", "password");
  await userEvent.type(screen.getByLabelText("Email"), "pm@example.test");
  await userEvent.type(passwordInput, "Password123!");
  await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
  expect(await screen.findByText("Dự án sau đăng nhập")).toBeInTheDocument();
  expect(hasToken()).toBe(true);
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining("/auth/login"),
    expect.objectContaining({
      body: JSON.stringify({
        email: "pm@example.test",
        password: "Password123!",
      }),
    }),
  );
});
test("registration enforces the server password minimum and submits full name", async () => {
  renderPage(<AuthPage register />);
  expect(screen.getByLabelText(/Mật khẩu/)).toHaveAttribute("minLength", "10");
  await userEvent.type(screen.getByLabelText("Họ và tên"), "Nguyễn An");
  await userEvent.type(screen.getByLabelText("Email"), "an@example.test");
  await userEvent.type(screen.getByLabelText(/Mật khẩu/), "Password123!");
  await userEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }));
  expect(await screen.findByText("Dự án sau đăng nhập")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining("/auth/register"),
    expect.objectContaining({
      body: JSON.stringify({
        fullName: "Nguyễn An",
        email: "an@example.test",
        password: "Password123!",
      }),
    }),
  );
});
test("authentication failures remain on the form with entered email intact", async () => {
  (fetch as jest.Mock).mockResolvedValue(
    reply({ message: "Email hoặc mật khẩu chưa đúng" }, 401),
  );
  renderPage(<AuthPage />);
  await userEvent.type(screen.getByLabelText("Email"), "pm@example.test");
  await userEvent.type(screen.getByLabelText("Mật khẩu"), "bad-password");
  await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Email hoặc mật khẩu",
  );
  expect(screen.getByLabelText("Email")).toHaveValue("pm@example.test");
  expect(hasToken()).toBe(false);
});
test("existing session is restored and auth forms redirect without another login", async () => {
  setToken("existing");
  renderPage(<AuthPage />);
  expect(await screen.findByText("Dự án sau đăng nhập")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining("/auth/me"),
    expect.anything(),
  );
});
test("expired restoration removes a stale token and leaves login available", async () => {
  setToken("expired");
  (fetch as jest.Mock).mockResolvedValue(reply({ message: "Expired" }, 401));
  renderPage(<AuthPage />);
  await waitFor(() => expect(hasToken()).toBe(false));
  expect(screen.getByRole("button", { name: "Đăng nhập" })).toBeInTheDocument();
});
test("project list supports search and creation, using uppercase stable key and optional dates", async () => {
  renderPage(<ProjectsPage />);
  expect(await screen.findByText("Cửa hàng")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
    target: { value: "SHOP" },
  });
  await waitFor(() =>
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("search=SHOP"),
      expect.anything(),
    ),
  );
  await userEvent.click(screen.getByRole("button", { name: "Tạo dự án" }));
  const dialog = screen.getByRole("dialog");
  await userEvent.type(
    within(dialog).getByLabelText("Tên dự án *"),
    "Dự án mới",
  );
  await userEvent.type(within(dialog).getByLabelText(/Mã dự án/), "demo");
  await userEvent.type(within(dialog).getByLabelText("Mô tả"), "Mô tả");
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Tạo dự án" }),
  );
  expect(await screen.findByText("Tổng quan dự án mới")).toBeInTheDocument();
  const call = (fetch as jest.Mock).mock.calls.find(
    ([url, options]) =>
      String(url).endsWith("/projects") && options.method === "POST",
  );
  expect(JSON.parse(call[1].body)).toEqual({
    name: "Dự án mới",
    key: "DEMO",
    description: "Mô tả",
  });
});
test("empty project list and errors show appropriate recovery, never demo fallback", async () => {
  (fetch as jest.Mock)
    .mockResolvedValueOnce(reply(envelope([])))
    .mockResolvedValueOnce(reply({ message: "Không có kết nối dữ liệu" }, 500));
  renderPage(<ProjectsPage />);
  expect(await screen.findByText("Chưa có dự án")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
    target: { value: "none" },
  });
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Không có kết nối dữ liệu",
  );
});
test("PM adds an existing account, changes its role, and confirms removal", async () => {
  renderPage(<MembersPage />);
  expect(await screen.findByText(person.fullName)).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Thêm thành viên" }),
  );
  await userEvent.type(
    screen.getByLabelText("Email tài khoản *"),
    "dev@example.test",
  );
  await userEvent.selectOptions(screen.getByLabelText("Vai trò *"), "TESTER");
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  await userEvent.click(screen.getByRole("button", { name: "Đổi vai trò" }));
  await userEvent.selectOptions(
    screen.getByLabelText("Vai trò *"),
    "DEVELOPER",
  );
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  await userEvent.click(screen.getByRole("button", { name: "Gỡ" }));
  const confirm = await screen.findByRole("dialog");
  expect(confirm).toHaveTextContent(person.fullName);
  await userEvent.click(
    within(confirm).getByRole("button", { name: "Gỡ thành viên" }),
  );
  await waitFor(() =>
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/members/m1"),
      expect.objectContaining({ method: "DELETE" }),
    ),
  );
  const writes = (fetch as jest.Mock).mock.calls.filter(
    ([, opts]) => opts.method,
  );
  expect(writes.map(([, opts]) => opts.method)).toEqual([
    "POST",
    "PATCH",
    "DELETE",
  ]);
});
test.each(["DEVELOPER", "TESTER"] as const)(
  "%s cannot mutate project membership",
  async (role) => {
    renderPage(<MembersPage />, "/", { ...project, role });
    await screen.findByText(person.fullName);
    expect(
      screen.queryByRole("button", { name: "Thêm thành viên" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Gỡ" }),
    ).not.toBeInTheDocument();
  },
);
test("cancelled removal does not issue a DELETE", async () => {
  renderPage(<MembersPage />);
  await userEvent.click(await screen.findByRole("button", { name: "Gỡ" }));
  const confirm = await screen.findByRole("dialog");
  await userEvent.click(within(confirm).getByRole("button", { name: "Hủy" }));
  expect(
    (fetch as jest.Mock).mock.calls.some(
      ([, opts]) => opts.method === "DELETE",
    ),
  ).toBe(false);
});
test("settings save clearing dates explicitly and preserve errors for retry", async () => {
  renderPage(<SettingsPage />);
  await userEvent.click(screen.getByRole("button", { name: "Chỉnh sửa" }));
  fireEvent.change(screen.getByLabelText("Ngày bắt đầu"), {
    target: { value: "" },
  });
  fireEvent.change(screen.getByLabelText("Ngày dự kiến hoàn tất"), {
    target: { value: "" },
  });
  await userEvent.selectOptions(
    screen.getByLabelText("Trạng thái *"),
    "ARCHIVED",
  );
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining("/projects/p1"),
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({
        name: project.name,
        description: project.description,
        status: "ARCHIVED",
        startDate: null,
        targetDate: null,
      }),
    }),
  );
});
test("read-only settings show missing dates and description without edit controls", () => {
  renderPage(<SettingsPage />, "/", {
    ...project,
    role: "TESTER",
    startDate: undefined,
    targetDate: undefined,
    description: undefined,
  });
  expect(
    screen.queryByRole("button", { name: "Chỉnh sửa" }),
  ).not.toBeInTheDocument();
  expect(screen.getAllByText("Chưa đặt")).toHaveLength(2);
  expect(screen.getByText("Chưa thêm mô tả.")).toBeInTheDocument();
});
test("logout clears authentication and cached private project data", async () => {
  setToken("existing");
  function Identity() {
    const auth = useAuth();
    return (
      <>
        <span>{auth.user?.fullName || "Anonymous"}</span>
        <button onClick={auth.logout}>Logout</button>
      </>
    );
  }
  renderPage(<Identity />);
  await screen.findByText(person.fullName);
  await userEvent.click(screen.getByText("Logout"));
  expect(screen.getByText("Anonymous")).toBeInTheDocument();
  expect(hasToken()).toBe(false);
});
test("project context misuse fails explicitly", () => {
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  function Missing() {
    useProject();
    return null;
  }
  expect(() => render(<Missing />)).toThrow("Project context required");
  error.mockRestore();
});
