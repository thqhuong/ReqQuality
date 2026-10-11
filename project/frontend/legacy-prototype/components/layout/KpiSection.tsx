import React from 'react';
import {
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  GitBranch,
} from 'lucide-react';
import { Card } from '../common/Card';

export interface KpiSectionProps {
  totalReqs: number;
  coveredReqs: number;
  coverageRate: number;
  passedTests: number;
  executedTests: number;
  passRate: number;
  openDefectsCount: number;
  orphanCount: number;
}

export const KpiSection: React.FC<KpiSectionProps> = ({
  totalReqs,
  coveredReqs,
  coverageRate,
  passedTests,
  executedTests,
  passRate,
  openDefectsCount,
  orphanCount,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* KPI 1: Tổng yêu cầu */}
      <Card interactive className="stagger-item stagger-1">
        <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
          <span>Tổng số yêu cầu</span>
          <FileCheck className="w-4 h-4 text-blue-600" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 tracking-tight">{totalReqs}</span>
          <span className="text-xs text-slate-500">SRS items</span>
        </div>
        <div className="mt-2 text-[11px] text-blue-600 flex items-center gap-1 font-medium">
          <span>Phiên bản hiện hành: v1.1</span>
        </div>
      </Card>

      {/* KPI 2: Độ bao phủ kiểm thử */}
      <Card interactive className="stagger-item stagger-2">
        <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
          <span>Bao phủ kiểm thử</span>
          <GitBranch className="w-4 h-4 text-indigo-600" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-slate-900 tracking-tight">{coverageRate}%</span>
          <span className="text-xs text-slate-500">
            ({coveredReqs}/{totalReqs} reqs)
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
          <div
            className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${coverageRate}%` }}
          />
        </div>
      </Card>

      {/* KPI 3: Tỷ lệ test đạt */}
      <Card interactive className="stagger-item stagger-3">
        <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
          <span>Tỷ lệ Test đạt</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-emerald-600 tracking-tight">{passRate}%</span>
          <span className="text-xs text-slate-500">
            ({passedTests}/{executedTests} test)
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${passRate}%` }}
          />
        </div>
      </Card>

      {/* KPI 4: Lỗi đang mở */}
      <Card interactive className="stagger-item stagger-4">
        <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
          <span>Lỗi đang mở</span>
          <AlertTriangle className="w-4 h-4 text-amber-600" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-amber-600 tracking-tight">{openDefectsCount}</span>
          <span className="text-xs text-slate-500">defects</span>
        </div>
        <div className="mt-2 text-[11px] text-amber-700 font-medium">
          {openDefectsCount > 0 ? 'Cần giải quyết trước release' : 'Hệ thống ổn định'}
        </div>
      </Card>

      {/* KPI 5: Yêu cầu mồ côi */}
      <Card interactive className="stagger-item stagger-5">
        <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
          <span>Yêu cầu mồ côi</span>
          <ShieldAlert className="w-4 h-4 text-rose-600" />
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-rose-600 tracking-tight">{orphanCount}</span>
          <span className="text-xs text-slate-500">chưa có test</span>
        </div>
        <div className="mt-2 text-[11px] text-rose-600 font-medium">
          {orphanCount > 0 ? 'Rủi ro bỏ sót kiểm thử' : 'Toàn diện 100%'}
        </div>
      </Card>
    </div>
  );
};
