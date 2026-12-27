import { useEffect, useId, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronsLeftRight,
  Eye,
  EyeOff,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { api, items, Page, patch, post, remove } from "../lib/api";
import { Member, Person, Project, label } from "../lib/domain";
import { useAuth, useProject } from "../lib/session";
import { useAction, useResource } from "../lib/hooks";
import {
  Badge,
  Button,
  ConfirmDialog,
  Empty,
  ErrorBox,
  Field,
  FormDialog,
  FormField,
  Loading,
  PageHead,
  Panel,
  SearchBox,
  ThemeToggle,
  enumOptions,
  useToast,
} from "./ui";

export function AuthPage({ register = false }: { register?: boolean }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const passwordId = useId();
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  useEffect(() => {
    document.title = `${register ? "Tạo tài khoản" : "Đăng nhập"} · ReqQuality`;
  }, [register]);
  if (user) return <Navigate to="/projects" replace />;
  return (
    <div className="auth-screen">
      <aside className="auth-story">
        <div className="brand">
          <span className="brand-mark">
            <ChevronsLeftRight />
          </span>
          ReqQuality
        </div>
        <div>
          <span className="eyebrow">TỪ YÊU CẦU ĐẾN CHẤT LƯỢNG</span>
          <h1>
            Mọi thay đổi.
            <br />
            Đều có dấu vết.
          </h1>
          <p>
            Kết nối yêu cầu, kiểm thử và lỗi trong một không gian làm việc. Đưa
            ra quyết định từ bằng chứng thực tế.
          </p>
          <div className="auth-flow">
            <span>Yêu cầu</span>
            <ArrowRight size={16} />
            <span>Kiểm thử</span>
            <ArrowRight size={16} />
            <span>Xác minh</span>
          </div>
        </div>
        <span className="text-small">
          Một nơi để cả nhóm cùng nhìn rõ chất lượng.
        </span>
      </aside>
      <main className="auth-form">
        <div className="auth-header-actions">
          <ThemeToggle />
        </div>
        <div>
          <span className="auth-icon">
            <ShieldCheck size={26} />
          </span>
          <h1>{register ? "Tạo tài khoản" : "Chào mừng trở lại"}</h1>
          <p className="muted">
            {register
              ? "Bắt đầu quản lý yêu cầu cùng nhóm của bạn."
              : "Đăng nhập để tiếp tục công việc của bạn."}
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setBusy(true);
              setError(null);
              try {
                const body = Object.fromEntries(data.entries());
                const result = await post<{
                  accessToken: string;
                  user: Person;
                }>(register ? "/auth/register" : "/auth/login", body);
                login(result.accessToken, result.user);
                navigate("/projects");
              } catch (err) {
                setError(err);
              } finally {
                setBusy(false);
              }
            }}
          >
            <ErrorBox error={error} />
            {register && (
              <Field label="Họ và tên">
                <input
                  name="fullName"
                  required
                  autoComplete="name"
                  placeholder="Tên của bạn"
                />
              </Field>
            )}
            <Field label="Email">
              <input
                name="email"
                required
                type="email"
                autoComplete="email"
                placeholder="ban@congty.com"
              />
            </Field>
            <div className="field">
              <label htmlFor={passwordId}>Mật khẩu</label>
              <div className="password-input">
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={register ? 10 : undefined}
                  autoComplete={register ? "new-password" : "current-password"}
                  placeholder="Nhập mật khẩu"
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {register && <small>Ít nhất 10 ký tự.</small>}
            </div>
            <Button kind="primary" type="submit" disabled={busy}>
              {busy ? "Đang xử lý…" : register ? "Tạo tài khoản" : "Đăng nhập"}
              <ArrowRight size={16} />
            </Button>
          </form>
          <p className="text-small muted auth-switch">
            {register ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Đăng nhập" : "Tạo tài khoản"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
const projectFields: FormField[] = [
  { name: "name", label: "Tên dự án", required: true },
  {
    name: "key",
    label: "Mã dự án",
    required: true,
    hint: "Chữ in hoa và số, ví dụ ECOMM.",
  },
  { name: "description", label: "Mô tả", type: "textarea" },
  { name: "startDate", label: "Ngày bắt đầu", type: "date" },
  { name: "targetDate", label: "Ngày dự kiến hoàn tất", type: "date" },
];
export function ProjectsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const [create, setCreate] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => {
    document.title = "Dự án của bạn · ReqQuality";
  }, []);
  const result = useQuery({
    queryKey: ["projects", search],
    queryFn: () =>
      api<Page<Project>>(
        `/projects?pageSize=100&search=${encodeURIComponent(search)}`,
      ),
  });
  return (
    <div className="projects-screen">
      <header>
        <Link className="brand" to="/projects">
          <span className="brand-mark">
            <ChevronsLeftRight />
          </span>
          ReqQuality
        </Link>
        <div className="actions">
          <ThemeToggle />
          <span className="muted">{user?.fullName}</span>
          <Button onClick={logout}>Đăng xuất</Button>
        </div>
      </header>
      <main id="main-content">
        <PageHead
          eyebrow="KHÔNG GIAN LÀM VIỆC"
          title="Dự án của bạn"
          description="Tiếp tục công việc, cùng nhóm kiểm soát yêu cầu và chất lượng."
          actions={
            <Button kind="primary" onClick={() => setCreate(true)}>
              <Plus size={17} />
              Tạo dự án
            </Button>
          }
        />
        <div className="toolbar">
          <SearchBox value={search} onChange={setSearch} />
        </div>
        <ErrorBox error={result.error} retry={() => result.refetch()} />
        {result.isPending ? (
          <Loading />
        ) : items(result.data).length === 0 ? (
          <Empty title="Chưa có dự án">
            Tạo dự án đầu tiên hoặc nhờ quản lý thêm bạn vào nhóm.
          </Empty>
        ) : (
          <div className="project-grid">
            {items(result.data).map((project) => (
              <Link
                className="project-card"
                key={project.id}
                to={`/projects/${project.id}/overview`}
              >
                <div className="project-card-top">
                  <span className="project-avatar">
                    {project.key.slice(0, 2)}
                  </span>
                  <Badge value={project.status} />
                </div>
                <span className="mono muted text-small">{project.key}</span>
                <h2>{project.name}</h2>
                <p>{project.description || "Chưa thêm mô tả cho dự án."}</p>
                <div className="project-card-footer">
                  <span>
                    <Users size={14} />
                    {label(project.role)}
                  </span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      {create && (
        <FormDialog
          title="Tạo dự án mới"
          fields={projectFields}
          onClose={() => setCreate(false)}
          submitLabel="Tạo dự án"
          successMessage="Đã tạo dự án mới."
          onSubmit={async (v) => {
            const data = await post<Project>("/projects", {
              ...v,
              key: String(v.key).toUpperCase(),
              startDate: v.startDate || undefined,
              targetDate: v.targetDate || undefined,
            });
            await cache.invalidateQueries();
            navigate(`/projects/${data.id}/overview`);
          }}
        />
      )}
    </div>
  );
}
export function MembersPage() {
  const project = useProject();
  const notify = useToast();
  const editable =
    project.role === "PROJECT_MANAGER" && project.status !== "ARCHIVED";
  const [editing, setEditing] = useState<Member | "new" | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const result = useResource<Member>("members", { pageSize: 100 });
  const mutation = useAction(
    async (data: { id: string; role?: string; email?: string }) =>
      data.id === "new"
        ? post(`/projects/${project.id}/members`, {
            email: data.email,
            role: data.role,
          })
        : data.role
          ? patch(`/projects/${project.id}/members/${data.id}`, {
              role: data.role,
            })
          : remove(`/projects/${project.id}/members/${data.id}`),
  );
  return (
    <>
      <PageHead
        eyebrow="NHÓM DỰ ÁN"
        title="Thành viên"
        description="Vai trò và quyền truy cập được quản lý riêng trong từng dự án."
        actions={
          editable && (
            <Button kind="primary" onClick={() => setEditing("new")}>
              <Plus size={16} />
              Thêm thành viên
            </Button>
          )
        }
      />
      <ErrorBox
        error={result.error || mutation.error}
        retry={() => result.refetch()}
      />
      {result.isPending ? (
        <Loading />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Thành viên</th>
                <th>Email</th>
                <th>Vai trò trong dự án</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items(result.data).map((member) => (
                <tr key={member.id}>
                  <td>
                    <span className="person-name">
                      <span className="avatar">{member.user.fullName[0]}</span>
                      {member.user.fullName}
                    </span>
                  </td>
                  <td>{member.user.email}</td>
                  <td>
                    <Badge value={member.role} />
                  </td>
                  <td>
                    <div className="actions">
                      {editable && (
                        <>
                          <Button onClick={() => setEditing(member)}>
                            Đổi vai trò
                          </Button>
                          <Button
                            kind="ghost"
                            disabled={mutation.isPending}
                            onClick={() => setRemoving(member)}
                          >
                            Gỡ
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <FormDialog
          title={
            editing === "new"
              ? "Thêm thành viên đã có tài khoản"
              : "Đổi vai trò"
          }
          fields={[
            ...(editing === "new"
              ? [
                  {
                    name: "email",
                    label: "Email tài khoản",
                    type: "email" as const,
                    required: true,
                  },
                ]
              : []),
            {
              name: "role",
              label: "Vai trò",
              type: "select",
              options: enumOptions(["PROJECT_MANAGER", "DEVELOPER", "TESTER"]),
              required: true,
            },
          ]}
          initial={{ role: editing === "new" ? "DEVELOPER" : editing.role }}
          onClose={() => setEditing(null)}
          successMessage={
            editing === "new"
              ? "Đã thêm thành viên vào dự án."
              : "Đã cập nhật vai trò thành viên."
          }
          onSubmit={(v) =>
            mutation.mutateAsync({
              id: editing === "new" ? "new" : editing.id,
              role: String(v.role),
              email: String(v.email || ""),
            })
          }
        />
      )}
      {removing && (
        <ConfirmDialog
          title="Gỡ thành viên khỏi dự án?"
          message={`Gỡ ${removing.user.fullName} khỏi dự án?`}
          confirmLabel="Gỡ thành viên"
          tone="danger"
          busy={mutation.isPending}
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const target = removing;
            setRemoving(null);
            mutation.mutate(
              { id: target.id },
              {
                onSuccess: () => notify("Đã gỡ thành viên khỏi dự án."),
              },
            );
          }}
        />
      )}
    </>
  );
}
export function SettingsPage() {
  const project = useProject();
  const [edit, setEdit] = useState(false);
  const editable = project.role === "PROJECT_MANAGER";
  const mutation = useAction((body: unknown) =>
    patch(`/projects/${project.id}`, body),
  );
  return (
    <>
      <PageHead
        eyebrow="THIẾT LẬP"
        title="Thông tin dự án"
        description="Cập nhật bối cảnh và trạng thái làm việc của nhóm."
        actions={
          editable && (
            <Button kind="primary" onClick={() => setEdit(true)}>
              Chỉnh sửa
            </Button>
          )
        }
      />
      <Panel title={project.name}>
        <dl className="detail-grid">
          <div>
            <dt>Mã dự án</dt>
            <dd className="mono">{project.key}</dd>
          </div>
          <div>
            <dt>Trạng thái</dt>
            <dd>
              <Badge value={project.status} />
            </dd>
          </div>
          <div>
            <dt>Bắt đầu</dt>
            <dd>{project.startDate?.slice(0, 10) || "Chưa đặt"}</dd>
          </div>
          <div>
            <dt>Mục tiêu</dt>
            <dd>{project.targetDate?.slice(0, 10) || "Chưa đặt"}</dd>
          </div>
        </dl>
        <p className="prose">{project.description || "Chưa thêm mô tả."}</p>
      </Panel>
      {edit && (
        <FormDialog
          title="Chỉnh sửa dự án"
          fields={[
            ...projectFields.filter((f) => f.name !== "key"),
            {
              name: "status",
              label: "Trạng thái",
              type: "select",
              options: enumOptions([
                "PLANNING",
                "ACTIVE",
                "COMPLETED",
                "ARCHIVED",
              ]),
              required: true,
            },
          ]}
          initial={{
            name: project.name,
            description: project.description || "",
            status: project.status,
            startDate: project.startDate?.slice(0, 10) || "",
            targetDate: project.targetDate?.slice(0, 10) || "",
          }}
          onClose={() => setEdit(false)}
          successMessage="Đã cập nhật thông tin dự án."
          onSubmit={(v) =>
            mutation.mutateAsync({
              ...v,
              startDate: v.startDate || null,
              targetDate: v.targetDate || null,
            })
          }
        />
      )}
    </>
  );
}
