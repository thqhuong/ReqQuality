import React from 'react';
import { Layers, ShieldCheck, UserCheck } from 'lucide-react';
import { User } from '../../types/domain.types';
import { INITIAL_USERS, CURRENT_PROJECT } from '../../data/mockData';

export interface HeaderProps {
  currentUser: User;
  onUserChange: (user: User) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUser, onUserChange }) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Project Branding & Context */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                ReqQuality
              </h1>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-950/80 border border-blue-800/80 text-blue-300">
                {CURRENT_PROJECT.sprint}
              </span>
              <span className="hidden sm:inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/60">
                SE121 — Nhóm 05
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate max-w-md">
              {CURRENT_PROJECT.name}
            </p>
          </div>
        </div>

        {/* Global User Role Switcher */}
        <div className="flex items-center gap-2.5 self-end md:self-auto bg-slate-900/90 border border-slate-800 p-1.5 rounded-xl shadow-inner">
          <div className="flex items-center gap-1.5 px-2 text-xs text-slate-400">
            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden lg:inline">Mô phỏng vai trò:</span>
          </div>

          <div className="flex items-center gap-1">
            {INITIAL_USERS.map((user) => {
              const isSelected = currentUser.id === user.id;
              const roleBadge = {
                PROJECT_MANAGER: { text: 'PM (Quốc Hướng)', bg: 'from-amber-600 to-orange-600' },
                TESTER: { text: 'Tester (Đức Huy)', bg: 'from-emerald-600 to-teal-600' },
                DEVELOPER: { text: 'Developer (Phát Triển)', bg: 'from-blue-600 to-indigo-600' },
              }[user.role];

              return (
                <button
                  key={user.id}
                  onClick={() => onUserChange(user)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all duration-150 btn-press cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? `bg-gradient-to-r ${roleBadge.bg} text-white shadow-sm font-semibold`
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                  }`}
                  title={`${user.name} (${user.email})`}
                >
                  {isSelected && <ShieldCheck className="w-3 h-3" />}
                  {roleBadge.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
