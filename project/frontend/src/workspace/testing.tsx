import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { ArrowLeft, Play, Plus } from "lucide-react";
import { items, patch, post } from "../lib/api";
import {
  Execution,
  Plan,
  Requirement,
  TestCase,
  date,
  executionStatuses,
  label,
  priorities,
  testPlanStatuses,
} from "../lib/domain";
import { useAction, useDetail, useOptions, useResource } from "../lib/hooks";
import { useProject } from "../lib/session";
import {
  Badge,
  Button,
  ConfirmDialog,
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
  Values,
  enumOptions,
  useToast,
} from "./ui";

export const executionFields: FormField[] = [
  {
    name: "status",
    label: "Kết quả thực thi",
    type: "select",
    required: true,
    options: enumOptions(["PASSED", "FAILED", "BLOCKED", "SKIPPED"]),
  },
  {
    name: "actualResult",
    label: "Kết quả thực tế",
    type: "textarea",
    required: true,
  },
  {
    name: "environment",
    label: "Môi trường",
    hint: "Ví dụ: staging · Chrome 130 · Windows 11",
  },
  { name: "buildVersion", label: "Phiên bản bản dựng" },
  { name: "executionNotes", label: "Ghi chú / bằng chứng", type: "textarea" },
];
export function parseTestSteps(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [action, ...expected] = line.split("→");
      return {
        action: action.trim(),
        expectedResult: expected.join("→").trim(),
      };
    });
}
function CaseEditor({
  testCase: initialTestCase,
  onClose,
}: {
  testCase?: TestCase;
  onClose: () => void;
}) {
  const [testCase] = useState(initialTestCase);
  const historicalPlans = testCase?.planMemberships?.filter(
    (membership) => membership.testPlan.status === "ARCHIVED",
  ) || [];
  const project = useProject();
  const plans = useOptions<Plan>("test-plans");
  const mutation = useAction((v: Values) => {
    const body = {
      ...v,
      testSteps: parseTestSteps(String(v.testSteps || "")),
      testPlanIds: v.testPlanIds || [],
      ...(testCase ? { expectedRevision: testCase.revision } : {}),
    };
    return testCase
      ? patch(`/projects/${project.id}/test-cases/${testCase.id}`, body)
      : post(`/projects/${project.id}/test-cases`, body);
  });
  return (
    <FormDialog
      title={testCase ? "Chỉnh sửa ca kiểm thử" : "Thêm ca kiểm thử"}
      onClose={onClose}
      successMessage={
        testCase
          ? "Đã cập nhật ca kiểm thử."
          : "Đã thêm ca kiểm thử mới."
      }
      fields={[
        { name: "title", label: "Tên ca kiểm thử", required: true },
        {
          name: "preconditions",
          label: "Điều kiện tiên quyết",
          type: "textarea",
        },
        { name: "testData", label: "Dữ liệu kiểm thử", type: "textarea" },
        {
          name: "testSteps",
          label: "Các bước thực hiện",
          type: "textarea",
          required: true,
          hint: "Mỗi dòng là một bước. Có thể viết: Hành động → Kết quả kỳ vọng của bước.",
        },
        {
          name: "expectedResult",
          label: "Kết quả kỳ vọng tổng thể",
          type: "textarea",
          required: true,
        },
        {
          name: "priority",
          label: "Ưu tiên",
          type: "select",
          options: enumOptions(priorities),
          required: true,
        },
        {
          name: "status",
          label: "Trạng thái",
          type: "select",
          options: enumOptions(["DRAFT", "READY"]),
          required: true,
        },
        {
          name: "testPlanIds",
          label: "Thuộc kế hoạch",
          type: "multiselect",
          emptyMessage: "Chưa có kế hoạch kiểm thử hoạt động.",
          options: items(plans.data)
            .filter((p) => p.status !== "ARCHIVED")
            .map((p) => ({ value: p.id, label: `${p.planCode} · ${p.title}` })),
          hint: "Có thể lọc nhanh và chọn nhiều kế hoạch.",
        },
      ]}
      initial={
        testCase
          ? {
              title: testCase.title,
              preconditions: testCase.preconditions || "",
              testData: testCase.testData || "",
              testSteps: testCase.testSteps
                .map(
                  (s) =>
                    `${s.action}${s.expectedResult ? ` → ${s.expectedResult}` : ""}`,
                )
                .join("\n"),
              expectedResult: testCase.expectedResult,
              priority: testCase.priority,
              status: testCase.status,
              testPlanIds:
                testCase.planMemberships
                  ?.filter((m) => m.testPlan.status !== "ARCHIVED")
                  .map((m) => m.testPlanId) || [],
            }
          : { priority: "MEDIUM", status: "DRAFT", testPlanIds: [] }
      }
      onSubmit={mutation.mutateAsync}
    >
      {historicalPlans.length > 0 && (
        <section>
          <h3>Kế hoạch đã lưu trữ</h3>
          <p className="muted text-small">
            Các liên kết này chỉ đọc và được giữ nguyên cho lịch sử khi lưu.
          </p>
          {historicalPlans.map(({ testPlanId, testPlan }) => (
            <p key={testPlanId}>{testPlan.planCode} · {testPlan.title}</p>
          ))}
        </section>
      )}
      {testCase && (
        <Notice>
          Thay đổi nội dung ca kiểm thử tạo revision mới. Kết quả cũ vẫn được
          lưu trong lịch sử nhưng không chứng minh revision mới.
        </Notice>
      )}
    </FormDialog>
  );
}
function PlanEditor({
  plan: initialPlan,
  onClose,
}: {
  plan?: Plan;
  onClose: () => void;
}) {
  const [plan] = useState(initialPlan);
  const historicalCases = plan?.testCases?.filter(
    (membership) => membership.testCase.status === "DEPRECATED",
  ) || [];
  const project = useProject();
  const cases = useOptions<TestCase>("test-cases");
  const mutation = useAction((v: Values) => {
    const body = {
      ...v,
      startDate: v.startDate || undefined,
      endDate: v.endDate || undefined,
      testCaseIds: v.testCaseIds || [],
      ...(plan ? { expectedRevision: plan.revision } : {}),
    };
    return plan
      ? patch(`/projects/${project.id}/test-plans/${plan.id}`, body)
      : post(`/projects/${project.id}/test-plans`, body);
  });
  return (
    <FormDialog
      title={plan ? "Chỉnh sửa kế hoạch" : "Tạo kế hoạch kiểm thử"}
      onClose={onClose}
      successMessage={
        plan
          ? "Đã cập nhật kế hoạch kiểm thử."
          : "Đã tạo kế hoạch kiểm thử mới."
      }
      fields={[
        { name: "title", label: "Tên kế hoạch", required: true },
        ...[
          ["description", "Mô tả"],
          ["objectives", "Mục tiêu"],
          ["scope", "Phạm vi"],
          ["entryCriteria", "Điều kiện bắt đầu"],
          ["exitCriteria", "Điều kiện kết thúc"],
          ["environment", "Môi trường"],
        ].map(([name, text]) => ({
          name,
          label: text,
          type: "textarea" as const,
        })),
        { name: "startDate", label: "Ngày bắt đầu", type: "date" },
        { name: "endDate", label: "Ngày kết thúc", type: "date" },
        {
          name: "testCaseIds",
          label: "Ca kiểm thử trong kế hoạch",
          type: "multiselect",
          emptyMessage: "Chưa có ca kiểm thử hoạt động để thêm vào kế hoạch.",
          options: items(cases.data)
            .filter((c) => c.status !== "DEPRECATED")
            .map((c) => ({ value: c.id, label: `${c.testCode} · ${c.title}` })),
          hint: "Có thể lọc nhanh và chọn nhiều ca kiểm thử.",
        },
      ]}
      initial={
        plan
          ? {
              title: plan.title,
              description: plan.description || "",
              objectives: plan.objectives || "",
              scope: plan.scope || "",
              entryCriteria: plan.entryCriteria || "",
              exitCriteria: plan.exitCriteria || "",
              environment: plan.environment || "",
              startDate: plan.startDate?.slice(0, 10) || "",
              endDate: plan.endDate?.slice(0, 10) || "",
              testCaseIds: plan.testCases
                ?.filter((t) => t.testCase.status !== "DEPRECATED")
                .map((t) => t.testCaseId) || [],
            }
          : { testCaseIds: [] }
      }
      onSubmit={mutation.mutateAsync}
    >
      {historicalCases.length > 0 && (
        <section>
          <h3>Ca kiểm thử đã ngừng sử dụng</h3>
          <p className="muted text-small">
            Các liên kết này chỉ đọc và được giữ nguyên cho lịch sử khi lưu.
          </p>
          {historicalCases.map(({ testCaseId, testCase }) => (
            <p key={testCaseId}>{testCase.testCode} · {testCase.title}</p>
          ))}
        </section>
      )}
    </FormDialog>
  );
}
export function PlansPage() {
  const project = useProject();
  const [creating, setCreating] = useState(false);
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get("search") || "",
    status: params.get("status") || "",
  };
  const filtered = Object.values(filters).some(Boolean);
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
  const result = useResource<Plan>("test-plans", {
    page: Number(params.get("page") || 1),
    ...filters,
  });
  const editable = project.role === "TESTER" && project.status !== "ARCHIVED";
  return (
    <>
      <PageHead
        eyebrow="KIỂM THỬ"
        title="Kế hoạch kiểm thử"
        description="Xác định mục tiêu, phạm vi và điều kiện nghiệm thu cho mỗi đợt kiểm thử."
        actions={
          editable && (
            <Button kind="primary" onClick={() => setCreating(true)}>
              <Plus size={16} />
              Tạo kế hoạch
            </Button>
          )
        }
      />
      <div className="toolbar">
        <SearchBox
          value={filters.search}
          onChange={(v) => change("search", v)}
        />
        <Select
          ariaLabel="Lọc trạng thái kế hoạch"
          options={testPlanStatuses}
          value={filters.status}
          onChange={(v) => change("status", v)}
          placeholder="Mọi trạng thái"
        />
        {filtered && <Button onClick={clearFilters}>Xóa bộ lọc</Button>}
      </div>
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      {result.isPending ? (
        <Loading />
      ) : !items(result.data).length ? (
        <Empty />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kế hoạch</th>
                <th>Mô tả</th>
                <th>Trạng thái</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
              </tr>
            </thead>
            <tbody>
              {items(result.data).map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link
                      className="mono"
                      to={p.id}
                      state={{ listQuery: params.toString() }}
                    >
                      {p.planCode}
                    </Link>
                    <Link
                      className="entity-title"
                      to={p.id}
                      state={{ listQuery: params.toString() }}
                    >
                      {p.title}
                    </Link>
                  </td>
                  <td className="wide-cell">{p.description || "—"}</td>
                  <td>
                    <Badge value={p.status} />
                  </td>
                  <td>{p.startDate?.slice(0, 10) || "—"}</td>
                  <td>{p.endDate?.slice(0, 10) || "—"}</td>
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
      {creating && <PlanEditor onClose={() => setCreating(false)} />}
    </>
  );
}
export function PlanDetail() {
  const project = useProject();
  const { id } = useParams();
  const location = useLocation();
  const notify = useToast();
  const result = useDetail<Plan>("test-plans", id);
  const [editing, setEditing] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const archive = useAction(() =>
    post(`/projects/${project.id}/test-plans/${id}/archive`, {
      expectedRevision: result.data?.revision,
    }),
  );
  if (result.isPending) return <Loading />;
  const plan = result.data;
  if (!plan)
    return <ErrorBox error={result.error} retry={() => result.refetch()} />;
  const editable =
    project.role === "TESTER" &&
    project.status !== "ARCHIVED" &&
    plan.status !== "ARCHIVED";
  const planCases = plan.testCases || [];
  const readyCases = planCases.filter(
    ({ testCase: tc }) => tc.status === "READY",
  ).length;
  const readyRate = planCases.length
    ? (readyCases / planCases.length) * 100
    : null;
  const planHint = !planCases.length
    ? "Chưa có ca kiểm thử nào được gán vào kế hoạch."
    : readyCases === planCases.length
      ? "Tất cả ca kiểm thử trong kế hoạch đã ở trạng thái Sẵn sàng."
      : `${planCases.length - readyCases} ca kiểm thử chưa ở trạng thái Sẵn sàng.`;
  return (
    <>
      <Link
        className="back-link"
        to={`/projects/${project.id}/test-plans${location.state?.listQuery ? `?${location.state.listQuery}` : ""}`}
      >
        <ArrowLeft size={15} />
        Kế hoạch kiểm thử
      </Link>
      <PageHead
        eyebrow={plan.planCode}
        title={plan.title}
        actions={
          editable && (
            <>
              <Button onClick={() => setEditing(true)}>Chỉnh sửa</Button>
              <Button
                kind="ghost"
                disabled={archive.isPending}
                onClick={() => setConfirmArchive(true)}
              >
                Lưu trữ
              </Button>
            </>
          )
        }
      />
      <ErrorBox error={archive.error} />
      <div className="detail-layout">
        <div className="stack">
          <Panel title="Nội dung kế hoạch">
            {[
              ["Mô tả", plan.description],
              ["Mục tiêu", plan.objectives],
              ["Phạm vi", plan.scope],
              ["Điều kiện bắt đầu", plan.entryCriteria],
              ["Điều kiện kết thúc", plan.exitCriteria],
            ].map(([title, value]) => (
              <section key={title}>
                <h3>{title}</h3>
                <p className="prose">{value || "Chưa thiết lập"}</p>
              </section>
            ))}
          </Panel>
          <Panel title="Ca kiểm thử trong kế hoạch">
            {!planCases.length ? (
              <Empty title="Chưa thêm ca kiểm thử" />
            ) : (
              planCases.map(({ testCase: tc }) => (
                <div className="linked-row" key={tc.id}>
                  <div>
                    <Link
                      className="mono"
                      to={`/projects/${project.id}/test-cases/${tc.id}?plan=${plan.id}`}
                    >
                      {tc.testCode}
                    </Link>
                    <p>{tc.title}</p>
                  </div>
                  <Badge value={tc.status} />
                </div>
              ))
            )}
          </Panel>
        </div>
        <aside className="stack detail-aside-sticky">
          <Panel title="Thông tin">
            <Badge value={plan.status} />
            <dl className="meta-list">
              <dt>Môi trường</dt>
              <dd>{plan.environment || "Chưa đặt"}</dd>
              <dt>Bắt đầu</dt>
              <dd>{plan.startDate?.slice(0, 10) || "—"}</dd>
              <dt>Kết thúc</dt>
              <dd>{plan.endDate?.slice(0, 10) || "—"}</dd>
            </dl>
            <ProgressSummary
              label="Mức độ sẵn sàng"
              value={readyRate}
              detail={
                planCases.length
                  ? `${readyCases}/${planCases.length} sẵn sàng`
                  : undefined
              }
              hint={planHint}
              tone={readyCases === planCases.length ? "emerald" : "blue"}
            />
            <Link
              className="button secondary full-width"
              to={`/projects/${project.id}/executions?testPlanId=${plan.id}`}
            >
              Xem các lượt thực thi →
            </Link>
          </Panel>
        </aside>
      </div>
      {editing && <PlanEditor plan={plan} onClose={() => setEditing(false)} />}
      {confirmArchive && (
        <ConfirmDialog
          title="Lưu trữ kế hoạch kiểm thử?"
          message="Lưu trữ kế hoạch kiểm thử này?"
          confirmLabel="Lưu trữ"
          tone="danger"
          busy={archive.isPending}
          onCancel={() => setConfirmArchive(false)}
          onConfirm={() => {
            setConfirmArchive(false);
            archive.mutate(undefined, {
              onSuccess: () => notify("Đã lưu trữ kế hoạch kiểm thử."),
            });
          }}
        />
      )}
    </>
  );
}
export function CasesPage() {
  const project = useProject();
  const [creating, setCreating] = useState(false);
  const [params, setParams] = useSearchParams();
  const plans = useOptions<Plan>("test-plans");
  const filters = {
    search: params.get("search") || "",
    status: params.get("status") || "",
    testPlanId: params.get("testPlanId") || "",
    priority: params.get("priority") || "",
    needsReview: params.get("needsReview") || "",
  };
  const filtered = Object.values(filters).some(Boolean);
  const change = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      value ? next.set(key, value) : next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    });
  const clearFilters = () => setParams((prev) => {
    const next = new URLSearchParams(prev);
    Object.keys(filters).forEach((key) => next.delete(key));
    next.delete("page");
    return next;
  });
  const applyQuick = (updates: Record<string, string>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) =>
        v ? next.set(k, v) : next.delete(k),
      );
      next.delete("page");
      return next;
    });
  const result = useResource<TestCase>("test-cases", {
    ...filters,
    page: Number(params.get("page") || 1),
  });
  const editable = project.role === "TESTER" && project.status !== "ARCHIVED";
  return (
    <>
      <PageHead
        eyebrow="KIỂM THỬ"
        title="Ca kiểm thử"
        description="Nội dung kiểm chứng và các liên kết tới baseline yêu cầu hiện hành."
        actions={
          editable && (
            <Button kind="primary" onClick={() => setCreating(true)}>
              <Plus size={16} />
              Thêm ca kiểm thử
            </Button>
          )
        }
      />
      <QuickFilterBar
        label="Lọc nhanh ca kiểm thử"
        items={[
          {
            key: "ALL",
            label: "Tất cả",
            active: !filters.status && !filters.needsReview,
            onClick: () => applyQuick({ status: "", needsReview: "" }),
          },
          {
            key: "READY",
            label: "Sẵn sàng",
            active: filters.status === "READY" && !filters.needsReview,
            onClick: () =>
              applyQuick({
                status: filters.status === "READY" ? "" : "READY",
                needsReview: "",
              }),
          },
          {
            key: "NEEDS_REVIEW",
            label: "Cần rà soát",
            active: filters.needsReview === "true",
            onClick: () =>
              applyQuick({
                status: "",
                needsReview: filters.needsReview === "true" ? "" : "true",
              }),
          },
          {
            key: "DRAFT",
            label: "Bản nháp",
            active: filters.status === "DRAFT" && !filters.needsReview,
            onClick: () =>
              applyQuick({
                status: filters.status === "DRAFT" ? "" : "DRAFT",
                needsReview: "",
              }),
          },
          {
            key: "DEPRECATED",
            label: "Ngừng sử dụng",
            active: filters.status === "DEPRECATED" && !filters.needsReview,
            onClick: () =>
              applyQuick({
                status: filters.status === "DEPRECATED" ? "" : "DEPRECATED",
                needsReview: "",
              }),
          },
        ]}
      />
      <div className="toolbar">
        <SearchBox
          value={filters.search}
          onChange={(v) => change("search", v)}
        />
        <Select
          ariaLabel="Trạng thái ca kiểm thử"
          value={filters.status}
          options={["DRAFT", "READY", "DEPRECATED"]}
          onChange={(v) => change("status", v)}
        />
        <select
          aria-label="Lọc kế hoạch kiểm thử"
          value={filters.testPlanId}
          onChange={(e) => change("testPlanId", e.target.value)}
        >
          <option value="">Mọi kế hoạch kiểm thử</option>
          {filters.testPlanId && !items(plans.data).some((p) => p.id === filters.testPlanId) && (
            <option value={filters.testPlanId}>Kế hoạch đã chọn</option>
          )}
          {items(plans.data).map((plan) => (
            <option key={plan.id} value={plan.id}>{plan.planCode} · {plan.title}</option>
          ))}
        </select>
        <Select
          ariaLabel="Lọc ưu tiên ca kiểm thử"
          value={filters.priority}
          options={priorities}
          onChange={(v) => change("priority", v)}
          placeholder="Mọi độ ưu tiên"
        />
        <Select
          ariaLabel="Lọc trạng thái rà soát"
          value={filters.needsReview}
          options={["true", "false"]}
          onChange={(v) => change("needsReview", v)}
          placeholder="Mọi trạng thái rà soát"
        />
        {filtered && <Button onClick={clearFilters}>Xóa bộ lọc</Button>}
      </div>
      <ErrorBox error={plans.error} retry={() => plans.refetch()} />
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      {result.isPending ? (
        <Loading />
      ) : !items(result.data).length ? (
        <Empty title="Không tìm thấy ca kiểm thử" />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ca kiểm thử</th>
                <th>Trạng thái</th>
                <th>Ưu tiên</th>
                <th>Liên kết yêu cầu</th>
                <th>Kết quả gần nhất</th>
              </tr>
            </thead>
            <tbody>
              {items(result.data).map((tc) => (
                <tr key={tc.id}>
                  <td className="wide-cell">
                    <Link className="mono" to={tc.id} state={{ listQuery: params.toString() }}>
                      {tc.testCode}
                    </Link>
                    <Link className="entity-title" to={tc.id} state={{ listQuery: params.toString() }}>
                      {tc.title}
                    </Link>
                  </td>
                  <td>
                    <Badge value={tc.status} />
                  </td>
                  <td>
                    <Badge value={tc.priority} />
                  </td>
                  <td>
                    <div className="chip-list">
                      {tc.requirementLinks?.map((link) => (
                        <Link
                          className={`chip ${link.status !== "VALID" ? "warning" : ""}`}
                          key={link.id}
                          to={`/projects/${project.id}/requirements/${link.requirementId || link.requirement?.id}`}
                        >
                          {link.requirement?.reqCode}
                          {link.status !== "VALID" ? " · Cần rà soát" : ""}
                        </Link>
                      ))}
                      {!tc.requirementLinks?.length && (
                        <span className="muted">Chưa liên kết</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <Badge value={tc.executions?.[0]?.status || "NOT_RUN"} />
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
      {creating && <CaseEditor onClose={() => setCreating(false)} />}
    </>
  );
}
export function CaseDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const project = useProject();
  const location = useLocation();
  const navigate = useNavigate();
  const notify = useToast();
  const result = useDetail<TestCase>("test-cases", id);
  const reqs = useOptions<Requirement>("requirements");
  const history = useResource<Execution>("executions", {
    testCaseId: id,
    pageSize: 25,
  });
  const [editing, setEditing] = useState(false);
  const [running, setRunning] = useState<TestCase | null>(null);
  const [linking, setLinking] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const action = useAction((input: { path: string; body: unknown }) =>
    post(`/projects/${project.id}/${input.path}`, input.body),
  );
  if (result.isPending) return <Loading />;
  const tc = result.data;
  if (!tc)
    return <ErrorBox error={result.error} retry={() => result.refetch()} />;
  const editable =
    project.role === "TESTER" &&
    project.status !== "ARCHIVED" &&
    tc.status !== "DEPRECATED";
  const links = tc.requirementLinks || [];
  const canRun =
    editable &&
    tc.status === "READY" &&
    links.length > 0 &&
    links.every((l) => l.status === "VALID");
  return (
    <>
      <Link
        className="back-link"
        to={`/projects/${project.id}/test-cases${location.state?.listQuery ? `?${location.state.listQuery}` : ""}`}
      >
        <ArrowLeft size={15} />
        Ca kiểm thử
      </Link>
      <PageHead
        eyebrow={`${tc.testCode} · revision ${tc.revision}`}
        title={tc.title}
        actions={
          editable && (
            <>
              <Button onClick={() => setEditing(true)}>Chỉnh sửa</Button>
              <Button
                kind="primary"
                disabled={!canRun}
                onClick={() => setRunning(structuredClone(tc))}
              >
                <Play size={15} />
                Thực thi
              </Button>
            </>
          )
        }
      />
      <ErrorBox error={action.error} />
      {!canRun && editable && (
        <Notice>
          Chỉ thực thi khi ca kiểm thử ở trạng thái Sẵn sàng, có liên kết yêu
          cầu và tất cả liên kết đã được rà soát.
        </Notice>
      )}
      <div className="detail-layout">
        <div className="stack">
          <Panel title="Kịch bản kiểm thử">
            <h3>Điều kiện tiên quyết</h3>
            <p className="prose">{tc.preconditions || "Không có"}</p>
            {tc.testData && (
              <>
                <h3>Dữ liệu</h3>
                <p className="prose">{tc.testData}</p>
              </>
            )}
            <h3>Các bước thực hiện</h3>
            <ol className="test-steps">
              {tc.testSteps.map((s, index) => (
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
            <h3>Kết quả kỳ vọng</h3>
            <p className="prose criteria">{tc.expectedResult}</p>
          </Panel>
          <Panel title="Lịch sử thực thi">
            <ErrorBox error={history.error} retry={() => history.refetch()} />
            {history.isPending ? (
              <Loading />
            ) : (
              <ExecutionRows executions={items(history.data)} />
            )}
          </Panel>
        </div>
        <aside className="stack detail-aside-sticky">
          <Panel title="Thông tin">
            <dl className="meta-list">
              <dt>Trạng thái</dt>
              <dd>
                <Badge value={tc.status} />
              </dd>
              <dt>Ưu tiên</dt>
              <dd>
                <Badge value={tc.priority} />
              </dd>
              <dt>Thuộc kế hoạch</dt>
              <dd>
                {tc.planMemberships?.length
                  ? tc.planMemberships.map((m) => (
                      <Link
                        className="block-link"
                        key={m.testPlanId}
                        to={`/projects/${project.id}/test-plans/${m.testPlanId}`}
                      >
                        {m.testPlan.title}
                      </Link>
                    ))
                  : "Chưa thêm vào kế hoạch"}
              </dd>
            </dl>
          </Panel>
          <Panel
            title="Yêu cầu được kiểm chứng"
            action={
              editable && (
                <Button
                  kind="ghost"
                  onClick={() => setLinking(true)}
                  aria-label="Thêm liên kết yêu cầu"
                >
                  <Plus size={16} />
                </Button>
              )
            }
          >
            {!links.length ? (
              <p className="muted">Chưa có liên kết</p>
            ) : (
              links.map((link) => (
                <div className="link-card" key={link.id}>
                  <Link
                    className="mono"
                    to={`/projects/${project.id}/requirements/${link.requirementId || link.requirement?.id}`}
                  >
                    {link.requirement?.reqCode}
                  </Link>
                  <p>{link.requirement?.title}</p>
                  <Badge value={link.status} />
                  <p className="text-small muted">
                    Đã rà soát: {link.reviewedVersion?.versionNumber || "—"}
                  </p>
                  {link.reviewReason && (
                    <p className="text-small warning-text">
                      {link.reviewReason}
                    </p>
                  )}
                  {editable && link.status !== "VALID" && (
                    <Button
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate(
                          {
                            path: `links/${link.id}/review`,
                            body: {
                              requirementVersionId:
                                link.requirement?.approvedVersionId,
                            },
                          },
                          {
                            onSuccess: () =>
                              notify("Đã xác nhận rà soát baseline."),
                          },
                        )
                      }
                    >
                      Xác nhận rà soát baseline
                    </Button>
                  )}
                </div>
              ))
            )}
          </Panel>
          {editable && (
            <Button
              kind="danger"
              disabled={action.isPending}
              onClick={() => setConfirmArchive(true)}
            >
              Ngừng sử dụng
            </Button>
          )}
        </aside>
      </div>
      {editing && (
        <CaseEditor testCase={tc} onClose={() => setEditing(false)} />
      )}
      {running && (
        <FormDialog
          key={tc.id}
          title={`Thực thi ${tc.testCode}`}
          fields={[
            ...executionFields,
            {
              name: "testPlanId",
              label: "Kế hoạch kiểm thử",
              type: "select",
              options:
                tc.planMemberships?.map((m) => ({
                  value: m.testPlanId,
                  label: m.testPlan.title,
                })) || [],
            },
          ]}
          initial={{ testPlanId: params.get("plan") || "" }}
          onClose={() => setRunning(null)}
          submitLabel="Ghi nhận kết quả"
          successMessage="Đã ghi nhận lượt thực thi kiểm thử."
          splitContent={
            <>
              <Notice>
                Kết quả lưu thành lượt chạy riêng, giữ nguyên nội dung ca kiểm
                thử và baseline tại thời điểm thực thi.
              </Notice>
              <h3>{running.title}</h3>
              <ol className="test-steps">
                {running.testSteps.map((step, index) => (
                  <li key={index}>
                    <span>{index + 1}</span>
                    <div>
                      <p>{step.action}</p>
                      {step.expectedResult && (
                        <small>Kỳ vọng: {step.expectedResult}</small>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <p className="prose criteria">Kỳ vọng: {running.expectedResult}</p>
            </>
          }
          onSubmit={async (v) => {
            const execution = (await action.mutateAsync({
              path: "executions",
              body: {
                ...v,
                testPlanId: v.testPlanId || undefined,
                testCaseId: id,
                expectedRevision: running.revision,
                expectedRequirementVersionIds:
                  running.requirementLinks
                    ?.filter(
                      (link) => link.requirement?.status !== "DEPRECATED",
                    )
                    .map(
                      (link) =>
                        link.reviewedVersionId || link.reviewedVersion?.id,
                    )
                    .filter(Boolean) || [],
              },
            })) as Execution;
            navigate(
              `/projects/${project.id}/executions/${execution.id}${execution.status === "FAILED" ? "?offerDefect=1" : ""}`,
            );
          }}
        />
      )}
      {linking && (
        <FormDialog
          title="Liên kết yêu cầu"
          fields={[
            {
              name: "requirementId",
              label: "Baseline yêu cầu",
              type: "select",
              required: true,
              emptyMessage: "Chưa có yêu cầu đã duyệt baseline để liên kết.",
              options: items(reqs.data)
                .filter((r) => r.approvedVersionId && r.status !== "DEPRECATED")
                .map((r) => ({
                  value: r.id,
                  label: `${r.reqCode} · ${r.approvedVersion?.versionNumber} · ${r.title}`,
                })),
            },
          ]}
          onClose={() => setLinking(false)}
          successMessage="Đã liên kết yêu cầu với ca kiểm thử."
          onSubmit={(v) =>
            action.mutateAsync({
              path: "links",
              body: { requirementId: v.requirementId, testCaseId: id },
            })
          }
        />
      )}
      {confirmArchive && (
        <ConfirmDialog
          title="Ngừng sử dụng ca kiểm thử?"
          message="Ngừng sử dụng ca kiểm thử này?"
          confirmLabel="Ngừng sử dụng"
          tone="danger"
          busy={action.isPending}
          onCancel={() => setConfirmArchive(false)}
          onConfirm={() => {
            setConfirmArchive(false);
            action.mutate(
              {
                path: `test-cases/${id}/archive`,
                body: { expectedRevision: tc.revision },
              },
              {
                onSuccess: () => notify("Đã ngừng sử dụng ca kiểm thử."),
              },
            );
          }}
        />
      )}
    </>
  );
}
export function ExecutionRows({
  executions,
  listQuery,
}: {
  executions: Execution[];
  listQuery?: string;
}) {
  const project = useProject();
  return !executions.length ? (
    <Empty title="Chưa có lượt thực thi" />
  ) : (
    <div className="execution-list">
      {executions.map((ex) => (
        <Link
          key={ex.id}
          className="execution-row"
          to={`/projects/${project.id}/executions/${ex.id}`}
          state={listQuery ? { listQuery } : undefined}
        >
          <div>
            <strong>{ex.testCase?.testCode || "Lượt kiểm thử"}</strong>
            <span className="cell-sub">
              {date(ex.executedAt)} · {ex.executedBy?.fullName || "Đã ghi nhận"}
            </span>
          </div>
          <span className="muted text-small">
            {ex.environment || "Chưa ghi môi trường"}
          </span>
          <Badge value={ex.status} />
        </Link>
      ))}
    </div>
  );
}
export function ExecutionsPage() {
  const [params, setParams] = useSearchParams();
  const plans = useOptions<Plan>("test-plans");
  const cases = useOptions<TestCase>("test-cases");
  const filters = {
    status: params.get("status") || "",
    testCaseId: params.get("testCaseId") || "",
    testPlanId: params.get("testPlanId") || "",
  };
  const filtered = Object.values(filters).some(Boolean);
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
  const result = useResource<Execution>("executions", {
    ...filters,
    page: Number(params.get("page") || 1),
  });
  return (
    <>
      <PageHead
        eyebrow="BẰNG CHỨNG KIỂM THỬ"
        title="Lịch sử thực thi"
        description="Mỗi lượt chạy lưu độc lập cùng revision ca kiểm thử và các phiên bản yêu cầu."
      />
      <QuickFilterBar
        label="Lọc nhanh kết quả thực thi"
        items={[
          {
            key: "ALL",
            label: "Tất cả",
            active: !filters.status,
            onClick: () => change("status", ""),
          },
          ...executionStatuses.map((status) => ({
            key: status,
            label: label(status),
            active: filters.status === status,
            onClick: () =>
              change("status", filters.status === status ? "" : status),
          })),
        ]}
      />
      <div className="toolbar">
        <Select
          ariaLabel="Lọc kết quả thực thi"
          options={executionStatuses}
          value={filters.status}
          onChange={(v) => change("status", v)}
          placeholder="Mọi kết quả"
        />
        <select
          aria-label="Lọc kế hoạch kiểm thử"
          value={filters.testPlanId}
          onChange={(e) => change("testPlanId", e.target.value)}
        >
          <option value="">Mọi kế hoạch kiểm thử</option>
          {filters.testPlanId &&
            !items(plans.data).some((p) => p.id === filters.testPlanId) && (
              <option value={filters.testPlanId}>Kế hoạch đã chọn</option>
            )}
          {items(plans.data).map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.planCode} · {plan.title}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc ca kiểm thử"
          value={filters.testCaseId}
          onChange={(e) => change("testCaseId", e.target.value)}
        >
          <option value="">Mọi ca kiểm thử</option>
          {filters.testCaseId &&
            !items(cases.data).some((c) => c.id === filters.testCaseId) && (
              <option value={filters.testCaseId}>Ca kiểm thử đã chọn</option>
            )}
          {items(cases.data).map((tc) => (
            <option key={tc.id} value={tc.id}>
              {tc.testCode} · {tc.title}
            </option>
          ))}
        </select>
        {filtered && <Button onClick={clearFilters}>Xóa bộ lọc</Button>}
      </div>
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      <Panel title="Các lượt thực thi">
        {result.isPending ? (
          <Loading />
        ) : (
          <ExecutionRows
            executions={items(result.data)}
            listQuery={params.toString()}
          />
        )}
        <Pagination
          data={result.data}
          onPage={(p) => change("page", String(p))}
        />
      </Panel>
    </>
  );
}
export function ExecutionDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const project = useProject();
  const result = useDetail<Execution>("executions", id);
  if (result.isPending) return <Loading />;
  const ex = result.data;
  if (!ex)
    return <ErrorBox error={result.error} retry={() => result.refetch()} />;
  const snapshot = ex.testCaseSnapshot;
  return (
    <>
      <Link
        className="back-link"
        to={`/projects/${project.id}/executions${location.state?.listQuery ? `?${location.state.listQuery}` : ""}`}
      >
        <ArrowLeft size={15} />
        Lịch sử thực thi
      </Link>
      <PageHead
        eyebrow="CHI TIẾT LƯỢT CHẠY"
        title={ex.testCase?.testCode || "Kết quả kiểm thử"}
        description={`${date(ex.executedAt)} · ${ex.executedBy?.fullName || ""}`}
        actions={
          ex.status === "FAILED" &&
          project.role === "TESTER" &&
          project.status !== "ARCHIVED" && (
            <Link
              className="button primary"
              to={`/projects/${project.id}/defects?createFrom=${ex.id}`}
            >
              <Plus size={16} />
              Ghi nhận lỗi
            </Link>
          )
        }
      />
      {params.has("offerDefect") && (
        <Notice>
          Đã lưu lượt chạy không đạt. Bạn có thể tạo lỗi từ kết quả này; thông
          tin truy vết sẽ được điền sẵn.
        </Notice>
      )}
      <div className="detail-layout">
        <div className="stack">
          <Panel title="Kết quả thực tế">
            <Badge value={ex.status} />
            <p className="prose">{ex.actualResult}</p>
            <h3>Ghi chú / bằng chứng</h3>
            <p className="prose">{ex.executionNotes || "Không có ghi chú"}</p>
          </Panel>
          {snapshot && (
            <Panel title="Nội dung ca kiểm thử tại thời điểm chạy">
              <h3>{snapshot.title}</h3>
              <ol className="test-steps">
                {snapshot.testSteps?.map((s, i) => (
                  <li key={i}>
                    <span>{i + 1}</span>
                    <div>
                      <p>{s.action}</p>
                      <small>{s.expectedResult}</small>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="criteria prose">{snapshot.expectedResult}</p>
            </Panel>
          )}
          <Panel title="Phiên bản yêu cầu đã được kiểm tra">
            {ex.requirementVersions?.map(({ requirementVersion: v }) => (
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
        </div>
        <Panel title="Thông tin thực thi">
          <dl className="meta-list">
            <dt>Ca kiểm thử</dt>
            <dd>
              <Link to={`/projects/${project.id}/test-cases/${ex.testCaseId}`}>
                {ex.testCase?.testCode || "Xem ca kiểm thử"}
              </Link>
            </dd>
            <dt>Revision</dt>
            <dd>{ex.testCaseRevision}</dd>
            <dt>Môi trường</dt>
            <dd>{ex.environment || "Chưa ghi"}</dd>
            <dt>Phiên bản bản dựng</dt>
            <dd>{ex.buildVersion || "Chưa ghi"}</dd>
          </dl>
          {ex.defects?.map((d) => (
            <Link
              className="block-link"
              key={d.id}
              to={`/projects/${project.id}/defects/${d.id}`}
            >
              {d.defectCode} · {d.title}
            </Link>
          ))}
        </Panel>
      </div>
    </>
  );
}
