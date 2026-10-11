import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  widthClass?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  footer,
  children,
  widthClass = 'max-w-2xl',
}) => {
  // Emil Kowalski: Handle keyboard Escape key for instant dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] backdrop-enter cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Panel (Figma Frame 5:262 - Light Mode) */}
      <div
        className={`relative z-10 w-full ${widthClass} bg-white border-l border-slate-200 shadow-2xl flex flex-col h-full drawer-enter text-slate-900`}
      >
        {/* Tier 1: Fixed Header (Sticky Top) */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-start justify-between gap-4 bg-white shrink-0">
          <div className="space-y-1 pr-2">
            <div className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">{title}</div>
            {subtitle && <div className="text-xs sm:text-sm text-slate-500">{subtitle}</div>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 btn-press shrink-0"
            aria-label="Đóng panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tier 2: Independent Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-slate-50/40">
          {children}
        </div>

        {/* Tier 3: Fixed Footer (Sticky Bottom) */}
        {footer && (
          <div className="p-4 sm:p-5 border-t border-slate-200 bg-white flex items-center justify-end gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
