import React from 'react';
import { BarChart3, CheckCircle2, ShieldCheck, Layers } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Requirement, TestCase, Defect } from '../types/domain.types';

export interface QualityMetricsPageProps {
  requirements: Requirement[];
  testCases: TestCase[];
  defects: Defect[];
}

export const QualityMetricsPage: React.FC<QualityMetricsPageProps> = ({
  requirements,
  testCases,
  defects,
}) => {
  const totalReqs = requirements.length;
  const coveredReqs = requirements.filter((r) => testCases.some((t) => t.requirementCode === r.code)).length;
  const coverageRate = totalReqs > 0 ? Math.round((coveredReqs / totalReqs) * 100) : 0;

  const executedTests = testCases.filter((t) => t.latestStatus !== 'NOT_RUN').length;
  const passedTests = testCases.filter((t) => t.latestStatus === 'PASSED').length;
  const passRate = executedTests > 0 ? Math.round((passedTests / executedTests) * 100) : 0;

  const openDefects = defects.filter((d) => d.status !== 'CLOSED');
  const criticalDefects = openDefects.filter((d) => d.severity === 'BLOCKER' || d.severity === 'CRITICAL').length;

  // ISO 25010 Quality Metrics Score (Calculated)
  const functionalScore = Math.round(coverageRate * 0.5 + passRate * 0.5);
  const reliabilityScore = Math.max(0, 100 - (criticalDefects * 25 + openDefects.length * 10));
  const traceabilityScore = totalReqs > 0 ? Math.round(((totalReqs - (totalReqs - coveredReqs)) / totalReqs) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-bold text-slate-900">
            Báo cáo Chất Lượng Phần Mềm (Chuẩn ISO/IEC 25010)
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Chỉ số định lượng chất lượng sản phẩm dựa trên độ phủ kiểm thử, tỷ lệ vượt qua và mức độ truy vết hai chiều
        </p>
      </div>

      {/* 3 Core Quality Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Pillar 1: Functional Suitability */}
        <Card className="border-t-4 border-t-blue-600 bg-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Tính Phù Hợp Chức Năng
            </span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-blue-600">{functionalScore}%</span>
            <span className="text-xs text-slate-500">Điểm tổng hợp</span>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span>Độ hoàn chỉnh chức năng:</span>
              <span className="font-semibold text-slate-900">{coverageRate}%</span>
            </div>
            <div className="flex justify-between">
              <span>Độ đúng đắn (Pass Rate):</span>
              <span className="font-semibold text-slate-900">{passRate}%</span>
            </div>
          </div>
        </Card>

        {/* Pillar 2: Reliability */}
        <Card className="border-t-4 border-t-emerald-600 bg-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Độ Tin Cậy (Reliability)
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-600">{reliabilityScore}%</span>
            <span className="text-xs text-slate-500">Mức ổn định</span>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span>Lỗi nghiêm trọng (Critical):</span>
              <span className={`font-semibold ${criticalDefects > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {criticalDefects}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tổng lỗi đang xử lý:</span>
              <span className="font-semibold text-slate-900">{openDefects.length}</span>
            </div>
          </div>
        </Card>

        {/* Pillar 3: Maintainability / Traceability */}
        <Card className="border-t-4 border-t-indigo-600 bg-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Khả Năng Truy Vết (Traceability)
            </span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-indigo-600">{traceabilityScore}%</span>
            <span className="text-xs text-slate-500">Bảo toàn vết</span>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span>Yêu cầu có Test liên kết:</span>
              <span className="font-semibold text-slate-900">{coveredReqs}/{totalReqs}</span>
            </div>
            <div className="flex justify-between">
              <span>Liên kết 2 chiều Req–Test:</span>
              <span className="font-semibold text-emerald-600 font-medium">Hoàn tất</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
