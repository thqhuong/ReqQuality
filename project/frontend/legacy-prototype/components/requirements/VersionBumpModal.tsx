import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { Requirement, TestCase } from '../../types/domain.types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export interface VersionBumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: Requirement | null;
  testCases: TestCase[];
  bumpType: 'MINOR' | 'MAJOR';
  onBumpTypeChange: (type: 'MINOR' | 'MAJOR') => void;
  bumpReason: string;
  onBumpReasonChange: (reason: string) => void;
  onConfirm: () => void;
}

export const VersionBumpModal: React.FC<VersionBumpModalProps> = ({
  isOpen,
  onClose,
  requirement,
  testCases,
  bumpType,
  onBumpTypeChange,
  bumpReason,
  onBumpReasonChange,
  onConfirm,
}) => {
  if (!requirement) return null;

  const currentVer = requirement.version;
  let nextVer = 'v1.1';
  if (bumpType === 'MAJOR') {
    const majorNum = parseInt(currentVer.replace('v', '').split('.')[0], 10) || 1;
    nextVer = `v${majorNum + 1}.0`;
  } else {
    const parts = currentVer.replace('v', '').split('.');
    const minorNum = parseInt(parts[1], 10) || 0;
    nextVer = `v${parts[0]}.${minorNum + 1}`;
  }

  const linkedTests = testCases.filter((t) => t.requirementCode === requirement.code);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-lg"
      title={
        <div className="flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-indigo-600" />
          <span>Nâng phiên bản Yêu cầu & Phân tích tác động</span>
        </div>
      }
      subtitle={`Yêu cầu: ${requirement.code} — Phiên bản hiện tại: ${requirement.version}`}
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={onConfirm}
            disabled={!bumpReason.trim()}
          >
            Xác nhận nâng lên {nextVer}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-xs sm:text-sm">
        {/* Version Bump Type Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Loại thay đổi phiên bản (Semantic Versioning):
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onBumpTypeChange('MINOR')}
              className={`p-3 rounded-xl border text-left btn-press cursor-pointer ${
                bumpType === 'MINOR'
                  ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="font-bold text-xs">Minor Version</div>
              <div className="text-[11px] text-slate-500 mt-1">
                Sửa đổi nhỏ, bổ sung tiêu chí nghiệm thu không phá vỡ kiến trúc cũ
              </div>
            </button>

            <button
              type="button"
              onClick={() => onBumpTypeChange('MAJOR')}
              className={`p-3 rounded-xl border text-left btn-press cursor-pointer ${
                bumpType === 'MAJOR'
                  ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="font-bold text-xs">Major Version</div>
              <div className="text-[11px] text-slate-500 mt-1">
                Thay đổi cốt lõi phạm vi, tác động trực tiếp toàn bộ chuỗi kiểm thử
              </div>
            </button>
          </div>
        </div>

        {/* Reason Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Lý do thay đổi yêu cầu <span className="text-rose-500">*</span>:
          </label>
          <textarea
            rows={3}
            placeholder="Ví dụ: Bổ sung tiêu chuẩn bảo mật OWASP, điều chỉnh cơ chế cấp JWT..."
            value={bumpReason}
            onChange={(e) => onBumpReasonChange(e.target.value)}
            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
          />
        </div>

        {/* Impact Analysis Warning */}
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Cơ chế Phân tích tác động tự động (Impact Analysis Engine):</span>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-slate-700 text-[11px]">
            <li>
              Yêu cầu sẽ chuyển trạng thái sang <span className="font-bold text-amber-700">CHỜ PHÊ DUYỆT (UNDER_REVIEW)</span>.
            </li>
            <li>
              Tất cả <span className="font-bold text-slate-900">{linkedTests.length} ca kiểm thử</span> liên kết sẽ tự động chuyển cờ <span className="font-bold text-amber-700">[Cần rà soát]</span>.
            </li>
            <li>
              Tạo bản ghi bất biến trong lịch sử phiên bản (`RequirementVersion`) phục vụ truy vết và đối soát.
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
};
