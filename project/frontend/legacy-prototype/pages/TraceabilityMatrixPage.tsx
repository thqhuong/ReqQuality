import React from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Filter,
  RefreshCw,
  Eye,
} from 'lucide-react';
import {
  Requirement,
  TestCase,
  Defect,
  MatrixFilterType,
} from '../types/domain.types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export interface TraceabilityMatrixPageProps {
  requirements: Requirement[];
  testCases: TestCase[];
  defects: Defect[];
  matrixFilter: MatrixFilterType;
  onFilterChange: (filter: MatrixFilterType) => void;
  onSelectRequirement: (req: Requirement) => void;
  onRequestVersionBump: (req: Requirement) => void;
}

export const TraceabilityMatrixPage: React.FC<TraceabilityMatrixPageProps> = ({
  requirements,
  testCases,
  defects,
  matrixFilter,
  onFilterChange,
  onSelectRequirement,
  onRequestVersionBump,
}) => {
  // Traceability computation
  const matrixData = requirements.map((req) => {
    const linkedTests = testCases.filter((t) => t.requirementCode === req.code);
    const linkedBugs = defects.filter((d) => d.requirementCode === req.code);
    const hasOpenBugs = linkedBugs.some((d) => d.status !== 'CLOSED');
    const hasReviewedTest = linkedTests.some((t) => t.needsReview);
    const isOrphan = linkedTests.length === 0;

    const passCount = linkedTests.filter((t) => t.latestStatus === 'PASSED').length;
    const testCount = linkedTests.length;
    const passPercentage = testCount > 0 ? Math.round((passCount / testCount) * 100) : 0;

    return {
      req,
      linkedTests,
      linkedBugs,
      hasOpenBugs,
      hasReviewedTest,
      isOrphan,
      passCount,
      testCount,
      passPercentage,
    };
  });

  // Filter application
  const filteredMatrix = matrixData.filter((item) => {
    if (matrixFilter === 'ORPHAN') return item.isOrphan;
    if (matrixFilter === 'NEEDS_REVIEW') return item.hasReviewedTest;
    if (matrixFilter === 'OPEN_DEFECTS') return item.hasOpenBugs;
    return true;
  });

  const orphanCount = matrixData.filter((i) => i.isOrphan).length;
  const needsReviewCount = matrixData.filter((i) => i.hasReviewedTest).length;
  const openBugsCount = matrixData.filter((i) => i.hasOpenBugs).length;

  return (
    <div className="space-y-4">
      {/* Matrix Controls & Filter Tabs (Figma Frame 5:450) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-600" />
          <span className="text-xs sm:text-sm font-semibold text-slate-800">
            Lọc ma trận truy vết:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onFilterChange('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer ${
              matrixFilter === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            Tất cả ({requirements.length})
          </button>
          <button
            onClick={() => onFilterChange('ORPHAN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              matrixFilter === 'ORPHAN'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            Chưa có Test ({orphanCount})
          </button>
          <button
            onClick={() => onFilterChange('NEEDS_REVIEW')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              matrixFilter === 'NEEDS_REVIEW'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            Cần rà soát ({needsReviewCount})
          </button>
          <button
            onClick={() => onFilterChange('OPEN_DEFECTS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              matrixFilter === 'OPEN_DEFECTS'
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
            }`}
          >
            Có lỗi đang mở ({openBugsCount})
          </button>
        </div>
      </div>

      {/* Main Traceability Matrix Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold text-xs tracking-wider uppercase">
              <th className="p-4 min-w-[280px] sticky left-0 bg-slate-50 z-20 shadow-[2px_0_5px_rgba(0,0,0,0.04)]">
                Yêu cầu phần mềm (SRS)
              </th>
              <th className="p-4 min-w-[120px]">Phiên bản</th>
              <th className="p-4 min-w-[140px]">Trạng thái Req</th>
              <th className="p-4 min-w-[320px]">Ca kiểm thử liên kết (Test Cases)</th>
              <th className="p-4 min-w-[160px]">Tỷ lệ Test Đạt</th>
              <th className="p-4 min-w-[260px]">Lỗi phát sinh (Defects)</th>
              <th className="p-4 min-w-[130px] text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredMatrix.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400">
                  Không tìm thấy yêu cầu nào phù hợp với bộ lọc đã chọn.
                </td>
              </tr>
            ) : (
              filteredMatrix.map(({ req, linkedTests, linkedBugs, passCount, testCount, passPercentage }) => (
                <tr
                  key={req.id}
                  className="table-row-interactive hover:bg-slate-50/80 transition-colors"
                >
                  {/* Sticky Requirement Column */}
                  <td className="p-4 sticky left-0 bg-white z-10 shadow-[2px_0_5px_rgba(0,0,0,0.04)]">
                    <div className="flex items-start gap-2.5">
                      <div className="shrink-0 mt-0.5">
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                          {req.code}
                        </span>
                      </div>
                      <div>
                        <div
                          onClick={() => onSelectRequirement(req)}
                          className="font-medium text-slate-900 hover:text-blue-600 cursor-pointer transition-colors line-clamp-1"
                        >
                          {req.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                          <span>{req.type}</span>
                          <span>•</span>
                          <span>{req.storyPoints} SP</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Version */}
                  <td className="p-4">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                      {req.version}
                    </span>
                  </td>

                  {/* Requirement Status Badge */}
                  <td className="p-4">
                    {req.status === 'APPROVED' && (
                      <Badge variant="emerald" dot>Đã duyệt</Badge>
                    )}
                    {req.status === 'UNDER_REVIEW' && (
                      <Badge variant="amber" dot>Chờ duyệt</Badge>
                    )}
                    {req.status === 'IN_DEVELOPMENT' && (
                      <Badge variant="blue" dot>Đang dev</Badge>
                    )}
                    {req.status === 'VERIFIED' && (
                      <Badge variant="indigo" dot>Đã kiểm định</Badge>
                    )}
                    {req.status === 'DRAFT' && (
                      <Badge variant="slate" dot>Soạn thảo</Badge>
                    )}
                  </td>

                  {/* Linked Test Cases */}
                  <td className="p-4">
                    {linkedTests.length === 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 bg-rose-50 px-2.5 py-1 rounded border border-rose-200 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                        Chưa có test (Mồ côi)
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-w-sm">
                        {linkedTests.map((t) => {
                          const statusIcon = {
                            PASSED: <CheckCircle2 className="w-3 h-3 text-emerald-600" />,
                            FAILED: <XCircle className="w-3 h-3 text-rose-600" />,
                            BLOCKED: <AlertTriangle className="w-3 h-3 text-amber-600" />,
                            NOT_RUN: <Clock className="w-3 h-3 text-slate-400" />,
                          }[t.latestStatus];

                          return (
                            <div
                              key={t.id}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-mono font-medium ${
                                t.needsReview
                                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                                  : 'bg-slate-50 text-slate-700 border-slate-200'
                              }`}
                              title={`${t.code}: ${t.title} ${t.needsReview ? '(CẦN RÀ SOÁT LẠI DO REQ ĐỔI)' : ''}`}
                            >
                              {statusIcon}
                              <span>{t.code}</span>
                              {t.needsReview && (
                                <span className="text-[10px] text-amber-700 font-bold ml-0.5 animate-pulse">
                                  [Review]
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </td>

                  {/* Pass Rate Metric */}
                  <td className="p-4">
                    {testCount === 0 ? (
                      <span className="text-xs text-slate-400">—</span>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold font-mono ${
                              passPercentage === 100
                                ? 'text-emerald-700'
                                : passPercentage >= 50
                                ? 'text-amber-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {passCount}/{testCount} ({passPercentage}%)
                          </span>
                        </div>
                        <div className="w-24 bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              passPercentage === 100
                                ? 'bg-emerald-500'
                                : passPercentage >= 50
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${passPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Defects */}
                  <td className="p-4">
                    {linkedBugs.length === 0 ? (
                      <span className="text-xs text-slate-400">0 lỗi</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {linkedBugs.map((bug) => {
                          const isClosed = bug.status === 'CLOSED';
                          return (
                            <span
                              key={bug.id}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-medium border ${
                                isClosed
                                  ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                              title={`${bug.code}: ${bug.title} (${bug.severity})`}
                            >
                              <span>{bug.code}</span>
                              <span className="text-[10px]">({bug.severity[0]})</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onSelectRequirement(req)}
                        icon={<Eye className="w-3.5 h-3.5" />}
                        title="Xem chi tiết (Drawer)"
                      >
                        Xem
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onRequestVersionBump(req)}
                        icon={<RefreshCw className="w-3.5 h-3.5" />}
                        title="Mô phỏng nâng phiên bản"
                      >
                        Nâng v
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
