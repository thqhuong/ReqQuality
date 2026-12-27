import { useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { items, post } from "../lib/api";
import {
  Defect,
  Execution,
  Member,
  Requirement,
  TestCase,
  date,
  defectSeverities,
  defectSources,
  defectStatuses,
  priorities,
} from "../lib/domain";
import { useAction, useDetail, useOptions, useResource } from "../lib/hooks";
import { useAuth, useProject } from "../lib/session";
import {
  Badge,
  Button,
  Empty,
  ErrorBox,
  FormDialog,
  FormField,
  Loading,
  Notice,
  PageHead,
  Pagination,
  Panel,
  QuickFilterBar,
  SearchBox,
  Select,
  Values,
  enumOptions,
  useToast,
} from "./ui";
import { executionFields } from "./testing";
import { ExportButton } from "./export";

function CreateDefect({
  executionId,
  onClose,
}: {
  executionId?: string;
  onClose: () => void;
}) {
  const project = useProject();
  const navigate = useNavigate();
  const createdId = useRef<string | null>(null);
  const reqs = useOptions<Requirement>("requirements");
  const execution = useDetail<Execution>("executions", executionId);
  const mutation = useAction((v: Values) =>
    post<Defect>(`/projects/${project.id}/defects`, {
      ...v,
      source: executionId ? "EXECUTION" : "MANUAL",
      ...(executionId
        ? { testExecutionId: executionId }
        : { requirementVersionIds: v.requirementVersionIds || [] }),
    }),
  );
  if (executionId && execution.isPending) return <Loading />;
  const fields: FormField[] = [
    { name: "title", label: "Tiêu đề lỗi", required: true },
    {
      name: "description",
      label: "Mô tả / kết quả thực tế",
      type: "textarea",
      required: true,
    },
    {
      name: "stepsToReproduce",
      label: "Các bước tái hiện",
      type: "textarea",
      required: true,
    },
    {
      name: "severity",
      label: "Mức độ nghiêm trọng",
      type: "select",
      options: enumOptions([
        "BLOCKER",
        "CRITICAL",
        "MAJOR",
        "MINOR",
        "TRIVIAL",
      ]),
      required: true,
    },
    {
      name: "priority",
      label: "Độ ưu tiên",
      type: "select",
      options: enumOptions(priorities),
      required: true,
    },
    ...(!executionId
      ? [
          {
            name: "requirementVersionIds",
            label: "Baseline yêu cầu liên quan",
            type: "multiselect" as const,
            required: true,
            emptyMessage: "Chưa có yêu cầu đã duyệt baseline để liên kết.",
            options: items(reqs.data)
              .filter((r) => r.approvedVersionId && r.status !== "DEPRECATED")
              .map((r) => ({
                value: r.approvedVersionId!,
                label: `${r.reqCode} · ${r.approvedVersion?.versionNumber} · ${r.title}`,
              })),
            hint: "Chọn ít nhất một yêu cầu đã duyệt baseline.",
          },
        ]
      : []),
  ];
  const source = execution.data;
  return (
    <FormDialog
      title={
        executionId ? "Ghi nhận lỗi từ lượt kiểm thử" : "Ghi nhận lỗi thủ công"
      }
      fields={fields}
      initial={{
        title: source
          ? `Lỗi: ${source.testCase?.title || source.testCaseSnapshot?.title || ""}`
          : "",
        description: source?.actualResult || "",
        stepsToReproduce:
          source?.testCaseSnapshot?.testSteps
            ?.map((s, i) => `${i + 1}. ${s.action}`)
            .join("\n") || "",
        severity: "MAJOR",
        priority: "MEDIUM",
        ...(!executionId ? { requirementVersionIds: [] } : {}),
      }}
      onClose={() => {
        if (createdId.current)
          navigate(`/projects/${project.id}/defects/${createdId.current}`);
        else onClose();
      }}
      submitLabel="Tạo lỗi"
      successMessage="Đã ghi nhận lỗi mới."
      onSubmit={async (v) => {
        const created = (await mutation.mutateAsync(v)) as Defect;
        createdId.current = created.id;
      }}
    >
      <ErrorBox error={execution.error || reqs.error} />
      {executionId ? (
        <Notice>
          Nguồn lỗi được cố định theo lượt chạy {source?.testCase?.testCode}{" "}
          ngày {date(source?.executedAt)}. Các phiên bản yêu cầu được lưu cùng
          lỗi.
        </Notice>
      ) : (
        <Notice>
          Lỗi thủ công liên kết trực tiếp tới baseline. Liên kết này không được
          tính là ca kiểm thử bao phủ yêu cầu.
        </Notice>
      )}
    </FormDialog>
  );
}
export function DefectsPage() {
  const project = useProject();
  const [params, setParams] = useSearchParams();
  const [manual, setManual] = useState(false);
  const { user } = useAuth();
  const filters = {
    search: params.get("search") || "",
    status: params.get("status") || "",
    severity: params.get("severity") || "",
    priority: params.get("priority") || "",
    source: params.get("source") || "",
    mine: params.has("mine") ? "1" : "",
  };
  const filtered = Object.values(filters).some(Boolean);
  const result = useResource<Defect>("defects", {
    search: filters.search,
    status: filters.status,
    severity: filters.severity,
    priority: filters.priority,
    source: filters.source,
    assigneeId: filters.mine ? user?.id : "",
    page: Number(params.get("page") || 1),
  });
  const change = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      value ? next.set(key, value) : next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  const clearFilters = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.keys(filters).forEach((key) => next.delete(key));
      next.delete("page");
      return next;
    });
  const editable = project.role === "TESTER" && project.status !== "ARCHIVED";
  const executionId = params.get("createFrom") || undefined;
  return (
    <>
      <PageHead
        eyebrow="QUẢN LÝ CHẤT LƯỢNG"
        title="Theo dõi lỗi"
        description="Từ phát hiện, phân công, xử lý đến kiểm tra lại bằng bằng chứng mới."
        actions={
          <>
            <ExportButton
              resource="defects"
              filters={{
                search: filters.search,
                status: filters.status,
                severity: filters.severity || undefined,
                priority: filters.priority || undefined,
                source: filters.source || undefined,
                assigneeId: filters.mine ? user?.id : undefined,
              }}
            />
            {editable && (
              <Button kind="primary" onClick={() => setManual(true)}>
                <Plus size={16} />
                Ghi nhận lỗi
              </Button>
            )}
          </>
        }
      />
      <QuickFilterBar
        label="Lọc nhanh trạng thái lỗi"
        items={[
          ["", "Tất cả"],
          ["NEW", "Mới"],
          ["ASSIGNED", "Đã phân công"],
          ["IN_PROGRESS", "Đang xử lý"],
          ["RESOLVED", "Đã sửa"],
          ["RETEST", "Chờ kiểm tra"],
          ["REOPENED", "Mở lại"],
          ["CLOSED", "Đã đóng"],
          ["REJECTED", "Từ chối"],
        ].map(([status, title]) => {
          const current = filters.status;
          return {
            key: status || "ALL",
            label: title,
            active: current === status,
            onClick: () =>
              change("status", status && current === status ? "" : status),
          };
        })}
      />
      <div className="toolbar">
        <SearchBox
          value={filters.search}
          onChange={(v) => change("search", v)}
        />
        <Select
          ariaLabel="Trạng thái lỗi"
          options={defectStatuses}
          value={filters.status}
          onChange={(v) => change("status", v)}
          placeholder="Mọi trạng thái"
        />
        <Select
          ariaLabel="Lọc mức độ lỗi"
          options={defectSeverities}
          value={filters.severity}
          onChange={(v) => change("severity", v)}
          placeholder="Mọi mức độ"
        />
        <Select
          ariaLabel="Lọc ưu tiên lỗi"
          options={priorities}
          value={filters.priority}
          onChange={(v) => change("priority", v)}
          placeholder="Mọi độ ưu tiên"
        />
        <Select
          ariaLabel="Lọc nguồn lỗi"
          options={defectSources}
          value={filters.source}
          onChange={(v) => change("source", v)}
          placeholder="Mọi nguồn lỗi"
        />
        <label className="checkbox">
          <input
            type="checkbox"
            checked={Boolean(filters.mine)}
            onChange={(e) => change("mine", e.target.checked ? "1" : "")}
          />
          Được giao cho tôi
        </label>
        {filtered && <Button onClick={clearFilters}>Xóa bộ lọc</Button>}
      </div>
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      {result.isPending ? (
        <Loading />
      ) : !items(result.data).length ? (
        <Empty title="Không có lỗi phù hợp" />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Lỗi</th>
                <th>Mức độ</th>
                <th>Ưu tiên</th>
                <th>Trạng thái</th>
                <th>Người xử lý</th>
                <th>Nguồn</th>
              </tr>
            </thead>
            <tbody>
              {items(result.data).map((d) => (
                <tr key={d.id}>
                  <td className="wide-cell">
                    <Link
                      className="mono"
                      to={d.id}
                      state={{ listQuery: params.toString() }}
                    >
                      {d.defectCode}
                    </Link>
                    <Link
                      className="entity-title"
                      to={d.id}
                      state={{ listQuery: params.toString() }}
                    >
                      {d.title}
                    </Link>
                  </td>
                  <td>
                    <Badge value={d.severity} />
                  </td>
                  <td>
                    <Badge value={d.priority} />
                  </td>
                  <td>
                    <Badge value={d.status} />
                  </td>
                  <td>{d.assignee?.fullName || "Chưa phân công"}</td>
                  <td>
                    {d.source === "MANUAL" ? "Thủ công" : "Lượt kiểm thử"}
                  </td>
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
      {editable && (manual || executionId) && (
        <CreateDefect
          executionId={executionId}
          onClose={() => {
            setManual(false);
            change("createFrom", "");
          }}
        />
      )}
    </>
  );
}
export function DefectDetail() {
  const { id } = useParams();
  const location = useLocation();
  const project = useProject();
  const { user } = useAuth();
  const notify = useToast();
  const result = useDetail<Defect>("defects", id);
  const members = useOptions<Member>("members");
  const cases = useOptions<TestCase>("test-cases");
  const [form, setForm] = useState<
    "assign" | "resolve" | "reject" | "verification" | "retest" | null
  >(null);
  const [formRevision, setFormRevision] = useState(0);
  const action = useAction(
    (input: { command: string; body?: Values; revision?: number }) =>
      post(`/projects/${project.id}/defects/${id}/${input.command}`, {
        ...(input.body || {}),
        expectedRevision: input.revision ?? result.data?.revision,
      }),
  );
  if (result.isPending) return <Loading />;
  const defect = result.data;
  if (!defect)
    return <ErrorBox error={result.error} retry={() => result.refetch()} />;
  const pm =
    project.role === "PROJECT_MANAGER" && project.status !== "ARCHIVED";
  const tester = project.role === "TESTER" && project.status !== "ARCHIVED";
  const developer =
    project.role === "DEVELOPER" &&
    defect.assigneeId === user?.id &&
    project.status !== "ARCHIVED";
  const openForm = (next: NonNullable<typeof form>) => {
    setFormRevision(defect.revision);
    setForm(next);
  };
  const target = items(cases.data).find(
    (tc) => tc.id === defect.verificationTestCaseId,
  );
  const sourceIds =
    defect.requirementVersions?.map(
      (v) => v.requirementVersion.requirementId,
    ) || [];
  const candidates = items(cases.data).filter(
    (tc) =>
      tc.status === "READY" &&
      sourceIds.every((reqId) =>
        tc.requirementLinks?.some(
          (link) =>
            (link.requirementId || link.requirement?.id) === reqId &&
            link.status === "VALID",
        ),
      ),
  );
  const fields: Record<NonNullable<typeof form>, FormField[]> = {
    assign: [
      {
        name: "assigneeId",
        label: "Lập trình viên xử lý",
        type: "select",
        required: true,
        options: items(members.data)
          .filter((m) => m.role === "DEVELOPER")
          .map((m) => ({ value: m.userId, label: m.user.fullName })),
      },
    ],
    resolve: [
      {
        name: "resolutionNotes",
        label: "Nội dung đã sửa và cách kiểm tra",
        type: "textarea",
        required: true,
      },
    ],
    reject: [
      {
        name: "reason",
        label: "Lý do từ chối lỗi",
        type: "textarea",
        required: true,
      },
    ],
    verification: [
      {
        name: "testCaseId",
        label: "Ca kiểm thử xác minh",
        type: "select",
        required: true,
        emptyMessage:
          "Không có ca kiểm thử Sẵn sàng nào bao phủ đầy đủ yêu cầu nguồn với liên kết hợp lệ.",
        options: candidates.map((tc) => ({
          value: tc.id,
          label: `${tc.testCode} · ${tc.title}`,
        })),
      },
      {
        name: "note",
        label: "Căn cứ chọn mục tiêu xác minh",
        type: "textarea",
        required: true,
      },
    ],
    retest: executionFields,
  };
  return (
    <>
      <Link
        className="back-link"
        to={`/projects/${project.id}/defects${location.state?.listQuery ? `?${location.state.listQuery}` : ""}`}
      >
        <ArrowLeft size={15} />
        Theo dõi lỗi
      </Link>
      <PageHead
        eyebrow={defect.defectCode}
        title={defect.title}
        description={`${date(defect.createdAt)} · ${defect.reporter?.fullName || ""}`}
        actions={
          <>
            {pm &&
              ["NEW", "ASSIGNED", "IN_PROGRESS", "REOPENED"].includes(
                defect.status,
              ) && (
                <Button onClick={() => openForm("assign")}>Phân công</Button>
              )}
            {developer && ["ASSIGNED", "REOPENED"].includes(defect.status) && (
              <Button
                kind="primary"
                disabled={action.isPending}
                onClick={() =>
                  action.mutate(
                    { command: "start" },
                    { onSuccess: () => notify("Đã chuyển lỗi sang Đang xử lý.") },
                  )
                }
              >
                Bắt đầu xử lý
              </Button>
            )}
            {developer && defect.status === "IN_PROGRESS" && (
              <Button kind="primary" onClick={() => openForm("resolve")}>
                Đánh dấu đã sửa
              </Button>
            )}
            {tester && ["RESOLVED", "RETEST"].includes(defect.status) && (
              <>
                <Button onClick={() => openForm("verification")}>
                  {defect.verificationTestCaseId
                    ? "Đổi / xác nhận mục tiêu"
                    : "Chọn mục tiêu xác minh"}
                </Button>
                <Button
                  kind="primary"
                  disabled={!defect.verificationTestCaseId}
                  title={
                    !defect.verificationTestCaseId
                      ? "Cần chọn mục tiêu xác minh trước khi kiểm tra lại"
                      : undefined
                  }
                  onClick={() => openForm("retest")}
                >
                  Kiểm tra lại
                </Button>
              </>
            )}
          </>
        }
      />
      <ErrorBox error={action.error} />
      {tester &&
        ["RESOLVED", "RETEST"].includes(defect.status) &&
        !defect.verificationTestCaseId && (
          <Notice>
            Nút “Kiểm tra lại” đang tạm khóa. Hãy chọn mục tiêu xác minh trước
            khi ghi nhận kết quả kiểm tra lại.
          </Notice>
        )}
      <div className="detail-layout">
        <div className="stack">
          <Panel title="Mô tả lỗi">
            <p className="prose">{defect.description}</p>
            <h3>Các bước tái hiện</h3>
            <p className="prose criteria">{defect.stepsToReproduce}</p>
            {defect.resolutionNotes && (
              <>
                <h3>Ghi chú xử lý</h3>
                <p className="prose">{defect.resolutionNotes}</p>
              </>
            )}
          </Panel>
          <Panel title="Nguồn và phiên bản yêu cầu">
            <p className="text-small muted">
              Nguồn phát hiện luôn được giữ nguyên, kể cả khi yêu cầu hoặc ca
              kiểm thử đã thay đổi.
            </p>
            {defect.testExecutionId && (
              <Link
                className="block-link"
                to={`/projects/${project.id}/executions/${defect.testExecutionId}`}
              >
                Xem lượt kiểm thử phát hiện lỗi →
              </Link>
            )}
            {defect.requirementVersions?.map(({ requirementVersion: v }) => (
              <div className="linked-row" key={v.id}>
                <Link
                  to={`/projects/${project.id}/requirements/${v.requirementId}`}
                >
                  {v.title}
                </Link>
                <span className="mono">{v.versionNumber}</span>
              </div>
            ))}
          </Panel>
          <Panel title="Lịch sử xử lý">
            {!defect.history?.length ? (
              <p className="muted">Chưa có thay đổi trạng thái.</p>
            ) : (
              defect.history.map((h) => (
                <div className="timeline-item" key={h.id}>
                  <span className="timeline-dot" />
                  <div>
                    <Badge value={h.toStatus} />
                    <p>{h.note || "Cập nhật trạng thái"}</p>
                    <span className="cell-sub">
                      {date(h.createdAt)} · {h.actor?.fullName || "Đã ghi nhận"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </Panel>
        </div>
        <aside className="stack detail-aside-sticky">
          <Panel title="Thuộc tính">
            <dl className="meta-list">
              <dt>Trạng thái</dt>
              <dd>
                <Badge value={defect.status} />
              </dd>
              <dt>Mức độ</dt>
              <dd>
                <Badge value={defect.severity} />
              </dd>
              <dt>Ưu tiên</dt>
              <dd>
                <Badge value={defect.priority} />
              </dd>
              <dt>Người xử lý</dt>
              <dd>{defect.assignee?.fullName || "Chưa phân công"}</dd>
              <dt>Nguồn</dt>
              <dd>
                {defect.source === "MANUAL"
                  ? "Ghi nhận thủ công"
                  : "Lượt kiểm thử thất bại"}
              </dd>
            </dl>
            {pm && defect.status === "NEW" && (
              <Button kind="danger" onClick={() => openForm("reject")}>
                Từ chối lỗi
              </Button>
            )}
          </Panel>
          <Panel title="Mục tiêu xác minh">
            {defect.verificationTestCaseId ? (
              <>
                <Link
                  to={`/projects/${project.id}/test-cases/${defect.verificationTestCaseId}`}
                >
                  {target?.testCode || "Xem ca kiểm thử"} · revision{" "}
                  {defect.verificationTestCaseRevision}
                </Link>
                <p className="text-small muted">{defect.verificationNote}</p>
              </>
            ) : (
              <p className="muted">
                Tester cần chọn và xác nhận lại ca kiểm thử phù hợp sau mỗi lần
                lỗi được đánh dấu đã sửa.
              </p>
            )}
            <p className="text-small muted">
              Kiểm tra lại luôn tạo lượt chạy mới. Đạt → đóng lỗi; không đạt →
              mở lại; bị chặn / bỏ qua → chờ kiểm tra.
            </p>
          </Panel>
        </aside>
      </div>
      {form && (
        <FormDialog
          title={
            {
              assign: "Phân công xử lý lỗi",
              resolve: "Xác nhận đã sửa",
              reject: "Từ chối lỗi",
              verification: "Chọn mục tiêu xác minh",
              retest: "Thực thi kiểm tra lại",
            }[form]
          }
          fields={fields[form]}
          onClose={() => setForm(null)}
          successMessage={
            {
              assign: "Đã phân công xử lý lỗi.",
              resolve: "Đã cập nhật trạng thái Đã sửa.",
              reject: "Đã từ chối lỗi.",
              verification: "Đã cập nhật mục tiêu xác minh.",
              retest: "Đã ghi nhận kết quả kiểm tra lại.",
            }[form]
          }
          splitContent={
            form === "retest" ? (
              <>
                <Notice>
                  Đọc và thực hiện kịch bản dưới đây trước khi ghi nhận kết quả.
                  Kết quả được dùng để quyết định đóng hoặc mở lại lỗi.
                </Notice>
                <h3>{target?.title}</h3>
                <ol className="test-steps">
                  {target?.testSteps.map((s, index) => (
                    <li key={index}>
                      <span>{index + 1}</span>
                      <div>
                        <p>{s.action}</p>
                        {s.expectedResult && (
                          <small>Kỳ vọng: {s.expectedResult}</small>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="prose criteria">
                  Kỳ vọng: {target?.expectedResult}
                </p>
              </>
            ) : undefined
          }
          onSubmit={(v) =>
            action.mutateAsync({
              command: form,
              body: v,
              revision: formRevision,
            })
          }
        >
          {form === "verification" && (
            <Notice>
              Chỉ hiển thị ca Sẵn sàng bao phủ toàn bộ yêu cầu nguồn với liên
              kết đã rà soát. Mục tiêu được chốt theo revision, baseline hiện
              hành và cần xác nhận lại sau mỗi lần sửa lại lỗi.
            </Notice>
          )}
        </FormDialog>
      )}
    </>
  );
}
