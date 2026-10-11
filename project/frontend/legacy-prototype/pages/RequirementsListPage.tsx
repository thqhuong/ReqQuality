import React from 'react';
import { Search, Plus, Eye, RefreshCw, FileText } from 'lucide-react';
import { Requirement, TestCase, Defect } from '../types/domain.types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export interface RequirementsListPageProps {
  requirements: Requirement[];
  testCases: TestCase[];
  defects: Defect[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  typeFilter: string;
  onTypeFilterChange: (t: string) => void;
  statusFilter: string;
  onStatusFilterChange: (s: string) => void;
  onSelectRequirement: (req: Requirement) => void;
  onRequestVersionBump: (req: Requirement) => void;
  onNewRequirement?: () => void;
}

export const RequirementsListPage: React.FC<RequirementsListPageProps> = ({
  requirements,
  testCases,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  onSelectRequirement,
  onRequestVersionBump,
  onNewRequirement,
}) => {
  // Filter logic
  const filteredReqs = requirements.filter((req) => {
    const matchesSearch =
      req.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === 'ALL' || req.type === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Controls Bar (Figma Frame 5:9 - Light Mode) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm theo mã, tiêu đề hoặc nội dung..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors shadow-2xs"
          />
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer shadow-2xs"
          >
            <option value="ALL">Tất cả loại yêu cầu</option>
            <option value="FUNCTIONAL">Functional (Chức năng)</option>
            <option value="NON_FUNCTIONAL">Non-Functional (Phi chức năng)</option>
            <option value="USER_STORY">User Story</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer shadow-2xs"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="APPROVED">Đã phê duyệt</option>
            <option value="UNDER_REVIEW">Chờ phê duyệt</option>
            <option value="IN_DEVELOPMENT">Đang phát triển</option>
            <option value="VERIFIED">Đã kiểm thử</option>
            <option value="DRAFT">Soạn nháp</option>
          </select>

          {/* Add Requirement Button */}
          {onNewRequirement && (
            <Button
              variant="primary"
              size="md"
              icon={<Plus className="w-4 h-4" />}
              onClick={onNewRequirement}
            >
              Tạo yêu cầu mới
            </Button>
          )}
        </div>
      </div>

      {/* Requirements Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold text-xs tracking-wider uppercase">
              <th className="p-4 min-w-[140px]">Mã SRS</th>
              <th className="p-4 min-w-[280px]">Tiêu đề yêu cầu</th>
              <th className="p-4 min-w-[90px]">Phiên bản</th>
              <th className="p-4 min-w-[110px]">Độ ưu tiên</th>
              <th className="p-4 min-w-[140px]">Trạng thái</th>
              <th className="p-4 min-w-[160px]">Kiểm thử liên kết</th>
              <th className="p-4 min-w-[140px]">Người phụ trách</th>
              <th className="p-4 min-w-[130px] text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredReqs.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-400">
                  <FileText className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  Không tìm thấy yêu cầu nào phù hợp.
                </td>
              </tr>
            ) : (
              filteredReqs.map((req) => {
                const linkedTests = testCases.filter((t) => t.requirementCode === req.code);
                const passCount = linkedTests.filter((t) => t.latestStatus === 'PASSED').length;
                const totalTests = linkedTests.length;
                const passRate = totalTests > 0 ? Math.round((passCount / totalTests) * 100) : 0;

                return (
                  <tr
                    key={req.id}
                    className="table-row-interactive hover:bg-slate-50/80 transition-colors"
                  >
                    {/* Code */}
                    <td className="p-4">
                      <span className="font-mono text-xs px-2.5 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                        {req.code}
                      </span>
                    </td>

                    {/* Title & Description preview */}
                    <td className="p-4">
                      <div
                        onClick={() => onSelectRequirement(req)}
                        className="font-medium text-slate-900 hover:text-blue-600 cursor-pointer transition-colors"
                      >
                        {req.title}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {req.description}
                      </div>
                    </td>

                    {/* Version */}
                    <td className="p-4">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold">
                        {req.version}
                      </span>
                    </td>

                    {/* Priority */}
                    <td className="p-4">
                      {req.priority === 'HIGH' && (
                        <Badge variant="rose" size="sm">Cao</Badge>
                      )}
                      {req.priority === 'MEDIUM' && (
                        <Badge variant="amber" size="sm">Trung bình</Badge>
                      )}
                      {req.priority === 'LOW' && (
                        <Badge variant="slate" size="sm">Thấp</Badge>
                      )}
                    </td>

                    {/* Status */}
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
                        <Badge variant="slate" dot>Soạn nháp</Badge>
                      )}
                    </td>

                    {/* Test Coverage & Pass Rate Separated (S2-04 Standards) */}
                    <td className="p-4">
                      {totalTests === 0 ? (
                        <span className="text-xs text-rose-600 font-medium">Chưa có test (0)</span>
                      ) : (
                        <div>
                          <div className="text-xs font-semibold text-slate-800">
                            {totalTests} ca kiểm thử
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                            {passCount}/{totalTests} Đạt ({passRate}%)
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Author & Assignee */}
                    <td className="p-4">
                      <div className="text-xs text-slate-800 font-medium">
                        {req.assignedTo || 'Chưa gán'}
                      </div>
                      <div className="text-[11px] text-slate-500">Tác giả: {req.author}</div>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onSelectRequirement(req)}
                          icon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Chi tiết
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onRequestVersionBump(req)}
                          icon={<RefreshCw className="w-3.5 h-3.5" />}
                          title="Nâng phiên bản"
                        >
                          Nâng v
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
