import React from 'react';
import { Check, RefreshCw, GitBranch, AlertTriangle, Bug } from 'lucide-react';
import { Requirement, TestCase, Defect, User } from '../../types/domain.types';
import { Drawer } from '../common/Drawer';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export interface RequirementDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: Requirement | null;
  currentUser: User;
  testCases: TestCase[];
  defects: Defect[];
  onApprove: (reqCode: string) => void;
  onRequestVersionBump: (req: Requirement) => void;
}

export const RequirementDetailDrawer: React.FC<RequirementDetailDrawerProps> = ({
  isOpen,
  onClose,
  requirement,
  currentUser,
  testCases,
  defects,
  onApprove,
  onRequestVersionBump,
}) => {
  if (!requirement) return null;

  const linkedTests = testCases.filter((t) => t.requirementCode === requirement.code);
  const linkedBugs = defects.filter((d) => d.requirementCode === requirement.code);

  const canApprove =
    currentUser.role === 'PROJECT_MANAGER' &&
    (requirement.status === 'UNDER_REVIEW' || requirement.status === 'DRAFT');

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      widthClass="max-w-2xl"
      title={
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-sm px-2.5 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
            {requirement.code}
          </span>
          <span className="text-base sm:text-lg font-bold text-slate-900 truncate max-w-sm">
            {requirement.title}
          </span>
        </div>
      }
      subtitle={
        <div className="flex items-center gap-2 mt-1">
          <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold">
            {requirement.version}
          </span>
          {requirement.status === 'APPROVED' && <Badge variant="emerald" dot>Đã phê duyệt</Badge>}
          {requirement.status === 'UNDER_REVIEW' && <Badge variant="amber" dot>Chờ phê duyệt</Badge>}
          {requirement.status === 'IN_DEVELOPMENT' && <Badge variant="blue" dot>Đang phát triển</Badge>}
          {requirement.status === 'VERIFIED' && <Badge variant="indigo" dot>Đã kiểm định</Badge>}
          {requirement.status === 'DRAFT' && <Badge variant="slate" dot>Soạn nháp</Badge>}
        </div>
      }
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Đóng panel
          </Button>

          {canApprove && (
            <Button
              variant="primary"
              size="md"
              icon={<Check className="w-4 h-4" />}
              onClick={() => onApprove(requirement.code)}
            >
              Phê duyệt (PM)
            </Button>
          )}

          <Button
            variant="outline"
            size="md"
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={() => onRequestVersionBump(requirement)}
          >
            Nâng phiên bản
          </Button>
        </>
      }
    >
      {/* 1. Metadata Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-white rounded-xl border border-slate-200 text-xs shadow-xs">
        <div>
          <span className="text-slate-500 block mb-1">Loại yêu cầu</span>
          <span className="font-semibold text-slate-800">{requirement.type}</span>
        </div>
        <div>
          <span className="text-slate-500 block mb-1">Độ ưu tiên</span>
          <span className="font-semibold text-rose-600">{requirement.priority}</span>
        </div>
        <div>
          <span className="text-slate-500 block mb-1">Story Points</span>
          <span className="font-semibold text-slate-800">{requirement.storyPoints} SP</span>
        </div>
        <div>
          <span className="text-slate-500 block mb-1">Tác giả</span>
          <span className="font-semibold text-slate-800">{requirement.author}</span>
        </div>
      </div>

      {/* 2. Detailed Description */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          Mô tả chi tiết (Description)
        </h4>
        <div className="p-4 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line shadow-xs">
          {requirement.description}
        </div>
      </div>

      {/* 3. Acceptance Criteria (AC) - S2-02 Standard */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center justify-between">
          <span>Tiêu chí nghiệm thu (Acceptance Criteria)</span>
          <span className="text-[11px] font-normal text-blue-600 font-mono">Given-When-Then</span>
        </h4>
        <div className="p-4 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 leading-relaxed font-mono whitespace-pre-line shadow-xs">
          {requirement.acceptanceCriteria || 'Chưa thiết lập tiêu chí nghiệm thu chi tiết.'}
        </div>
      </div>

      {/* 4. Linked Test Cases */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
          <GitBranch className="w-3.5 h-3.5 text-indigo-600" />
          <span>Ca kiểm thử liên kết ({linkedTests.length})</span>
        </h4>
        {linkedTests.length === 0 ? (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>Yêu cầu mồ côi: Chưa có ca kiểm thử nào được liên kết với yêu cầu này.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {linkedTests.map((t) => (
              <div
                key={t.id}
                className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-blue-700">{t.code}</span>
                    <span className="text-slate-800 font-medium">{t.title}</span>
                  </div>
                  {t.needsReview && (
                    <span className="text-[11px] text-amber-700 font-medium mt-0.5 inline-block">
                      ⚠ Cần rà soát lại do requirement đã thay đổi phiên bản
                    </span>
                  )}
                </div>
                <Badge variant={t.latestStatus === 'PASSED' ? 'emerald' : t.latestStatus === 'FAILED' ? 'rose' : 'slate'}>
                  {t.latestStatus}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Linked Defects */}
      {linkedBugs.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
            <Bug className="w-3.5 h-3.5 text-rose-600" />
            <span>Lỗi phát sinh liên quan ({linkedBugs.length})</span>
          </h4>
          <div className="space-y-2">
            {linkedBugs.map((bug) => (
              <div
                key={bug.id}
                className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-rose-700">{bug.code}</span>
                    <span className="text-slate-900">{bug.title}</span>
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Mức độ: {bug.severity} • Ca test: {bug.testCaseCode}
                  </div>
                </div>
                <Badge variant={bug.status === 'CLOSED' ? 'emerald' : 'rose'}>
                  {bug.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Version History Audit Trail */}
      {requirement.history && requirement.history.length > 0 && (
        <div className="space-y-2 border-t border-slate-200 pt-4">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Lịch sử phiên bản (Audit Trail)
          </h4>
          <div className="space-y-2.5">
            {requirement.history.map((h, index) => (
              <div
                key={index}
                className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-indigo-700">{h.version}</span>
                  <span className="text-slate-400 text-[11px]">{h.date} • bởi {h.modifiedBy}</span>
                </div>
                <div className="text-slate-800 font-medium">{h.title}</div>
                <div className="text-slate-600 text-[11px] italic">
                  Lý do đổi: "{h.changeReason}"
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Drawer>
  );
};
