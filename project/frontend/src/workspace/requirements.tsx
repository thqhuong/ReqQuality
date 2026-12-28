import { useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, FileDiff, GitBranch, Plus } from "lucide-react";
import { api, items, patch, post, remove } from "../lib/api";
import {
  Member,
  Requirement,
  TestCase,
  Version,
  date,
  label,
  priorities,
  requirementStatuses,
  requirementTypes,
} from "../lib/domain";
import { useAction, useDetail, useOptions, useResource } from "../lib/hooks";
import { useProject } from "../lib/session";
import { ExportButton } from "./export";
import {
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  Empty,
  ErrorBox,
  FormDialog,
  FormField,
  Loading,
  Notice,
  PageHead,
  Pagination,
  Panel,
  ProgressSummary,
  QuickFilterBar,
  SearchBox,
  Select,
  enumOptions,
  useToast,
} from "./ui";

const snapshotFields = [
  { key: "title", title: "Tiêu đề" },
  { key: "description", title: "Mô tả" },
  { key: "acceptanceCriteria", title: "Tiêu chí chấp nhận" },
  { key: "type", title: "Loại yêu cầu" },
  { key: "priority", title: "Ưu tiên" },
  { key: "storyPoints", title: "Story points" },
] as const;
function snapshotValue(version: Version | undefined, key: (typeof snapshotFields)[number]["key"]) {
  if (key === "type" || key === "priority") return label(version?.[key]);
  const value = version?.[key];
  return value === "" ? "—" : value ?? "—";
}

function RequirementEditor({
  requirement: initialRequirement,
  onClose,
}: {
  requirement?: Requirement;
  onClose: () => void;
}) {
  const [requirement] = useState(initialRequirement);
  const project = useProject();
  const members = useOptions<Member>("members");
  const action = useAction((body: unknown) =>
    requirement
      ? patch(`/projects/${project.id}/requirements/${requirement.id}`, body)
      : post(`/projects/${project.id}/requirements`, body),
  );
  const fields: FormField[] = [
    { name: "title", label: "Tiêu đề yêu cầu", required: true },
    {
      name: "type",
      label: "Loại yêu cầu",
      type: "select",
      options: enumOptions(requirementTypes),
      required: true,
    },
    {
      name: "priority",
      label: "Độ ưu tiên",
      type: "select",
      options: enumOptions(priorities),
      required: true,
    },
    {
      name: "description",
      label: "Mô tả chi tiết",
      type: "textarea",
      required: true,
    },
    {
      name: "acceptanceCriteria",
      label: "Tiêu chí chấp nhận",
      type: "textarea",
      hint: "Mô tả điều kiện cụ thể để xác nhận yêu cầu đã được đáp ứng.",
    },
    { name: "storyPoints", label: "Story points", type: "number", min: 0 },
    {
      name: "assignedToId",
      label: "Người phụ trách",
      type: "select",
      options: items(members.data)
        .filter((m) => m.role === "DEVELOPER")
        .map((m) => ({ value: m.userId, label: m.user.fullName })),
    },
    ...(requirement
      ? [
          {
            name: "changeReason",
            label: "Lý do thay đổi",
            type: "textarea" as const,
            required: true,
          },
        ]
      : []),
  ];
  return (
    <FormDialog
      title={requirement ? "Tạo phiên bản nháp mới" : "Thêm yêu cầu"}
      fields={fields}
      initial={
        requirement
          ? {
              title: requirement.title,
              type: requirement.type,
              priority: requirement.priority,
              description: requirement.description,
              acceptanceCriteria: requirement.acceptanceCriteria || "",
              storyPoints: String(requirement.storyPoints || 0),
              assignedToId: requirement.assignedToId || "",
            }
          : { type: "FUNCTIONAL", priority: "MEDIUM", storyPoints: "0" }
      }
      onClose={onClose}
      submitLabel="Lưu bản nháp"
      successMessage={
        requirement ? "Đã lưu phiên bản nháp mới." : "Đã tạo yêu cầu mới."
      }
      onSubmit={(v) =>
        action.mutateAsync({
          ...v,
          storyPoints: Number(v.storyPoints || 0),
          assignedToId: v.assignedToId || (requirement ? null : undefined),
          ...(requirement ? { expectedRevision: requirement.revision } : {}),
        })
      }
    >
      {requirement && (
        <Notice>
          Lưu bản nháp giữ nguyên baseline đã duyệt. Chỉ khi phê duyệt phiên bản
          mới, các liên kết kiểm thử mới chuyển sang cần rà soát.
        </Notice>
      )}
    </FormDialog>
  );
}
export function RequirementsPage() {
  const project = useProject();
  const editable = project.role !== "TESTER" && project.status !== "ARCHIVED";
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);
  const members = useOptions<Member>("members");
  const filters = {
    search: params.get("search") || "",
    type: params.get("type") || "",
    status: params.get("status") || "",
    priority: params.get("priority") || "",
    assigneeId: params.get("assigneeId") || "",
  };
  const filtered = Object.values(filters).some(Boolean);
  const clearFilters = () => setParams((prev) => {
    const next = new URLSearchParams(prev);
    Object.keys(filters).forEach((key) => next.delete(key));
    next.delete("page");
    return next;
  });
  const change = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      value ? next.set(key, value) : next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  const result = useResource<Requirement>("requirements", {
    ...filters,
    page: Number(params.get("page") || 1),
  });
  return (
    <>
      <PageHead
        eyebrow="QUẢN LÝ PHẠM VI"
        title="Yêu cầu & backlog"
        description="Từ ý tưởng đến baseline. Mọi thay đổi được lưu thành phiên bản."
        actions={
          <>
            <ExportButton resource="requirements" filters={filters} />
            {editable && (
              <Button kind="primary" onClick={() => setCreating(true)}>
                <Plus size={16} />
                Thêm yêu cầu
              </Button>
            )}
          </>
        }
      />
      <QuickFilterBar
        label="Lọc nhanh trạng thái yêu cầu"
        items={[
          {
            key: "ALL",
            label: "Tất cả",
            active: !filters.status,
            onClick: () => change("status", ""),
          },
          ...requirementStatuses.map((status) => ({
            key: status,
            label: label(status),
            active: filters.status === status,
            onClick: () => change("status", filters.status === status ? "" : status),
          })),
        ]}
      />
      <div className="toolbar">
        <SearchBox
          value={filters.search}
          onChange={(v) => change("search", v)}
        />
        <Select
          ariaLabel="Lọc loại yêu cầu"
          options={requirementTypes}
          value={filters.type}
          onChange={(v) => change("type", v)}
          placeholder="Mọi loại yêu cầu"
        />
        <Select
          ariaLabel="Lọc trạng thái yêu cầu"
          options={requirementStatuses}
          value={filters.status}
          onChange={(v) => change("status", v)}
          placeholder="Mọi trạng thái"
        />
        <Select
          ariaLabel="Lọc ưu tiên yêu cầu"
          options={priorities}
          value={filters.priority}
          onChange={(v) => change("priority", v)}
          placeholder="Mọi độ ưu tiên"
        />
        <select
          aria-label="Lọc người phụ trách"
          value={filters.assigneeId}
          onChange={(e) => change("assigneeId", e.target.value)}
        >
          <option value="">Mọi người phụ trách</option>
          {filters.assigneeId && !items(members.data).some((m) => m.userId === filters.assigneeId) && (
            <option value={filters.assigneeId}>Người phụ trách đã chọn</option>
          )}
          {items(members.data).map((m) => (
            <option key={m.userId} value={m.userId}>{m.user.fullName}</option>
          ))}
        </select>
        {filtered && <Button onClick={clearFilters}>Xóa bộ lọc</Button>}
      </div>
      <ErrorBox error={members.error} retry={() => members.refetch()} />
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      {result.isPending ? (
        <Loading />
      ) : !items(result.data).length ? (
        <Empty title="Không tìm thấy yêu cầu" />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã yêu cầu</th>
                <th>Nội dung</th>
                <th>Loại</th>
                <th>Ưu tiên</th>
                <th>Trạng thái</th>
                <th>Baseline</th>
                <th>Người phụ trách</th>
              </tr>
            </thead>
            <tbody>
              {items(result.data).map((req) => (
                <tr key={req.id}>
                  <td>
                    <Link
                      className="mono"
                      to={req.id}
                      state={{ listQuery: params.toString() }}
                    >
                      {req.reqCode}
                    </Link>
                  </td>
                  <td className="wide-cell">
                    <Link
                      className="entity-title"
                      to={req.id}
                      state={{ listQuery: params.toString() }}
                    >
                      {req.title}
                    </Link>
                    <span className="cell-sub">
                      Bản làm việc {req.currentVersion}
                      {req.type === "USER_STORY"
                        ? ` · ${req.storyPoints || 0} SP`
                        : ""}
                    </span>
                  </td>
                  <td>{label(req.type)}</td>
                  <td>
                    <Badge value={req.priority} />
                  </td>
                  <td>
                    <Badge value={req.status} />
                  </td>
                  <td className="mono">
                    {req.approvedVersion?.versionNumber || "Chưa duyệt"}
                  </td>
                  <td>{req.assignedTo?.fullName || "Chưa phân công"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            data={result.data}
            onPage={(p) => change("page", String(p))}
          />
        </div>
      )}
      {creating && <RequirementEditor onClose={() => setCreating(false)} />}
    </>
  );
}
export function RequirementDetail() {
  const { id } = useParams();
  const project = useProject();
  const location = useLocation();
  const notify = useToast();
  const result = useDetail<Requirement>("requirements", id);
  const versions = useQuery({
    queryKey: ["project", project.id, "requirements", id, "versions"],
    queryFn: () =>
      api<Version[]>(`/projects/${project.id}/requirements/${id}/versions`),
  });
  const cases = useOptions<TestCase>("test-cases");
  const [editing, setEditing] = useState(false);
  const [linking, setLinking] = useState(false);
  const [diff, setDiff] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    tone?: "primary" | "danger";
    path: string;
    body?: unknown;
    method?: string;
    successMessage: string;
  } | null>(null);
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");
  const action = useAction(
    (data: { path: string; body?: unknown; method?: string }) =>
      data.method === "DELETE"
        ? remove(`/projects/${project.id}/${data.path}`)
        : post(`/projects/${project.id}/${data.path}`, data.body || {}),
  );
  const req = result.data;
  if (result.isPending) return <Loading />;
  if (!req)
    return <ErrorBox error={result.error} retry={() => result.refetch()} />;
  const editable =
    (project.role === "PROJECT_MANAGER" ||
      (project.role === "DEVELOPER" && req.status === "DRAFT")) &&
    project.status !== "ARCHIVED" &&
    req.status !== "DEPRECATED";
  const qa =
    project.role === "TESTER" &&
    project.status !== "ARCHIVED" &&
    req.status !== "DEPRECATED";
  const snapshots = versions.data || [];
  const left =
    snapshots.find((v) => v.id === leftId) ||
    req.approvedVersion ||
    snapshots[1];
  const right = snapshots.find((v) => v.id === rightId) || snapshots[0];
  const links = req.testCaseLinks || req.links || [];
  const validLinks = links.filter((l) => l.status === "VALID").length;
  const suspectLinks = links.length - validLinks;
  const readinessRate = links.length ? (validLinks / links.length) * 100 : null;
  const readinessHint = !req.approvedVersionId
    ? "Phê duyệt baseline trước khi liên kết ca kiểm thử."
    : !links.length
      ? "Chưa có ca kiểm thử liên kết cho baseline này."
      : suspectLinks > 0
        ? `${suspectLinks} liên kết cần rà soát theo baseline mới.`
        : "Toàn bộ liên kết hiện tại khớp baseline đã duyệt.";
  return (
    <>
      <Link
        className="back-link"
        to={`/projects/${project.id}/requirements${location.state?.listQuery ? `?${location.state.listQuery}` : ""}`}
      >
        <ArrowLeft size={15} />
        Yêu cầu & backlog
      </Link>
      <PageHead
        eyebrow={req.reqCode}
        title={req.title}
        description={`Bản làm việc ${req.currentVersion} · Baseline ${req.approvedVersion?.versionNumber || "chưa phê duyệt"}`}
        actions={
          <>
            {editable && (
              <Button onClick={() => setEditing(true)}>Chỉnh sửa</Button>
            )}
            {editable && req.status === "DRAFT" && (
              <Button
                kind="primary"
                disabled={action.isPending}
                onClick={() =>
                  action.mutate(
                    {
                      path: `requirements/${id}/submit`,
                      body: { expectedRevision: req.revision },
                    },
                    { onSuccess: () => notify("Đã gửi yêu cầu chờ phê duyệt.") },
                  )
                }
              >
                Gửi duyệt
              </Button>
            )}
            {project.role === "PROJECT_MANAGER" &&
              project.status !== "ARCHIVED" &&
              req.status === "UNDER_REVIEW" && (
                <Button
                  kind="primary"
                  disabled={action.isPending}
                  onClick={() =>
                    setConfirmAction({
                      title: "Phê duyệt baseline mới?",
                      message:
                        "Phê duyệt baseline mới? Các ca kiểm thử liên quan sẽ cần rà soát.",
                      confirmLabel: "Phê duyệt",
                      tone: "primary",
                      path: `requirements/${id}/approve`,
                      body: { expectedRevision: req.revision },
                      successMessage: "Đã phê duyệt baseline mới.",
                    })
                  }
                >
                  <Check size={16} />
                  Phê duyệt baseline
                </Button>
              )}
          </>
        }
      />
      <ErrorBox error={action.error} />
      {req.approvedVersionId &&
        req.currentVersionRecord?.id !== req.approvedVersionId && (
          <Notice>
            Đang có thay đổi chưa được duyệt. Baseline{" "}
            {req.approvedVersion?.versionNumber} vẫn là căn cứ kiểm thử hiện
            hành.
          </Notice>
        )}
      <div className="detail-layout">
        <div className="stack">
          <Panel title="Nội dung yêu cầu">
            <p className="prose">{req.description}</p>
            <h3>Tiêu chí chấp nhận</h3>
            <p className="prose criteria">
              {req.acceptanceCriteria || "Chưa có tiêu chí chấp nhận."}
            </p>
          </Panel>
          <Panel
            title={`Ca kiểm thử liên kết (${links.length})`}
            action={
              qa &&
              req.approvedVersionId && (
                <Button onClick={() => setLinking(true)}>
                  <Plus size={15} />
                  Liên kết
                </Button>
              )
            }
          >
            {!links.length ? (
              <Empty title="Yêu cầu chưa được bao phủ">
                Phê duyệt baseline rồi liên kết với ca kiểm thử để bắt đầu kiểm
                chứng.
              </Empty>
            ) : (
              links.map((link) => (
                <div className="linked-row" key={link.id}>
                  <div>
                    <Link
                      className="mono"
                      to={`/projects/${project.id}/test-cases/${link.testCaseId || link.testCase?.id}`}
                    >
                      {link.testCase?.testCode}
                    </Link>
                    <p>{link.testCase?.title}</p>
                    <span className="cell-sub">
                      Đã rà soát: {link.reviewedVersion?.versionNumber || "—"}
                    </span>
                    {link.reviewReason && (
                      <p className="text-small warning-text">
                        {link.reviewReason}
                      </p>
                    )}
                  </div>
                  <div className="actions">
                    <Badge value={link.status} />
                    {qa && link.status !== "VALID" && (
                      <Button
                        disabled={action.isPending}
                        onClick={() =>
                          action.mutate(
                            {
                              path: `links/${link.id}/review`,
                              body: {
                                requirementVersionId: req.approvedVersionId,
                              },
                            },
                            {
                              onSuccess: () =>
                                notify("Đã xác nhận rà soát liên kết."),
                            },
                          )
                        }
                      >
                        Xác nhận rà soát
                      </Button>
                    )}
                    {qa && (
                      <Button
                        kind="ghost"
                        aria-label="Gỡ liên kết"
                        disabled={action.isPending}
                        onClick={() =>
                          setConfirmAction({
                            title: "Gỡ liên kết ca kiểm thử?",
                            message:
                              "Gỡ liên kết hiện tại? Lịch sử thực thi vẫn được giữ lại.",
                            confirmLabel: "Gỡ liên kết",
                            tone: "danger",
                            path: `links/${link.id}`,
                            method: "DELETE",
                            successMessage: "Đã gỡ liên kết.",
                          })
                        }
                      >
                        Gỡ
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </Panel>
          <Panel
            title="Lịch sử phiên bản"
            action={
              snapshots.length > 1 && (
                <Button onClick={() => setDiff(true)}>
                  <FileDiff size={15} />
                  So sánh
                </Button>
              )
            }
          >
            <ErrorBox error={versions.error} retry={() => versions.refetch()} />
            {snapshots.map((version) => (
              <div className="timeline-item" key={version.id}>
                <GitBranch size={16} />
                <div>
                  <strong className="mono">{version.versionNumber}</strong>{" "}
                  <Badge value={version.reviewStatus} />
                  {version.id === req.currentVersionRecord?.id && <span className="chip">Bản làm việc</span>}
                  {version.id === req.approvedVersionId && <span className="chip">Baseline hiện hành</span>}
                  <p>{version.changeReason || "Phiên bản đầu tiên"}</p>
                  <span className="cell-sub">
                    {date(version.createdAt)} ·{" "}
                    {version.modifiedBy?.fullName || "Đã ghi nhận"}
                  </span>
                  <details>
                    <summary>Xem nội dung snapshot</summary>
                    {snapshotFields.map(({ key, title }) => (
                      <section key={key}>
                        <h3>{title}</h3>
                        <p className={key === "acceptanceCriteria" ? "prose criteria" : "prose"}>
                          {snapshotValue(version, key)}
                        </p>
                      </section>
                    ))}
                  </details>
                </div>
              </div>
            ))}
          </Panel>
        </div>
        <aside className="stack detail-aside-sticky">
          <Panel title="Thuộc tính">
            <dl className="meta-list">
              <dt>Trạng thái</dt>
              <dd>
                <Badge value={req.status} />
              </dd>
              <dt>Loại yêu cầu</dt>
              <dd>{label(req.type)}</dd>
              <dt>Ưu tiên</dt>
              <dd>
                <Badge value={req.priority} />
              </dd>
              <dt>Người phụ trách</dt>
              <dd>{req.assignedTo?.fullName || "Chưa phân công"}</dd>
              <dt>Story points</dt>
              <dd>{req.storyPoints || 0}</dd>
            </dl>
          </Panel>
          <Panel title="Sẵn sàng kiểm chứng">
            <ProgressSummary
              label="Liên kết hợp lệ"
              value={readinessRate}
              detail={
                links.length ? `${validLinks}/${links.length} hợp lệ` : undefined
              }
              hint={readinessHint}
              tone={suspectLinks > 0 ? "amber" : "emerald"}
            />
          </Panel>
          <Panel title="Thay đổi có kiểm soát">
            <p className="muted text-small">
              Mỗi lần lưu tạo một snapshot mới. Test chỉ xác minh baseline đã
              duyệt; việc chạy test không tự gỡ cờ cần rà soát.
            </p>
            {project.role === "PROJECT_MANAGER" && editable && (
              <Button
                kind="danger"
                disabled={action.isPending}
                onClick={() =>
                  setConfirmAction({
                    title: "Ngừng sử dụng yêu cầu?",
                    message:
                      "Ngừng sử dụng yêu cầu này? Lịch sử sẽ được giữ lại.",
                    confirmLabel: "Ngừng sử dụng",
                    tone: "danger",
                    path: `requirements/${id}/archive`,
                    body: { expectedRevision: req.revision },
                    successMessage: "Đã ngừng sử dụng yêu cầu.",
                  })
                }
              >
                Ngừng sử dụng
              </Button>
            )}
          </Panel>
        </aside>
      </div>
      {editing && (
        <RequirementEditor
          requirement={req}
          onClose={() => setEditing(false)}
        />
      )}
      {linking && (
        <FormDialog
          title="Liên kết ca kiểm thử"
          fields={[
            {
              name: "testCaseId",
              label: "Ca kiểm thử",
              type: "select",
              required: true,
              emptyMessage: "Chưa có ca kiểm thử hoạt động để liên kết.",
              options: items(cases.data)
                .filter((tc) => tc.status !== "DEPRECATED")
                .map((tc) => ({
                  value: tc.id,
                  label: `${tc.testCode} · ${tc.title}`,
                })),
            },
          ]}
          onClose={() => setLinking(false)}
          successMessage="Đã liên kết ca kiểm thử với baseline."
          onSubmit={(v) =>
            action.mutateAsync({
              path: "links",
              body: { requirementId: id, testCaseId: v.testCaseId },
            })
          }
        >
          <Notice>
            Liên kết sẽ sử dụng baseline {req.approvedVersion?.versionNumber}{" "}
            hiện hành.
          </Notice>
        </FormDialog>
      )}
      {diff && (
        <Dialog title="So sánh phiên bản" wide onClose={() => setDiff(false)}>
          <div className="dialog-body">
            <div className="diff-grid">
              {[left, right].map((version, index) => (
                <div key={index}>
                  <select
                    aria-label={index ? "Phiên bản sau" : "Phiên bản trước"}
                    value={version?.id || ""}
                    onChange={(e) =>
                      index
                        ? setRightId(e.target.value)
                        : setLeftId(e.target.value)
                    }
                  >
                    {snapshots.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.versionNumber} · {label(v.reviewStatus)}
                      </option>
                    ))}
                  </select>
                  {snapshotFields.map(({ key, title }) => (
                    <section
                      className={
                        left?.[key] !== right?.[key]
                          ? "diff-changed"
                          : "diff-unchanged"
                      }
                      key={key}
                    >
                      <h3>{title}</h3>
                      <p className="prose">{snapshotValue(version, key)}</p>
                    </section>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Dialog>
      )}
      {confirmAction && (
        <ConfirmDialog
          title={confirmAction.title}
          message={confirmAction.message}
          confirmLabel={confirmAction.confirmLabel}
          tone={confirmAction.tone}
          busy={action.isPending}
          onCancel={() => setConfirmAction(null)}
          onConfirm={() => {
            const pending = confirmAction;
            setConfirmAction(null);
            action.mutate(
              {
                path: pending.path,
                body: pending.body,
                method: pending.method,
              },
              {
                onSuccess: () => notify(pending.successMessage),
              },
            );
          }}
        />
      )}
    </>
  );
}
