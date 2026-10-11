import React, { useState } from 'react';
import { Play, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { TestCase, TestStatus } from '../../types/domain.types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export interface TestExecutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  testCase: TestCase | null;
  onCompleteExecution: (
    testCaseCode: string,
    outcome: TestStatus,
    executionNotes: string,
    createDefect: boolean,
    defectTitle: string
  ) => void;
}

export const TestExecutionModal: React.FC<TestExecutionModalProps> = ({
  isOpen,
  onClose,
  testCase,
  onCompleteExecution,
}) => {
  const [outcome, setOutcome] = useState<TestStatus>('PASSED');
  const [notes, setNotes] = useState('');
  const [createDefect, setCreateDefect] = useState(false);
  const [defectTitle, setDefectTitle] = useState('');

  if (!testCase) return null;

  const handleSave = () => {
    onCompleteExecution(
      testCase.code,
      outcome,
      notes,
      createDefect && outcome === 'FAILED',
      defectTitle || `Lỗi phát sinh khi thực thi ${testCase.code}`
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      title={
        <div className="flex items-center gap-2">
          <Play className="w-5 h-5 text-emerald-600" />
          <span>Thực thi Ca kiểm thử: {testCase.code}</span>
        </div>
      }
      subtitle={`Yêu cầu kiểm thử: ${testCase.requirementCode} — Độ ưu tiên: ${testCase.priority}`}
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Đóng
          </Button>
          <Button variant="primary" size="md" onClick={handleSave}>
            Lưu kết quả chạy test
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-xs sm:text-sm">
        {/* Test Title & Preconditions */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
          <div className="text-slate-500 text-xs">Mục tiêu:</div>
          <div className="font-semibold text-slate-800">{testCase.title}</div>
          <div className="text-slate-500 text-xs mt-2">Điều kiện tiên quyết:</div>
          <div className="text-slate-700 text-xs italic">{testCase.preconditions}</div>
        </div>

        {/* Steps */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Các bước thực hiện (Test Steps):
          </div>
          <div className="space-y-1.5">
            {testCase.steps.map((s) => (
              <div
                key={s.step}
                className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-start gap-2 text-xs shadow-xs"
              >
                <span className="font-mono font-bold text-blue-600 shrink-0">#{s.step}</span>
                <span className="text-slate-800">{s.action}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Expected Result */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs space-y-1">
          <span className="font-bold text-blue-800">Kết quả kỳ vọng (Expected Result):</span>
          <p className="text-slate-700">{testCase.expectedResult}</p>
        </div>

        {/* Select Result Outcome */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Kết quả thực tế lượt chạy này:
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setOutcome('PASSED')}
              className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 btn-press cursor-pointer ${
                outcome === 'PASSED'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>PASSED (Đạt)</span>
            </button>

            <button
              type="button"
              onClick={() => setOutcome('FAILED')}
              className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 btn-press cursor-pointer ${
                outcome === 'FAILED'
                  ? 'bg-rose-50 border-rose-500 text-rose-800 font-bold shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <XCircle className="w-4 h-4 text-rose-600" />
              <span>FAILED (Thất bại)</span>
            </button>

            <button
              type="button"
              onClick={() => setOutcome('BLOCKED')}
              className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 btn-press cursor-pointer ${
                outcome === 'BLOCKED'
                  ? 'bg-amber-50 border-amber-500 text-amber-800 font-bold shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>BLOCKED (Tắc)</span>
            </button>
          </div>
        </div>

        {/* Failure: option to log Defect */}
        {outcome === 'FAILED' && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="createDefect"
                checked={createDefect}
                onChange={(e) => setCreateDefect(e.target.checked)}
                className="rounded border-rose-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <label htmlFor="createDefect" className="font-semibold text-rose-900 cursor-pointer">
                Tự động mở Defect mới và liên kết chuỗi truy vết
              </label>
            </div>

            {createDefect && (
              <input
                type="text"
                placeholder="Tiêu đề lỗi phát hiện được..."
                value={defectTitle}
                onChange={(e) => setDefectTitle(e.target.value)}
                className="w-full p-2 bg-white border border-rose-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-rose-500 shadow-xs"
              />
            )}
          </div>
        )}

        {/* Execution Notes */}
        <div>
          <label className="block text-xs text-slate-600 mb-1">Ghi chú lượt chạy (tùy chọn):</label>
          <input
            type="text"
            placeholder="Môi trường test, log chi tiết hoặc dữ liệu thử..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-xs"
          />
        </div>
      </div>
    </Modal>
  );
};
