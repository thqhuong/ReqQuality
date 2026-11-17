import React, { useState } from 'react';
import { Play, CheckCircle2, XCircle, AlertTriangle, Clock, RotateCcw } from 'lucide-react';
import { TestCase } from '../types/domain.types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export interface TestManagementPageProps {
  testCases: TestCase[];
  onExecuteTest: (testCase: TestCase) => void;
  onClearReview: (testCaseCode: string) => void;
}

export const TestManagementPage: React.FC<TestManagementPageProps> = ({
  testCases,
  onExecuteTest,
  onClearReview,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'NEEDS_REVIEW' | 'FAILED' | 'PASSED'>('ALL');

  const filteredTests = testCases.filter((t) => {
    if (filter === 'NEEDS_REVIEW') return t.needsReview;
    if (filter === 'FAILED') return t.latestStatus === 'FAILED';
    if (filter === 'PASSED') return t.latestStatus === 'PASSED';
    return true;
  });

  const needsReviewCount = testCases.filter((t) => t.needsReview).length;
  const failedCount = testCases.filter((t) => t.latestStatus === 'FAILED').length;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Quản lý Ca kiểm thử (Test Cases)</h2>
          <p className="text-xs text-slate-500">
            Theo dõi kế hoạch kiểm thử, trạng thái thực thi và rà soát tác động khi yêu cầu thay đổi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer ${
              filter === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            Tất cả ({testCases.length})
          </button>
          <button
            onClick={() => setFilter('NEEDS_REVIEW')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              filter === 'NEEDS_REVIEW'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            Cần rà soát ({needsReviewCount})
          </button>
          <button
            onClick={() => setFilter('FAILED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              filter === 'FAILED'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            Thất bại ({failedCount})
          </button>
        </div>
      </div>

      {/* Test Cases Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold text-xs tracking-wider uppercase">
              <th className="p-4 min-w-[130px]">Mã Test</th>
              <th className="p-4 min-w-[280px]">Tiêu đề ca kiểm thử</th>
              <th className="p-4 min-w-[140px]">Yêu cầu liên kết</th>
              <th className="p-4 min-w-[110px]">Độ ưu tiên</th>
              <th className="p-4 min-w-[150px]">Kết quả gần nhất</th>
              <th className="p-4 min-w-[140px]">Tác giả</th>
              <th className="p-4 min-w-[150px] text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredTests.map((test) => {
              const statusIcon = {
                PASSED: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
                FAILED: <XCircle className="w-3.5 h-3.5 text-rose-600" />,
                BLOCKED: <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />,
                NOT_RUN: <Clock className="w-3.5 h-3.5 text-slate-400" />,
              }[test.latestStatus];

              const statusBadge = {
                PASSED: <Badge variant="emerald" dot>PASSED (Đạt)</Badge>,
                FAILED: <Badge variant="rose" dot>FAILED (Thất bại)</Badge>,
                BLOCKED: <Badge variant="amber" dot>BLOCKED</Badge>,
                NOT_RUN: <Badge variant="slate" dot>NOT_RUN</Badge>,
              }[test.latestStatus];

              return (
                <tr key={test.id} className="table-row-interactive hover:bg-slate-50/80">
                  <td className="p-4 font-mono font-semibold text-xs text-blue-700">
                    {test.code}
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-slate-900">{test.title}</div>
                    {test.needsReview && (
                      <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-800 text-xs font-medium">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        <span>Yêu cầu liên kết đã đổi phiên bản. Cần rà soát lại test steps!</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-mono text-xs text-indigo-700">
                    {test.requirementCode}
                  </td>
                  <td className="p-4">
                    <Badge variant={test.priority === 'HIGH' ? 'rose' : 'slate'}>
                      {test.priority}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      {statusIcon}
                      {statusBadge}
                    </div>
                  </td>
                  <td className="p-4 text-xs text-slate-500">
                    {test.author}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {test.needsReview && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onClearReview(test.code)}
                          icon={<RotateCcw className="w-3.5 h-3.5" />}
                          title="Xác nhận đã rà soát xong test này"
                        >
                          Xong review
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => onExecuteTest(test)}
                        icon={<Play className="w-3.5 h-3.5" />}
                      >
                        Chạy test
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
