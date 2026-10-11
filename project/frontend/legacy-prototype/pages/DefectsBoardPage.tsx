import React, { useState } from 'react';
import { CheckCircle, Bug } from 'lucide-react';
import { Defect, DefectStatus } from '../types/domain.types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export interface DefectsBoardPageProps {
  defects: Defect[];
  onStatusChange: (defectId: string, newStatus: DefectStatus) => void;
}

export const DefectsBoardPage: React.FC<DefectsBoardPageProps> = ({
  defects,
  onStatusChange,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'CLOSED'>('ALL');

  const filteredDefects = defects.filter((d) => {
    if (filter === 'OPEN') return d.status !== 'CLOSED';
    if (filter === 'CLOSED') return d.status === 'CLOSED';
    return true;
  });

  const openCount = defects.filter((d) => d.status !== 'CLOSED').length;
  const closedCount = defects.filter((d) => d.status === 'CLOSED').length;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Quản lý Lỗi phát sinh (Defects)</h2>
          <p className="text-xs text-slate-500">
            Theo dõi lỗi từ các ca kiểm thử thất bại, liên kết trực tiếp với yêu cầu phần mềm
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer ${
              filter === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            Tất cả ({defects.length})
          </button>
          <button
            onClick={() => setFilter('OPEN')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              filter === 'OPEN'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            Đang mở ({openCount})
          </button>
          <button
            onClick={() => setFilter('CLOSED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium btn-press cursor-pointer flex items-center gap-1.5 ${
              filter === 'CLOSED'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            Đã đóng ({closedCount})
          </button>
        </div>
      </div>

      {/* Defects Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold text-xs tracking-wider uppercase">
              <th className="p-4 min-w-[120px]">Mã Lỗi</th>
              <th className="p-4 min-w-[280px]">Tiêu đề lỗi</th>
              <th className="p-4 min-w-[130px]">Mức độ (Severity)</th>
              <th className="p-4 min-w-[130px]">Truy vết Req</th>
              <th className="p-4 min-w-[130px]">Ca test sinh lỗi</th>
              <th className="p-4 min-w-[140px]">Trạng thái</th>
              <th className="p-4 min-w-[180px] text-right">Chuyển trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredDefects.map((defect) => {
              const isClosed = defect.status === 'CLOSED';

              return (
                <tr key={defect.id} className="table-row-interactive hover:bg-slate-50/80">
                  <td className="p-4 font-mono font-semibold text-xs text-rose-600">
                    <span className="flex items-center gap-1.5">
                      <Bug className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      {defect.code}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className={`font-medium ${isClosed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                      {defect.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {defect.description}
                    </div>
                  </td>
                  <td className="p-4">
                    {defect.severity === 'BLOCKER' && <Badge variant="rose">BLOCKER</Badge>}
                    {defect.severity === 'CRITICAL' && <Badge variant="rose">CRITICAL</Badge>}
                    {defect.severity === 'MAJOR' && <Badge variant="amber">MAJOR</Badge>}
                    {defect.severity === 'MINOR' && <Badge variant="slate">MINOR</Badge>}
                  </td>
                  <td className="p-4 font-mono text-xs text-blue-700">
                    {defect.requirementCode}
                  </td>
                  <td className="p-4 font-mono text-xs text-indigo-700">
                    {defect.testCaseCode}
                  </td>
                  <td className="p-4">
                    {defect.status === 'NEW' && <Badge variant="rose" dot>NEW (Mới)</Badge>}
                    {defect.status === 'ASSIGNED' && <Badge variant="amber" dot>ASSIGNED</Badge>}
                    {defect.status === 'IN_PROGRESS' && <Badge variant="blue" dot>IN_PROGRESS</Badge>}
                    {defect.status === 'RESOLVED' && <Badge variant="indigo" dot>RESOLVED (Đã sửa)</Badge>}
                    {defect.status === 'CLOSED' && <Badge variant="emerald" dot>CLOSED (Đã đóng)</Badge>}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {defect.status !== 'IN_PROGRESS' && defect.status !== 'CLOSED' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onStatusChange(defect.id, 'IN_PROGRESS')}
                        >
                          Xử lý
                        </Button>
                      )}
                      {defect.status === 'IN_PROGRESS' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onStatusChange(defect.id, 'RESOLVED')}
                        >
                          Đã sửa
                        </Button>
                      )}
                      {defect.status === 'RESOLVED' && (
                        <Button
                          size="sm"
                          variant="primary"
                          icon={<CheckCircle className="w-3.5 h-3.5" />}
                          onClick={() => onStatusChange(defect.id, 'CLOSED')}
                        >
                          Đóng lỗi
                        </Button>
                      )}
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
