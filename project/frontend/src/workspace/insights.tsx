import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  Bug,
  CheckCheck,
  CheckCircle2,
  Download,
  FileCode2,
  GitBranch,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { api, items, Page, post, queryString } from "../lib/api";
import { Defect, Requirement, date } from "../lib/domain";
import { useAction, useResource } from "../lib/hooks";
import { useProject } from "../lib/session";
import { ExportButton } from "./export";
import {
  Badge,
  Button,
  Empty,
  ErrorBox,
  Loading,
  Notice,
  PageHead,
  Pagination,
  Panel,
  ProgressSummary,
  QuickFilterBar,
  SearchBox,
  useToast,
} from "./ui";

interface Metrics {
  totalRequirements: number;
  baselinedRequirements: number;
  coveredRequirements: number;
  baselineCoveredRequirements?: number;
  verifiedRequirements: number;
  orphanRequirements: number;
  suspectLinks: number;
  coverageRate: number | null;
  baselineCoverageRate?: number | null;
  verifiedRate: number | null;
  orphanRate: number | null;
  totalTestCases: number;
  executedTestCases: number;
  passedTestCases: number;
  failedTestCases: number;
  blockedTestCases: number;
  skippedTestCases: number;
  executionRate: number | null;
  passRate: number | null;
  openDefects: number;
  totalDefects: number;
  defectDensity: number | null;
  meanTimeToResolveHours: number | null;
  resolutionSampleCount: number;
  reopenedDefects: number;
  severityDistribution: Record<string, number>;
}
interface MatrixRow {
  requirement: Pick<
    Requirement,
    "id" | "reqCode" | "title" | "type" | "priority" | "status"
  > & { version: string; approvedVersionId?: string; pendingDraft: boolean };
  testCases: {
    id: string;
    testCode: string;
    title: string;
    latestStatus: string;
    needsReview: boolean;
    reviewedVersionId: string;
  }[];
  defects: Pick<
    Defect,
    "id" | "defectCode" | "title" | "severity" | "status" | "source"
  >[];
  coverageStatus: string;
}
interface Matrix {
  rows: MatrixRow[];
  summary: Record<string, number>;
}
interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  readAt?: string;
}
export const percentage = (value: number | null | undefined) =>
  value == null ? "Chưa có dữ liệu" : `${Number(value.toFixed(1))}%`;
export function useMetrics() {
  const project = useProject();
  return useQuery({
    queryKey: ["project", project.id, "metrics"],
    queryFn: () => api<Metrics>(`/projects/${project.id}/metrics`),
  });
}
export function MetricCards({ data }: { data: Metrics }) {
  const project = useProject();
  const prefix = `/projects/${project.id}`;
  return (
    <div className="metric-grid">
      {[
        {
          title: "Yêu cầu được bao phủ",
          value: percentage(data.coverageRate),
          meta: `${data.coveredRequirements}/${data.totalRequirements} yêu cầu có test liên kết`,
          to: `${prefix}/traceability`,
          progress: data.coverageRate,
          tone: "blue" as const,
        },
        {
          title: "Tỷ lệ kiểm thử đạt",
          value: percentage(data.passRate),
          meta: `${data.passedTestCases} đạt · ${data.failedTestCases} lỗi · ${data.blockedTestCases} bị chặn`,
          to: `${prefix}/test-cases`,
          progress: data.passRate,
          tone: "emerald" as const,
        },
        {
          title: "Lỗi đang xử lý",
          value: data.openDefects,
          meta: `${data.totalDefects} lỗi được ghi nhận`,
          to: `${prefix}/defects`,
          progress: null,
          tone: "rose" as const,
        },
        {
          title: "Liên kết cần rà soát",
          value: data.suspectLinks,
          meta: "Sau thay đổi baseline yêu cầu",
          to: `${prefix}/traceability?filter=NEEDS_REVIEW`,
          progress: null,
          tone: "amber" as const,
        },
      ].map((metric, index) => (
        <Link
          className={`metric-card metric-${index}`}
          key={metric.title}
          to={metric.to}
        >
          <span className="metric-title">
            {metric.title}
            <ArrowRight size={14} />
          </span>
          <strong>{metric.value}</strong>
          <span className="muted text-small">{metric.meta}</span>
          {metric.progress != null && (
            <div className="metric-bar" aria-hidden="true">
              <span
                className={`metric-bar-fill tone-${metric.tone}`}
                style={{
                  width: `${Math.max(0, Math.min(100, metric.progress))}%`,
                }}
              />
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}
export function DashboardPage() {
  const project = useProject();
  const result = useMetrics();
  const matrix = useQuery({
    queryKey: ["project", project.id, "traceability"],
    queryFn: () => api<Matrix>(`/projects/${project.id}/traceability`),
  });
  const data = result.data;
  return (
    <>
      <PageHead
        eyebrow="TÌNH HÌNH DỰ ÁN"
        title="Tổng quan chất lượng"
        description="Nhìn rõ phạm vi đã được kiểm chứng và những việc cần xử lý tiếp theo."
        actions={
          <Link className="button secondary" to="../reports">
            <Download size={16} />
            Báo cáo
          </Link>
        }
      />
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      {result.isPending ? (
        <Loading />
      ) : (
        data && (
          <>
            <MetricCards data={data} />
            <div className="dashboard-grid">
              <Panel
                title="Ưu tiên xử lý"
                action={
                  <Link className="text-small" to="../traceability">
                    Mở ma trận →
                  </Link>
                }
              >
                <div className="attention-list">
                  <Link to="../traceability?filter=ORPHAN">
                    <span className="attention-icon">
                      <GitBranch size={18} />
                    </span>
                    <div>
                      <strong>
                        {data.orphanRequirements} yêu cầu chưa có test
                      </strong>
                      <span>Thêm ca kiểm thử để hoàn thiện độ bao phủ.</span>
                    </div>
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="../traceability?filter=NEEDS_REVIEW">
                    <span className="attention-icon amber">
                      <ShieldCheck size={18} />
                    </span>
                    <div>
                      <strong>{data.suspectLinks} liên kết cần rà soát</strong>
                      <span>
                        Đối chiếu nội dung test với baseline mới nhất.
                      </span>
                    </div>
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="../defects?status=RESOLVED">
                    <span className="attention-icon blue">
                      <CheckCheck size={18} />
                    </span>
                    <div>
                      <strong>Kiểm tra các lỗi đã sửa</strong>
                      <span>Thực thi kiểm tra lại trước khi đóng lỗi.</span>
                    </div>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </Panel>
              <Panel title="Tiến độ kiểm thử">
                <div className="progress-main">
                  <strong>{percentage(data.executionRate)}</strong>
                  <span className="muted">
                    ca kiểm thử đã có kết quả hiện hành
                  </span>
                </div>
                <div
                  className="segmented-bar"
                  aria-label="Phân bố kết quả kiểm thử"
                >
                  {[
                    ["passed", data.passedTestCases],
                    ["failed", data.failedTestCases],
                    ["blocked", data.blockedTestCases],
                    ["skipped", data.skippedTestCases],
                  ].map(([status, count]) => (
                    <span
                      key={status}
                      className={String(status)}
                      style={{ flex: Number(count) || 0 }}
                    />
                  ))}
                </div>
                <div className="legend-grid">
                  <span>
                    <i className="passed" />
                    Đạt <strong>{data.passedTestCases}</strong>
                  </span>
                  <span>
                    <i className="failed" />
                    Không đạt <strong>{data.failedTestCases}</strong>
                  </span>
                  <span>
                    <i className="blocked" />
                    Bị chặn <strong>{data.blockedTestCases}</strong>
                  </span>
                  <span>
                    <i className="skipped" />
                    Bỏ qua <strong>{data.skippedTestCases}</strong>
                  </span>
                </div>
                <p className="text-small muted">
                  Tỷ lệ đạt = Đạt / (Đạt + Không đạt + Bị chặn). Bỏ qua được báo
                  cáo riêng.
                </p>
              </Panel>
            </div>
            <Panel title="Yêu cầu cần chú ý">
              <ErrorBox error={matrix.error} retry={() => matrix.refetch()} />
              {matrix.isPending ? (
                <Loading />
              ) : (
                <AttentionRows
                  rows={(matrix.data?.rows || [])
                    .filter((r) => r.coverageStatus !== "VERIFIED")
                    .slice(0, 6)}
                />
              )}
            </Panel>
            <div className="dashboard-grid">
              <Panel title="Phân bố mức độ lỗi">
                <div className="severity-chart">
                  {Object.entries(data.severityDistribution || {}).map(
                    ([severity, count]) => (
                      <div key={severity}>
                        <Badge value={severity} />
                        <div className="severity-track">
                          <span
                            style={{
                              width: `${data.totalDefects ? (count / data.totalDefects) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <strong>{count}</strong>
                      </div>
                    ),
                  )}
                </div>
              </Panel>
              <Panel title="Thông số bổ sung">
                <dl className="stat-list">
                  <div>
                    <dt>Lỗi / yêu cầu</dt>
                    <dd>
                      {data.defectDensity == null
                        ? "—"
                        : data.defectDensity.toFixed(2)}
                    </dd>
                  </div>
                  <div>
                    <dt>Thời gian xử lý trung bình</dt>
                    <dd>
                      {data.meanTimeToResolveHours == null
                        ? "Chưa có lỗi đã sửa"
                        : `${data.meanTimeToResolveHours.toFixed(1)} giờ`}
                    </dd>
                  </div>
                  <div>
                    <dt>Lỗi trong mẫu thời gian xử lý</dt>
                    <dd>{data.resolutionSampleCount}</dd>
                  </div>
                  <div>
                    <dt>Lỗi được mở lại</dt>
                    <dd>{data.reopenedDefects}</dd>
                  </div>
                  <div>
                    <dt>Yêu cầu chưa có test</dt>
                    <dd>{percentage(data.orphanRate)}</dd>
                  </div>
                  <div>
                    <dt>Yêu cầu đã xác minh</dt>
                    <dd>
                      {data.verifiedRequirements}/{data.baselinedRequirements}
                    </dd>
                  </div>
                  <div>
                    <dt>Độ bao phủ baseline</dt>
                    <dd>
                      {data.baselineCoverageRate == null
                        ? "Chưa có dữ liệu"
                        : data.baselineCoveredRequirements != null
                          ? `${percentage(data.baselineCoverageRate)} (${data.baselineCoveredRequirements}/${data.baselinedRequirements})`
                          : percentage(data.baselineCoverageRate)}
                    </dd>
                  </div>
                </dl>
              </Panel>
            </div>
          </>
        )
      )}
    </>
  );
}
function AttentionRows({ rows }: { rows: MatrixRow[] }) {
  const project = useProject();
  return !rows.length ? (
    <Empty title="Không có yêu cầu cần chú ý" />
  ) : (
    <div className="table-wrap borderless">
      <table>
        <thead>
          <tr>
            <th>Yêu cầu</th>
            <th>Baseline</th>
            <th>Test liên kết</th>
            <th>Tình trạng</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.requirement.id}>
              <td>
                <Link
                  className="mono"
                  to={`/projects/${project.id}/requirements/${row.requirement.id}`}
                >
                  {row.requirement.reqCode}
                </Link>
                <span className="entity-title">{row.requirement.title}</span>
              </td>
              <td className="mono">
                {row.requirement.version || "Chưa duyệt"}
              </td>
              <td>{row.testCases.length} test</td>
              <td>
                <CoverageBadge value={row.coverageStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function CoverageBadge({ value }: { value: string }) {
  return (
    <span className={`badge badge-${value.toLowerCase()}`}>
      <span className="status-dot" />
      {{
        ORPHAN: "Chưa có test",
        NEEDS_REVIEW: "Cần rà soát",
        IN_PROGRESS: "Chưa xác minh",
        AT_RISK: "Có rủi ro",
        VERIFIED: "Đã xác minh",
      }[value] || value}
    </span>
  );
}
export function TraceabilityPage() {
  const project = useProject();
  const [params, setParams] = useSearchParams();
  const result = useQuery({
    queryKey: ["project", project.id, "traceability"],
    queryFn: () => api<Matrix>(`/projects/${project.id}/traceability`),
  });
  const filter = params.get("filter") || "ALL";
  const search = params.get("search") || "";
  const allRows = result.data?.rows || [];
  const counts: Record<string, number> = {
    ALL: allRows.length,
    ORPHAN: allRows.filter((r) => r.coverageStatus === "ORPHAN").length,
    NEEDS_REVIEW: allRows.filter((r) => r.coverageStatus === "NEEDS_REVIEW")
      .length,
    AT_RISK: allRows.filter((r) => r.coverageStatus === "AT_RISK").length,
    VERIFIED: allRows.filter((r) => r.coverageStatus === "VERIFIED").length,
    OPEN_DEFECTS: allRows.filter((r) =>
      r.defects.some((d) => !["CLOSED", "REJECTED"].includes(d.status)),
    ).length,
  };
  const filtered = filter !== "ALL" || Boolean(search);
  const clearFilters = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("filter");
      next.delete("search");
      return next;
    });
  const verifiedCount = allRows.filter(
    (r) => r.coverageStatus === "VERIFIED",
  ).length;
  const verifiedRate = allRows.length
    ? (verifiedCount / allRows.length) * 100
    : null;
  const summaryHint = !allRows.length
    ? "Chưa có yêu cầu trong ma trận truy vết."
    : counts.NEEDS_REVIEW > 0
      ? `${counts.NEEDS_REVIEW} yêu cầu có liên kết cần rà soát sau thay đổi baseline.`
      : counts.ORPHAN > 0
        ? `${counts.ORPHAN} yêu cầu chưa có ca kiểm thử liên kết.`
        : counts.OPEN_DEFECTS > 0
          ? `${counts.OPEN_DEFECTS} yêu cầu còn lỗi đang mở cần xác minh.`
          : "Toàn bộ yêu cầu hiện hành đã có đầy đủ truy vết kiểm thử.";
  const rows = allRows.filter(
    (row) =>
      (filter === "ALL" || filter === "OPEN_DEFECTS"
        ? filter === "ALL" ||
          row.defects.some((d) => !["CLOSED", "REJECTED"].includes(d.status))
        : row.coverageStatus === filter) &&
      `${row.requirement.reqCode} ${row.requirement.title}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHead
        eyebrow="KIỂM SOÁT BẰNG CHỨNG"
        title="Ma trận truy vết"
        description="Yêu cầu và baseline → ca kiểm thử → kết quả → lỗi. Theo dõi các quan hệ theo cả hai chiều."
        actions={
          <ExportButton
            resource="traceability"
            filters={{ search, status: filter === "ALL" ? "" : filter }}
          />
        }
      />
      {result.data && (
        <div className="summary-strip">
          <ProgressSummary
            label="Tiến độ xác minh yêu cầu"
            value={verifiedRate}
            detail={
              allRows.length
                ? `${verifiedCount}/${allRows.length} đã xác minh`
                : "Chưa có dữ liệu"
            }
            hint={summaryHint}
            tone={
              counts.NEEDS_REVIEW > 0 || counts.ORPHAN > 0
                ? "amber"
                : "emerald"
            }
          />
        </div>
      )}
      <div className="toolbar">
        <SearchBox
          value={search}
          onChange={(v) =>
            setParams((prev) => {
              const next = new URLSearchParams(prev);
              v ? next.set("search", v) : next.delete("search");
              return next;
            })
          }
        />
        <span className="muted text-small">
          {rows.length}/{allRows.length} yêu cầu
        </span>
        {filtered && <Button onClick={clearFilters}>Xóa bộ lọc</Button>}
      </div>
      <div className="tabs">
        {[
          ["ALL", "Tất cả"],
          ["ORPHAN", "Chưa có test"],
          ["NEEDS_REVIEW", "Cần rà soát"],
          ["AT_RISK", "Có rủi ro"],
          ["VERIFIED", "Đã xác minh"],
          ["OPEN_DEFECTS", "Có lỗi đang mở"],
        ].map(([value, title]) => (
          <button
            key={value}
            className={filter === value ? "active" : ""}
            onClick={() =>
              setParams((prev) => {
                const next = new URLSearchParams(prev);
                value === "ALL"
                  ? next.delete("filter")
                  : next.set("filter", value);
                return next;
              })
            }
          >
            <span>{title}</span>
            {result.data && (
              <span className="tab-count" aria-hidden="true">
                {counts[value]}
              </span>
            )}
          </button>
        ))}
      </div>
      <ErrorBox error={result.error} retry={() => result.refetch()} />
      {result.isPending ? (
        <Loading />
      ) : !rows.length ? (
        <Empty title="Không có yêu cầu phù hợp" />
      ) : (
        <MatrixTable rows={rows} />
      )}
    </>
  );
}
function MatrixTable({ rows }: { rows: MatrixRow[] }) {
  const project = useProject();
  const prefix = `/projects/${project.id}`;
  return (
    <div className="table-wrap matrix-table">
      <table>
        <thead>
          <tr>
            <th>Yêu cầu / baseline</th>
            <th>Ca kiểm thử & kết quả</th>
            <th>Lỗi liên quan</th>
            <th>Đánh giá</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.requirement.id}>
              <td className="wide-cell">
                <Link
                  className="mono"
                  to={`${prefix}/requirements/${row.requirement.id}`}
                >
                  {row.requirement.reqCode}
                </Link>
                <Link
                  className="entity-title"
                  to={`${prefix}/requirements/${row.requirement.id}`}
                >
                  {row.requirement.title}
                </Link>
                <div className="actions">
                  <span className="version-chip">
                    {row.requirement.version || "Chưa duyệt"}
                  </span>
                  {row.requirement.pendingDraft && (
                    <span className="text-small muted">Có bản nháp mới</span>
                  )}
                </div>
              </td>
              <td>
                {!row.testCases.length ? (
                  <span className="muted text-small">
                    Chưa liên kết ca kiểm thử
                  </span>
                ) : (
                  row.testCases.map((tc) => (
                    <div key={tc.id} className="matrix-link">
                      <Link
                        className="mono"
                        to={`${prefix}/test-cases/${tc.id}`}
                        title={tc.title}
                      >
                        {tc.testCode}
                      </Link>
                      <Badge value={tc.latestStatus || "NOT_RUN"} />
                      {tc.needsReview && <Badge value="NEEDS_REVIEW" />}
                    </div>
                  ))
                )}
              </td>
              <td>
                {!row.defects.length ? (
                  <span className="muted text-small">Không có lỗi</span>
                ) : (
                  row.defects.map((d) => (
                    <div key={d.id} className="matrix-link">
                      <Link
                        className="mono"
                        title={d.title}
                        to={`${prefix}/defects/${d.id}`}
                      >
                        {d.defectCode}
                      </Link>
                      <Badge value={d.status} />
                      {d.source === "MANUAL" && (
                        <small className="muted">Thủ công</small>
                      )}
                    </div>
                  ))
                )}
              </td>
              <td>
                <CoverageBadge value={row.coverageStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function NotificationsPage() {
  const project = useProject();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const result = useResource<Notification>("notifications", {
    page,
    ...(unreadOnly ? { unreadOnly: "true" } : {}),
  });
  const unreadCount = (
    result.data as (Page<Notification> & { unreadCount?: number }) | undefined
  )?.unreadCount;
  const action = useAction((id: string) =>
    post(
      `/projects/${project.id}/notifications/${id === "all" ? "read-all" : `${id}/read`}`,
      {},
    ),
  );
  const markRead = (id: string) =>
    action.mutate(id, {
      onSuccess: () =>
        toast(
          id === "all"
            ? "Đã đánh dấu tất cả thông báo đã đọc."
            : "Đã đánh dấu thông báo đã đọc.",
        ),
    });
  const paths: Record<string, string> = {
    requirement: "requirements",
    testCase: "test-cases",
    test_case: "test-cases",
    defect: "defects",
    REQUIREMENT: "requirements",
    TEST_CASE: "test-cases",
    DEFECT: "defects",
    Requirement: "requirements",
    TestCase: "test-cases",
    Defect: "defects",
  };
  const notificationMeta = (n: Notification) => {
    const type = (n.type || "").toUpperCase();
    const entity = (n.entityType || "").toLowerCase();
    if (type === "BASELINE_CHANGED" || entity === "requirement")
      return { icon: GitBranch, label: "Thay đổi baseline", tone: "amber" };
    if (type.includes("DEFECT") || entity === "defect")
      return { icon: Bug, label: "Lỗi", tone: "rose" };
    if (type.includes("TEST") || entity.includes("test"))
      return { icon: CheckCircle2, label: "Kiểm thử", tone: "emerald" };
    return { icon: Bell, label: "Hoạt động", tone: "blue" };
  };
  return (
    <>
      <PageHead
        eyebrow="HOẠT ĐỘNG"
        title="Thông báo"
        description="Các thay đổi liên quan đến công việc của bạn trong dự án."
        actions={
          <Button
            disabled={action.isPending || unreadCount === 0}
            onClick={() => markRead("all")}
          >
            <CheckCheck size={16} />
            Đánh dấu tất cả đã đọc
          </Button>
        }
      />
      <QuickFilterBar
        label="Lọc thông báo"
        items={[
          {
            key: "all",
            label: "Tất cả",
            active: !unreadOnly,
            onClick: () => {
              setUnreadOnly(false);
              setPage(1);
            },
          },
          {
            key: "unread",
            label: "Chưa đọc",
            count: unreadCount,
            active: unreadOnly,
            onClick: () => {
              setUnreadOnly(true);
              setPage(1);
            },
          },
        ]}
      />
      <ErrorBox
        error={result.error || action.error}
        retry={() => result.refetch()}
      />
      {result.isPending ? (
        <Loading />
      ) : !items(result.data).length ? (
        <Empty
          title={
            unreadOnly ? "Không có thông báo chưa đọc" : "Chưa có thông báo"
          }
        />
      ) : (
        <div className="panel notification-list">
          {items(result.data).map((n) => {
            const meta = notificationMeta(n);
            const Icon = meta.icon;
            return (
              <div key={n.id} className={n.readAt ? "read" : "unread"}>
                <span
                  className={`notification-icon tone-${meta.tone}`}
                  aria-hidden="true"
                >
                  <Icon size={17} />
                </span>
                <div>
                  <div className="notification-head">
                    <strong>{n.title}</strong>
                    <span className="notification-type-chip">{meta.label}</span>
                  </div>
                  <p>{n.message}</p>
                  <span className="cell-sub">{date(n.createdAt)}</span>
                  <div className="actions">
                    {paths[n.entityType] && (
                      <Link
                        to={`/projects/${project.id}/${paths[n.entityType]}/${n.entityId}`}
                      >
                        Xem chi tiết →
                      </Link>
                    )}
                    {!n.readAt && (
                      <Button
                        kind="ghost"
                        disabled={action.isPending}
                        onClick={() => markRead(n.id)}
                      >
                        Đã đọc
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <Pagination data={result.data} onPage={setPage} />
        </div>
      )}
    </>
  );
}
export function ReportsPage() {
  const project = useProject();
  const toast = useToast();
  const result = useMetrics();
  const matrix = useQuery({
    queryKey: ["project", project.id, "traceability"],
    queryFn: () => api<Matrix>(`/projects/${project.id}/traceability`),
  });
  const [resource, setResource] = useState<
    "traceability" | "requirements" | "defects"
  >("traceability");
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const download = async (format: "csv" | "html") => {
    setBusy(true);
    setError(null);
    try {
      const content = await api<string>(
        `/projects/${project.id}/export${queryString({ format, resource })}`,
      );
      const url = URL.createObjectURL(
        new Blob([content], {
          type:
            format === "csv"
              ? "text/csv;charset=utf-8"
              : "text/html;charset=utf-8",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `${project.key}-${resource}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast(
        format === "csv" ? "Đã xuất báo cáo CSV." : "Đã xuất báo cáo HTML.",
      );
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="report">
      <PageHead
        eyebrow="BÁO CÁO DỰ ÁN"
        title="Kiểm thử & tiến độ chất lượng"
        description={`${project.key} · ${project.name} · ${new Date().toLocaleDateString("vi-VN")}`}
        actions={
          <>
            <select
              className="report-resource-select"
              aria-label="Dữ liệu xuất"
              value={resource}
              onChange={(e) =>
                setResource(
                  e.target.value as "traceability" | "requirements" | "defects",
                )
              }
            >
              <option value="traceability">Ma trận truy vết</option>
              <option value="requirements">Danh sách yêu cầu</option>
              <option value="defects">Danh sách lỗi</option>
            </select>
            <Button disabled={busy} onClick={() => download("csv")}>
              <Download size={16} />
              {busy ? "Đang xuất…" : "Xuất CSV"}
            </Button>
            <Button disabled={busy} onClick={() => download("html")}>
              <FileCode2 size={16} />
              Xuất HTML
            </Button>
            <Button
              kind="primary"
              disabled={!result.data || !matrix.data}
              onClick={() => window.print()}
            >
              <Printer size={16} />
              In / Lưu PDF
            </Button>
          </>
        }
      />
      <ErrorBox
        error={error || result.error || matrix.error}
        retry={() => {
          result.refetch();
          matrix.refetch();
        }}
      />
      {result.data && <MetricCards data={result.data} />}
      {result.data && (
        <Panel title="Thời gian xử lý lỗi">
          <dl className="stat-list">
            <div>
              <dt>Độ bao phủ baseline</dt>
              <dd>{percentage(result.data.baselineCoverageRate)}</dd>
            </div>
            <div>
              <dt>Thời gian xử lý trung bình</dt>
              <dd>
                {result.data.meanTimeToResolveHours == null
                  ? "Chưa có dữ liệu"
                  : `${result.data.meanTimeToResolveHours.toFixed(1)} giờ`}
              </dd>
            </div>
            <div>
              <dt>Số lỗi trong mẫu</dt>
              <dd>{result.data.resolutionSampleCount}</dd>
            </div>
            <div>
              <dt>Lỗi đang mở lại</dt>
              <dd>{result.data.reopenedDefects}</dd>
            </div>
          </dl>
        </Panel>
      )}
      <Notice>
        Các chỉ số phản ánh kiểm thử và tiến độ của dự án, không phải điểm chứng
        nhận ISO/IEC 25010. Kết quả cũ không đại diện cho revision hoặc baseline
        đã thay đổi.
      </Notice>
      {result.isPending || matrix.isPending ? (
        <Loading />
      ) : (
        matrix.data && <MatrixTable rows={matrix.data.rows} />
      )}
      <Panel title="Cách đọc chỉ số">
        <dl className="definition-list">
          <dt>Độ bao phủ</dt>
          <dd>
            Số yêu cầu đang hoạt động có ít nhất một ca kiểm thử liên kết / tổng
            yêu cầu đang hoạt động.
          </dd>
          <dt>Độ bao phủ baseline</dt>
          <dd>
            Số yêu cầu đã duyệt baseline có ít nhất một ca kiểm thử liên kết /
            tổng yêu cầu đã duyệt baseline.
          </dd>
          <dt>Tỷ lệ đạt</dt>
          <dd>
            Số test đạt / (đạt + không đạt + bị chặn), lấy kết quả mới nhất phù
            hợp revision và baseline. Chưa chạy và bỏ qua được báo cáo riêng.
          </dd>
          <dt>Thời gian xử lý trung bình</dt>
          <dd>
            Khoảng thời gian từ lúc tạo lỗi đến khi xử lý xong, tính trên các
            lỗi có bằng chứng chuyển trạng thái.
          </dd>
          <dt>Không có mẫu số</dt>
          <dd>
            Hiển thị “Chưa có dữ liệu”, không suy diễn thành 0% hoặc 100%.
          </dd>
        </dl>
      </Panel>
    </div>
  );
}
