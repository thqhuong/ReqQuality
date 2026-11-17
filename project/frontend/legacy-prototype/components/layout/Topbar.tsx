import React from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { MainTabType, User } from '../../types/domain.types';
import { CURRENT_PROJECT } from '../../data/mockData';

export interface TopbarProps {
  activeTab: MainTabType;
  currentUser: User;
}

export const Topbar: React.FC<TopbarProps> = ({ activeTab, currentUser }) => {
  const tabTitles: Record<MainTabType, { name: string; desc: string }> = {
    matrix: {
      name: 'Ma Trận Truy Vết Chất Lượng (Traceability Matrix)',
      desc: 'Truy vết hai chiều khép kín: Yêu cầu → Ca kiểm thử → Lỗi phát sinh (Figma Frame 5:450)',
    },
    requirements: {
      name: 'Danh Sách Yêu Cầu Phần Mềm (Requirements List)',
      desc: 'Quản lý Functional, Non-functional Requirements & Phiên bản (Figma Frame 5:9)',
    },
    tests: {
      name: 'Quản Lý Ca Kiểm Thử (Test Cases)',
      desc: 'Kế hoạch kiểm thử, thực thi test steps và rà soát tác động khi yêu cầu thay đổi',
    },
    defects: {
      name: 'Quản Lý Báo Cáo Lỗi (Defects Board)',
      desc: 'Theo dõi vòng đời xử lý lỗi từ các ca kiểm thử thất bại',
    },
    dashboard: {
      name: 'Báo Cáo Chuẩn Chất Lượng (ISO/IEC 25010)',
      desc: 'Chỉ số định lượng: Tính phù hợp chức năng, Độ tin cậy và Khả năng truy vết',
    },
  };

  const currentInfo = tabTitles[activeTab];

  return (
    <header className="h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
        <span className="font-semibold text-slate-700 hidden sm:inline">
          {CURRENT_PROJECT.key} Platform
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 hidden sm:inline shrink-0" />
        <span className="font-bold text-slate-900 truncate">
          {currentInfo.name}
        </span>
      </div>

      {/* Right Meta info */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-600">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
          <span>Vai trò:</span>
          <strong className="text-slate-900">{currentUser.role}</strong>
        </div>

        <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
          {CURRENT_PROJECT.sprint}
        </span>
      </div>
    </header>
  );
};
