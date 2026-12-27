import { useEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import {
  Bell,
  Boxes,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronsLeftRight,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  FolderKanban,
  GitBranch,
  Layers3,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  Users,
  X,
  Bug,
} from "lucide-react";
import { api, items, Page } from "./lib/api";
import { fetchAllPages } from "./lib/hooks";
import { AuthProvider, ProjectContext, useAuth } from "./lib/session";
import { Project, label } from "./lib/domain";
import {
  Button,
  ErrorBox,
  Loading,
  ThemeToggle,
  ToastProvider,
} from "./workspace/ui";
import {
  AuthPage,
  ProjectsPage,
  MembersPage,
  SettingsPage,
} from "./workspace/projects";
import { RequirementsPage, RequirementDetail } from "./workspace/requirements";
import {
  PlansPage,
  PlanDetail,
  CasesPage,
  CaseDetail,
  ExecutionsPage,
  ExecutionDetail,
} from "./workspace/testing";
import { DefectsPage, DefectDetail } from "./workspace/defects";
import {
  DashboardPage,
  TraceabilityPage,
  NotificationsPage,
  ReportsPage,
} from "./workspace/insights";

const createClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: 1, staleTime: 20_000, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  });
function Protected() {
  const { user, loading } = useAuth();
  return loading ? (
    <Loading />
  ) : user ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
}
function ProjectShell() {
  const { projectId } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebar = useRef<HTMLElement>(null);
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => fetchAllPages<Project>("/projects"),
  });
  const current = useQuery({
    queryKey: ["project", projectId, "meta"],
    queryFn: () => api<Project>(`/projects/${projectId}`),
  });
  const project = current.data;
  const unreadSummary = useQuery({
    queryKey: ["project", project?.id, "notifications", "unread-summary"],
    queryFn: () =>
      api<Page<unknown> & { unreadCount?: number }>(
        `/projects/${project!.id}/notifications?page=1&pageSize=1`,
      ),
    enabled: Boolean(project?.id),
    retry: false,
  });
  const unreadCount = unreadSummary.data?.unreadCount ?? 0;
  useEffect(() => {
    if (!project) return;
    const segment = location.pathname.split("/")[3] || "overview";
    const sectionTitles: Record<string, string> = {
      overview: "Tổng quan",
      requirements: "Yêu cầu & backlog",
      traceability: "Ma trận truy vết",
      "test-plans": "Kế hoạch kiểm thử",
      "test-cases": "Ca kiểm thử",
      executions: "Lịch sử thực thi",
      defects: "Theo dõi lỗi",
      reports: "Báo cáo",
      notifications: "Thông báo",
      members: "Thành viên",
      settings: "Thiết lập dự án",
    };
    const sectionTitle = sectionTitles[segment] || "Không gian làm việc";
    document.title = `${sectionTitle} · ${project.key} · ReqQuality`;
  }, [location.pathname, project]);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement as HTMLElement;
    const controls = () =>
      Array.from(
        sidebar.current?.querySelectorAll<HTMLElement>(
          "a[href], button:not(:disabled), select",
        ) || [],
      );
    controls()[0]?.focus();
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
      if (event.key === "Tab") {
        const elements = controls();
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("keydown", keyboard);
      previous?.focus();
    };
  }, [mobileOpen]);
  if (current.isPending) return <Loading />;
  if (!project)
    return (
      <div className="standalone">
        <Link to="/projects">← Các dự án</Link>
        <ErrorBox error={current.error} retry={() => current.refetch()} />
      </div>
    );
  const links = [
    { path: "overview", title: "Tổng quan", icon: ChartNoAxesCombined },
    { path: "requirements", title: "Yêu cầu & backlog", icon: FileCheck2 },
    { path: "traceability", title: "Ma trận truy vết", icon: GitBranch },
    { path: "test-plans", title: "Kế hoạch kiểm thử", icon: FolderKanban },
    { path: "test-cases", title: "Ca kiểm thử", icon: ClipboardCheck },
    { path: "executions", title: "Lịch sử thực thi", icon: Layers3 },
    { path: "defects", title: "Theo dõi lỗi", icon: Bug },
    { path: "reports", title: "Báo cáo", icon: FileSpreadsheet },
    { path: "members", title: "Thành viên", icon: Users },
    { path: "settings", title: "Thiết lập dự án", icon: Settings2 },
  ];
  return (
    <ProjectContext.Provider value={project}>
      <div className="app-shell">
        {mobileOpen && (
          <button
            className="nav-backdrop"
            aria-label="Đóng điều hướng"
            onClick={() => setMobileOpen(false)}
          />
        )}
        <aside
          ref={sidebar}
          id="workspace-navigation"
          className={`sidebar ${mobileOpen ? "open" : ""}`}
        >
          <Link to="/projects" className="brand">
            <span className="brand-mark">
              <ChevronsLeftRight size={23} />
            </span>
            <span>
              ReqQuality<span className="brand-sub">WORKSPACE</span>
            </span>
          </Link>
          <div className="project-picker">
            <span className="project-avatar">{project.key.slice(0, 2)}</span>
            <div>
              <span className="text-small muted">Dự án hiện tại</span>
              <select
                aria-label="Chọn dự án"
                value={project.id}
                onChange={(e) =>
                  navigate(`/projects/${e.target.value}/overview`)
                }
              >
                {items(projects.data).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <ChevronDown size={14} />
          </div>
          <div className="nav-label">KHÔNG GIAN LÀM VIỆC</div>
          <nav>
            {links.map(({ path, title, icon: Icon }) => (
              <NavLink
                title={title}
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} />
                <span>{title}</span>
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <Link to="/projects">
              <Boxes size={17} />
              <span>Tất cả dự án</span>
            </Link>
            <div className="profile">
              <span className="avatar">{user?.fullName.slice(0, 1)}</span>
              <div>
                <strong>{user?.fullName}</strong>
                <span>{label(project.role)}</span>
              </div>
              <Button kind="ghost" aria-label="Đăng xuất" onClick={logout}>
                <LogOut size={16} />
              </Button>
            </div>
          </div>
        </aside>
        <div className="workspace">
          <div className="topbar">
            <div className="actions">
              <Button
                className="mobile-menu"
                kind="ghost"
                aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
                aria-expanded={mobileOpen}
                aria-controls="workspace-navigation"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </Button>
              <span className="project-key">{project.key}</span>
              <span className="slash">/</span>
              <span className="topbar-name">{project.name}</span>
            </div>
            <div className="actions">
              <ThemeToggle />
              <span className="role-indicator">
                <ShieldCheck size={14} />
                {label(project.role)}
              </span>
              <NavLink
                className="notification-button"
                aria-label={
                  unreadCount > 0
                    ? `Thông báo (${unreadCount} chưa đọc)`
                    : "Thông báo"
                }
                to="notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="notification-badge" aria-hidden="true">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </NavLink>
            </div>
          </div>
          <main id="main-content" className="main-content">
            {project.status === "ARCHIVED" && (
              <div className="notice">
                Dự án đã lưu trữ. Các nội dung đang ở chế độ chỉ đọc.
              </div>
            )}
            <Outlet key={project.id} />
          </main>
          <footer className="workspace-footer">
            <span>ReqQuality</span>
            <span>Yêu cầu rõ ràng. Chất lượng có bằng chứng.</span>
          </footer>
        </div>
      </div>
    </ProjectContext.Provider>
  );
}
export default function App() {
  const [client] = useState(createClient);
  return (
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <a className="skip-link" href="#main-content">
              Đến nội dung chính
            </a>
            <Routes>
              <Route path="/login" element={<AuthPage />} />
              <Route path="/register" element={<AuthPage register />} />
              <Route element={<Protected />}>
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:projectId" element={<ProjectShell />}>
                  <Route index element={<Navigate to="overview" replace />} />
                  <Route path="overview" element={<DashboardPage />} />
                  <Route path="requirements" element={<RequirementsPage />} />
                  <Route
                    path="requirements/:id"
                    element={<RequirementDetail />}
                  />
                  <Route path="test-plans" element={<PlansPage />} />
                  <Route path="test-plans/:id" element={<PlanDetail />} />
                  <Route path="test-cases" element={<CasesPage />} />
                  <Route path="test-cases/:id" element={<CaseDetail />} />
                  <Route path="executions" element={<ExecutionsPage />} />
                  <Route path="executions/:id" element={<ExecutionDetail />} />
                  <Route path="defects" element={<DefectsPage />} />
                  <Route path="defects/:id" element={<DefectDetail />} />
                  <Route path="traceability" element={<TraceabilityPage />} />
                  <Route path="members" element={<MembersPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/projects" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
