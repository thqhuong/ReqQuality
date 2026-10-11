import React from 'react';
import {
  Layers,
  FileCheck,
  GitBranch,
  Bug,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { User, MainTabType } from '../../types/domain.types';
import { INITIAL_USERS, CURRENT_PROJECT } from '../../data/mockData';

export interface SidebarProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  currentUser: User;
  onUserChange: (user: User) => void;
  reqCount: number;
  openDefectsCount: number;
  needsReviewCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  currentUser,
  onUserChange,
  reqCount,
  openDefectsCount,
  needsReviewCount,
}) => {
  const menuItems: Array<{
    id: MainTabType;
    label: string;
    sublabel?: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
  }> = [
    {
      id: 'matrix',
      label: 'Ma Trận Truy Vết',
      sublabel: 'Figma 5:450',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'requirements',
      label: 'Danh Sách Yêu Cầu',
      sublabel: 'Figma 5:9',
      icon: <FileCheck className="w-4 h-4" />,
      badge: reqCount,
      badgeColor: 'bg-blue-100 text-blue-700',
    },
    {
      id: 'tests',
      label: 'Quản Lý Kiểm Thử',
      icon: <GitBranch className="w-4 h-4" />,
      badge: needsReviewCount > 0 ? `${needsReviewCount} review` : undefined,
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'defects',
      label: 'Quản Lý Lỗi',
      icon: <Bug className="w-4 h-4" />,
      badge: openDefectsCount > 0 ? openDefectsCount : undefined,
      badgeColor: 'bg-rose-100 text-rose-700',
    },
    {
      id: 'dashboard',
      label: 'Chất Lượng ISO 25010',
      icon: <BarChart3 className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col shrink-0 select-none z-30 sticky top-0">
      {/* 1. App Brand & Context */}
      <div className="p-5 border-b border-slate-200 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/30 shrink-0">
          <Layers className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-900 text-base tracking-tight">
              ReqQuality
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200">
              v1.1
            </span>
          </div>
          <p className="text-[11px] text-slate-500 truncate">
            SE121 • Nhóm 05
          </p>
        </div>
      </div>

      {/* 2. Project Card Banner */}
      <div className="p-3 mx-3 mt-3 bg-slate-50 rounded-xl border border-slate-200/80">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="font-semibold text-slate-700 truncate">{CURRENT_PROJECT.key} Platform</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
            Active
          </span>
        </div>
        <div className="text-[11px] text-slate-500 truncate">
          {CURRENT_PROJECT.sprint}
        </div>
      </div>

      {/* 3. Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-2 pb-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Phân Hệ Quản Lý
        </div>

        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 btn-press cursor-pointer ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-semibold border-l-3 border-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`${isActive ? 'text-blue-600' : 'text-slate-400'}`}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    item.badgeColor || 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 px-2 pb-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Thông Tin Môn Học
        </div>
        <div className="px-3 py-2 text-xs text-slate-500 space-y-1">
          <div><strong className="text-slate-700">GVHD:</strong> ThS. Võ Tuấn Kiệt</div>
          <div><strong className="text-slate-700">Đề tài:</strong> 119 - Quản lý yêu cầu</div>
        </div>
      </div>

      {/* 4. User Profile & Role Switcher (Fixed Bottom) */}
      <div className="p-3.5 border-t border-slate-200 bg-slate-50/80">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
            {currentUser.role === 'PROJECT_MANAGER' ? 'QH' : currentUser.role === 'TESTER' ? 'ĐH' : 'PT'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-slate-900 truncate">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              {currentUser.email}
            </div>
          </div>
        </div>

        {/* Role Switcher Pills */}
        <div className="space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-blue-500" />
            <span>Mô phỏng vai trò (RBAC):</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {INITIAL_USERS.map((user) => {
              const isSelected = currentUser.id === user.id;
              const roleLabel = {
                PROJECT_MANAGER: 'PM',
                TESTER: 'Tester',
                DEVELOPER: 'Dev',
              }[user.role];

              return (
                <button
                  key={user.id}
                  onClick={() => onUserChange(user)}
                  className={`text-[11px] py-1 px-1 rounded font-medium text-center transition-all duration-150 btn-press cursor-pointer truncate ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                  title={`${user.name} (${user.role})`}
                >
                  {roleLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
