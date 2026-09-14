import React, { useState } from 'react';
import {
  CURRENT_PROJECT,
  INITIAL_USERS,
  INITIAL_REQUIREMENTS,
  INITIAL_TEST_CASES,
  INITIAL_DEFECTS,
  Requirement,
  TestCase,
  Defect,
  User,
} from './data/mockData';
import {
  Layers,
  FileCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  GitBranch,
  ShieldAlert,
  BarChart3,
  RefreshCw,
  Plus,
  Play,
  ArrowRight,
  ExternalLink,
  Search,
  Check,
  Clock,
  UserCheck,
  Award,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'matrix' | 'requirements' | 'tests' | 'defects' | 'dashboard'>('matrix');
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]); // Default to Quoc Huong (PM)
  const [requirements, setRequirements] = useState<Requirement[]>(INITIAL_REQUIREMENTS);
  const [testCases, setTestCases] = useState<TestCase[]>(INITIAL_TEST_CASES);
  const [defects, setDefects] = useState<Defect[]>(INITIAL_DEFECTS);
  
  // Modals & Drawers state
  const [selectedReqForHistory, setSelectedReqForHistory] = useState<Requirement | null>(null);
  const [impactMessage, setImpactMessage] = useState<string | null>(null);
  const [executingTest, setExecutingTest] = useState<TestCase | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate Metrics
  const totalReqs = requirements.length;
  const coveredReqs = requirements.filter((r) => testCases.some((t) => t.requirementCode === r.code)).length;
  const coverageRate = Math.round((coveredReqs / totalReqs) * 100);
  const orphanCount = totalReqs - coveredReqs;

  const totalTests = testCases.length;
  const passedTests = testCases.filter((t) => t.latestStatus === 'PASSED').length;
  const passRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

  const openDefects = defects.filter((d) => d.status !== 'CLOSED');

  // Handler: Run Impact Analysis Simulation
  const handleSimulateImpact = (reqCode: string) => {
    setRequirements((prev) =>
      prev.map((r) => {
        if (r.code === reqCode) {
          const newVer = r.version === 'v1.1' ? 'v1.2' : 'v1.1';
          return {
            ...r,
            version: newVer,
            status: 'UNDER_REVIEW',
            history: [
              ...(r.history || []),
              {
                version: r.version,
                title: r.title,
                description: r.description,
                changeReason: 'Cập nhật logic nghiệp vụ & kích hoạt phân tích tác động.',
                modifiedBy: currentUser.name,
                date: 'Hôm nay',
              },
            ],
          };
        }
        return r;
      })
    );

    // Flag linked test cases with needsReview = true
    setTestCases((prev) =>
      prev.map((t) => (t.requirementCode === reqCode ? { ...t, needsReview: true } : t))
    );

    setImpactMessage(
      `🔔 Động cơ Phân tích Tác động: Yêu cầu ${reqCode} đã nâng phiên bản. Tất cả các ca kiểm thử liên kết đã được tự động gắn cờ "CẦN RÀ SOÁT (NEEDS REVIEW)"!`
    );
    setTimeout(() => setImpactMessage(null), 7000);
  };

  // Handler: Resolve / Transition Defect
  const handleTransitionDefect = (defectId: string, nextStatus: Defect['status']) => {
    setDefects((prev) =>
      prev.map((d) => (d.id === defectId ? { ...d, status: nextStatus } : d))
    );
  };

  // Handler: Log Test Execution
  const handleExecuteTest = (status: 'PASSED' | 'FAILED') => {
    if (!executingTest) return;
    setTestCases((prev) =>
      prev.map((t) => (t.id === executingTest.id ? { ...t, latestStatus: status, needsReview: false } : t))
    );

    if (status === 'FAILED') {
      // Prompt auto-generate bug
      const newBugCode = `ECOMM-BUG-00${defects.length + 1}`;
      const newBug: Defect = {
        id: `def-${Date.now()}`,
        code: newBugCode,
        testCaseCode: executingTest.code,
        requirementCode: executingTest.requirementCode,
        title: `Phát sinh lỗi tại ca kiểm thử ${executingTest.code}`,
        description: `Ca kiểm thử thất bại khi thực hiện: "${executingTest.title}". Cần kiểm tra lại logic backend.`,
        stepsToReproduce: executingTest.steps.map((s) => `${s.step}. ${s.action}`).join('\n'),
        severity: 'CRITICAL',
        priority: 'HIGH',
        status: 'NEW',
        reporter: currentUser.name,
      };
      setDefects((prev) => [newBug, ...prev]);
      setImpactMessage(`⚠️ Ca kiểm thử thất bại! Hệ thống đã tự động tạo Báo cáo Lỗi ${newBugCode} và liên kết vào chuỗi truy vết.`);
      setTimeout(() => setImpactMessage(null), 6000);
    }
    setExecutingTest(null);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-[#0d1322]/90 backdrop-blur-md sticky top-0 z-40 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <span className="font-extrabold text-lg text-white tracking-tight">ReqQuality</span>
                <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  SE121 Capstone 1
                </span>
                <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Nhóm 05
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {CURRENT_PROJECT.name} • GVHD: <span className="text-slate-300 font-medium">{CURRENT_PROJECT.advisor}</span>
              </p>
            </div>
          </div>

          {/* User Role Switcher */}
          <div className="flex items-center space-x-3 bg-slate-900/80 border border-slate-800 rounded-xl p-1.5 px-3">
            <UserCheck className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-400">Đang thao tác:</span>
            <select
              value={currentUser.id}
              onChange={(e) => {
                const found = INITIAL_USERS.find((u) => u.id === e.target.value);
                if (found) setCurrentUser(found);
              }}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
            >
              {INITIAL_USERS.map((user) => (
                <option key={user.id} value={user.id} className="bg-slate-900 text-white">
                  {user.name} ({user.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Global Impact Notification Banner */}
      {impactMessage && (
        <div className="bg-amber-950/80 border-b border-amber-500/30 text-amber-200 px-6 py-2.5 text-xs flex items-center justify-center space-x-2 animate-pulse">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>{impactMessage}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {/* KPI Stats Bar */}
        <section className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="glass-card rounded-xl p-4 flex items-center justify-between border-l-4 border-l-blue-500">
            <div>
              <p className="text-xs font-medium text-slate-400">Tổng Yêu Cầu</p>
              <h3 className="text-2xl font-bold text-white mt-0.5">{totalReqs}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">3 Functional • 1 NFR</p>
            </div>
            <FileCheck className="w-8 h-8 text-blue-400/50" />
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center justify-between border-l-4 border-l-indigo-500">
            <div>
              <p className="text-xs font-medium text-slate-400">Bao Phủ Kiểm Thử</p>
              <h3 className="text-2xl font-bold text-indigo-400 mt-0.5">{coverageRate}%</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{coveredReqs}/{totalReqs} yêu cầu có test</p>
            </div>
            <GitBranch className="w-8 h-8 text-indigo-400/50" />
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
            <div>
              <p className="text-xs font-medium text-slate-400">Tỷ Lệ Test Pass</p>
              <h3 className="text-2xl font-bold text-emerald-400 mt-0.5">{passRate}%</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">{passedTests}/{totalTests} ca kiểm thử đạt</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-emerald-400/50" />
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center justify-between border-l-4 border-l-rose-500">
            <div>
              <p className="text-xs font-medium text-slate-400">Lỗi Đang Mở (Defects)</p>
              <h3 className="text-2xl font-bold text-rose-400 mt-0.5">{openDefects.length}</h3>
              <p className="text-[11px] text-rose-400/70 mt-0.5">1 Lỗi Critical cần sửa</p>
            </div>
            <ShieldAlert className="w-8 h-8 text-rose-400/50" />
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center justify-between border-l-4 border-l-amber-500">
            <div>
              <p className="text-xs font-medium text-slate-400">Yêu Cầu Mồ Côi</p>
              <h3 className="text-2xl font-bold text-amber-400 mt-0.5">{orphanCount}</h3>
              <p className="text-[11px] text-amber-400/70 mt-0.5">Chưa có test case!</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-amber-400/50" />
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 space-x-1">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all ${
              activeTab === 'matrix'
                ? 'bg-blue-600/10 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Ma Trận Truy Vết Hai Chiều (Traceability Matrix)</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-blue-500/20 text-blue-300">Cốt lõi ĐA1</span>
          </button>

          <button
            onClick={() => setActiveTab('requirements')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all ${
              activeTab === 'requirements'
                ? 'bg-blue-600/10 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Quản Lý Yêu Cầu & Phiên Bản ({requirements.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('tests')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all ${
              activeTab === 'tests'
                ? 'bg-blue-600/10 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Kế Hoạch & Ca Kiểm Thử ({testCases.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('defects')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all ${
              activeTab === 'defects'
                ? 'bg-blue-600/10 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Theo Dõi Lỗi / Bug Tracking ({defects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-all ${
              activeTab === 'dashboard'
                ? 'bg-blue-600/10 text-blue-400 border-b-2 border-blue-500'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Chỉ Số Chất Lượng ISO 25010</span>
          </button>
        </div>

        {/* TAB 1: TRACEABILITY MATRIX */}
        {activeTab === 'matrix' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <span>Ma Trận Truy Vết Hai Chiều (Bidirectional Traceability Matrix)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Chuỗi liên kết khép kín: <code className="text-blue-400">Requirement → Test Case → Defect / Bug</code>. Bấm "Nâng Phiên Bản & Phân Tích Tác Động" để xem cơ chế phát hiện tác động tự động.
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-xl overflow-hidden border border-slate-800">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/90 text-slate-400 uppercase text-[11px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3.5 pl-4">Yêu Cầu (Requirement)</th>
                      <th className="p-3.5">Phiên Bản & Trạng Thái</th>
                      <th className="p-3.5">Ca Kiểm Thử Liên Kết (Test Cases)</th>
                      <th className="p-3.5">Báo Cáo Lỗi (Defects / Bugs)</th>
                      <th className="p-3.5">Tình Trạng Truy Vết</th>
                      <th className="p-3.5 text-right pr-4">Hành Động Tác Động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {requirements.map((req) => {
                      const linkedTests = testCases.filter((t) => t.requirementCode === req.code);
                      const linkedBugs = defects.filter((d) => d.requirementCode === req.code);
                      const isOrphan = linkedTests.length === 0;
                      const hasFailingTest = linkedTests.some((t) => t.latestStatus === 'FAILED');
                      const hasNeedsReview = linkedTests.some((t) => t.needsReview);

                      return (
                        <tr key={req.id} className="hover:bg-slate-800/30 transition-colors">
                          {/* Requirement Info */}
                          <td className="p-3.5 pl-4">
                            <div className="font-semibold text-white flex items-center space-x-2">
                              <span className="font-mono text-blue-400">{req.code}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                {req.type === 'FUNCTIONAL' ? 'FR' : 'NFR'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-300 line-clamp-1 mt-0.5">{req.title}</div>
                          </td>

                          {/* Version & Status */}
                          <td className="p-3.5">
                            <div className="flex items-center space-x-1.5">
                              <span className="font-mono font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                                {req.version}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                  req.status === 'APPROVED'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : req.status === 'IN_DEVELOPMENT'
                                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>
                          </td>

                          {/* Linked Test Cases */}
                          <td className="p-3.5">
                            {isOrphan ? (
                              <span className="text-amber-400/80 italic flex items-center space-x-1 text-[11px]">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>Chưa có test case (Mồ côi)</span>
                              </span>
                            ) : (
                              <div className="space-y-1.5">
                                {linkedTests.map((t) => (
                                  <div key={t.id} className="flex items-center space-x-2">
                                    <span className="font-mono text-[11px] text-slate-300">{t.code}:</span>
                                    <span
                                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                                        t.latestStatus === 'PASSED'
                                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                          : t.latestStatus === 'FAILED'
                                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                          : 'bg-slate-800 text-slate-400'
                                      }`}
                                    >
                                      {t.latestStatus}
                                    </span>
                                    {t.needsReview && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse font-semibold">
                                        Cần rà soát!
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>

                          {/* Linked Defects */}
                          <td className="p-3.5">
                            {linkedBugs.length === 0 ? (
                              <span className="text-slate-500 text-[11px]">Không có lỗi</span>
                            ) : (
                              <div className="space-y-1">
                                {linkedBugs.map((bug) => (
                                  <div key={bug.id} className="flex items-center space-x-2">
                                    <span className="font-mono text-rose-400 font-semibold">{bug.code}</span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                      {bug.severity}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">({bug.status})</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>

                          {/* Traceability Assessment */}
                          <td className="p-3.5">
                            {isOrphan ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[11px] font-semibold">
                                <AlertTriangle className="w-3 h-3" />
                                <span>ORPHAN REQ</span>
                              </span>
                            ) : hasFailingTest || linkedBugs.some((b) => b.status !== 'CLOSED') ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[11px] font-semibold">
                                <XCircle className="w-3 h-3" />
                                <span>CÓ LỖI (AT RISK)</span>
                              </span>
                            ) : hasNeedsReview ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[11px] font-semibold">
                                <Clock className="w-3 h-3" />
                                <span>CẦN KIỂM THỬ LẠI</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>VERIFIED</span>
                              </span>
                            )}
                          </td>

                          {/* Impact Simulation Button */}
                          <td className="p-3.5 text-right pr-4">
                            <button
                              onClick={() => handleSimulateImpact(req.code)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 transition flex items-center space-x-1 ml-auto"
                              title="Tạo phiên bản mới và chạy thuật toán phân tích tác động thay đổi"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Nâng Version</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REQUIREMENTS BACKLOG */}
        {activeTab === 'requirements' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Danh Mục Yêu Cầu Phần Mềm (Product Backlog)</h2>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-slate-400">Người phụ trách: Quốc Hướng (Leader)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requirements.map((req) => (
                <div key={req.id} className="glass-card rounded-xl p-5 border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm font-bold text-blue-400">{req.code}</span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 font-bold">
                          {req.version}
                        </span>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {req.storyPoints} Story Points
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-sm mb-2">{req.title}</h3>
                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4">{req.description}</p>
                  </div>

                  <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                    <div className="text-[11px] text-slate-400">
                      Tác giả: <span className="text-slate-200">{req.author}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {req.history && req.history.length > 0 && (
                        <button
                          onClick={() => setSelectedReqForHistory(req)}
                          className="px-2 py-1 text-[11px] rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1"
                        >
                          <Clock className="w-3 h-3 text-indigo-400" />
                          <span>Lịch Sử ({req.history.length})</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleSimulateImpact(req.code)}
                        className="px-2.5 py-1 text-[11px] font-semibold rounded bg-blue-600 hover:bg-blue-500 text-white transition"
                      >
                        Nâng Cấp Phiên Bản
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: TEST CASES & EXECUTIONS */}
        {activeTab === 'tests' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Kế Hoạch & Thư Viện Ca Kiểm Thử (Test Cases)</h2>
                <p className="text-xs text-slate-400">Người phụ trách: Đức Huy (Co-Developer / SQA Lead)</p>
              </div>
            </div>

            <div className="space-y-3">
              {testCases.map((tc) => (
                <div key={tc.id} className="glass-panel rounded-xl p-5 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-sm font-bold text-indigo-400">{tc.code}</span>
                      <span className="text-xs text-slate-400">
                        Liên kết Requirement: <code className="text-blue-400 font-semibold">{tc.requirementCode}</code>
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded ${
                          tc.latestStatus === 'PASSED'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : tc.latestStatus === 'FAILED'
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {tc.latestStatus}
                      </span>
                      {tc.needsReview && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                          CẦN RÀ SOÁT LẠI
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-semibold text-white text-sm mb-2">{tc.title}</h3>

                  <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800/80 mb-3 text-xs space-y-1">
                    <p className="text-slate-400 font-medium">Các bước kiểm thử:</p>
                    {tc.steps.map((s) => (
                      <p key={s.step} className="text-slate-300">
                        <span className="text-blue-400 font-mono font-bold">{s.step}.</span> {s.action}
                      </p>
                    ))}
                    <p className="text-slate-400 font-medium pt-1">Kết quả mong đợi:</p>
                    <p className="text-emerald-300">{tc.expectedResult}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                    <span className="text-slate-400">Người thiết kế: {tc.author}</span>
                    <button
                      onClick={() => setExecutingTest(tc)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center space-x-1.5 transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Thực Thi Kiểm Thử (Run Test)</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: DEFECT TRACKING */}
        {activeTab === 'defects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Bảng Theo Dõi & Xử Lý Lỗi (Defect Tracking Board)</h2>
                <p className="text-xs text-slate-400">
                  Vòng đời lỗi: <code className="text-blue-400">NEW → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED</code>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {defects.map((defect) => (
                <div key={defect.id} className="glass-panel rounded-xl p-5 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-sm font-bold text-rose-400">{defect.code}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {defect.severity}
                      </span>
                      <span className="text-xs text-slate-400">
                        Nguồn: Ca kiểm thử <code className="text-indigo-400">{defect.testCaseCode}</code> trỏ về Yêu cầu{' '}
                        <code className="text-blue-400">{defect.requirementCode}</code>
                      </span>
                    </div>

                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-800 text-amber-300 border border-slate-700">
                      Trạng thái: {defect.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white">{defect.title}</h3>
                  <p className="text-xs text-slate-300">{defect.description}</p>

                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">Các bước tái hiện:</span>
                    <pre className="mt-1 font-mono text-[11px] whitespace-pre-wrap text-slate-300">{defect.stepsToReproduce}</pre>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                    <div className="text-slate-400">
                      Người báo: <span className="text-slate-200">{defect.reporter}</span> • Người xử lý:{' '}
                      <span className="text-slate-200">{defect.assignee || 'Chưa gán'}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {defect.status === 'ASSIGNED' && (
                        <button
                          onClick={() => handleTransitionDefect(defect.id, 'IN_PROGRESS')}
                          className="px-3 py-1 text-xs rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                        >
                          Bắt Đầu Sửa (Start Fix)
                        </button>
                      )}
                      {defect.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleTransitionDefect(defect.id, 'RESOLVED')}
                          className="px-3 py-1 text-xs rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                        >
                          Đã Khắc Phục (Resolve)
                        </button>
                      )}
                      {defect.status === 'RESOLVED' && (
                        <button
                          onClick={() => handleTransitionDefect(defect.id, 'CLOSED')}
                          className="px-3 py-1 text-xs rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                        >
                          Kiểm Thử Lại & Đóng Lỗi (Retest & Close)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: ISO 25010 QUALITY DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Bảng Chỉ Số Đảm Bảo Chất Lượng (ISO/IEC 25010 SQA Dashboard)</h2>
                <p className="text-xs text-slate-400">Nghiên cứu & Thiết lập bởi Nguyễn Lê Đức Huy trong Sprint 1 & 2</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel rounded-xl p-4 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">1. Functional Suitability</span>
                  <span className="text-xs font-bold text-emerald-400">100%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full w-full"></div>
                </div>
                <p className="text-[11px] text-slate-400">Đầy đủ 6 Epics cốt lõi đã cam kết.</p>
              </div>

              <div className="glass-panel rounded-xl p-4 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">2. Performance Efficiency</span>
                  <span className="text-xs font-bold text-emerald-400">112 ms</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full w-[85%]"></div>
                </div>
                <p className="text-[11px] text-slate-400">Độ trễ API &lt; 200ms chuẩn quy định.</p>
              </div>

              <div className="glass-panel rounded-xl p-4 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">3. Security (Bảo mật)</span>
                  <span className="text-xs font-bold text-emerald-400">Đạt Chuẩn</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full w-[95%]"></div>
                </div>
                <p className="text-[11px] text-slate-400">JWT Token + bcrypt + RBAC 3 vai trò.</p>
              </div>

              <div className="glass-panel rounded-xl p-4 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">4. Maintainability (Bảo trì)</span>
                  <span className="text-xs font-bold text-indigo-400">Clean Arch</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full w-[90%]"></div>
                </div>
                <p className="text-[11px] text-slate-400">NestJS Modular + Prisma ORM CSDL.</p>
              </div>
            </div>

            {/* Quality Gates Checklist */}
            <div className="glass-panel rounded-xl p-6 border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center space-x-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Tiêu Chí Cổng Chất Lượng Nghiệm Thu (Acceptance Quality Gate)</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center space-x-2 p-2.5 rounded bg-slate-900/60 border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Zero Blocker Defects (Không có lỗi nghẽn hệ thống)</span>
                </div>
                <div className="flex items-center space-x-2 p-2.5 rounded bg-slate-900/60 border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Ma trận truy vết hai chiều Requirement - Test - Bug hoạt động chuẩn</span>
                </div>
                <div className="flex items-center space-x-2 p-2.5 rounded bg-slate-900/60 border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Bao phủ kiểm thử Unit Test Backend / Frontend đạt &ge; 70%</span>
                </div>
                <div className="flex items-center space-x-2 p-2.5 rounded bg-slate-900/60 border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Hỗ trợ xuất báo cáo tiến độ 2 tuần/lần định dạng PDF cho GVHD</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: RUN TEST EXECUTION */}
      {executingTest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center space-x-2">
              <Play className="w-4 h-4 text-blue-400" />
              <span>Thực Thi Ca Kiểm Thử: {executingTest.code}</span>
            </h3>

            <p className="text-xs text-slate-300">{executingTest.title}</p>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
              <p className="text-slate-400 font-semibold">Kết quả mong đợi:</p>
              <p className="text-emerald-300">{executingTest.expectedResult}</p>
            </div>

            <p className="text-xs text-slate-400">
              Chọn kết quả quan sát được sau khi thực hiện các bước trên môi trường kiểm thử:
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleExecuteTest('PASSED')}
                className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center space-x-2 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kiểm Thử Đạt (PASS)</span>
              </button>

              <button
                onClick={() => handleExecuteTest('FAILED')}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center space-x-2 transition"
              >
                <XCircle className="w-4 h-4" />
                <span>Thất Bại (Mở Bug Ngay)</span>
              </button>
            </div>

            <button
              onClick={() => setExecutingTest(null)}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-300 pt-2"
            >
              Hủy bỏ
            </button>
          </div>
        </div>
      )}

      {/* MODAL: REQUIREMENT VERSION HISTORY */}
      {selectedReqForHistory && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">
                Lịch Sử Phiên Bản: {selectedReqForHistory.code}
              </h3>
              <button onClick={() => setSelectedReqForHistory(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-blue-950/30 border border-blue-500/30 text-xs">
                <span className="font-bold text-blue-300">Phiên bản hiện tại: {selectedReqForHistory.version}</span>
                <p className="text-slate-300 mt-1">{selectedReqForHistory.title}</p>
              </div>

              {selectedReqForHistory.history?.map((h, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-indigo-400">{h.version}</span>
                    <span className="text-slate-500">{h.date}</span>
                  </div>
                  <p className="font-medium text-slate-200">{h.title}</p>
                  <p className="text-slate-400 italic">Lý do thay đổi: "{h.changeReason}"</p>
                  <p className="text-[10px] text-slate-500">Người thực hiện: {h.modifiedBy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
