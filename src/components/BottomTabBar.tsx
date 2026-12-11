import React from 'react';
import {
  BarChart3,
  LayoutDashboard,
  ListOrdered,
  Plus,
  Settings,
} from 'lucide-react';
import type { TabRoute } from '../navigation/types';

interface NavigationChromeProps {
  activeTab: TabRoute;
  onSelectTab: (tab: TabRoute) => void;
  onAddTransaction: () => void;
}

const TAB_ITEMS: readonly {
  id: TabRoute;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    renderIcon: (active) => (
      <LayoutDashboard
        size={21}
        strokeWidth={active ? 2.25 : 1.85}
        aria-hidden="true"
      />
    ),
  },
  {
    id: 'expenses',
    label: 'Expenses',
    renderIcon: (active) => (
      <ListOrdered
        size={21}
        strokeWidth={active ? 2.25 : 1.85}
        aria-hidden="true"
      />
    ),
  },
  {
    id: 'reports',
    label: 'Reports',
    renderIcon: (active) => (
      <BarChart3
        size={21}
        strokeWidth={active ? 2.25 : 1.85}
        aria-hidden="true"
      />
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    renderIcon: (active) => (
      <Settings
        size={21}
        strokeWidth={active ? 2.25 : 1.85}
        aria-hidden="true"
      />
    ),
  },
];

/**
 * Desktop 3-zone Top Bar following the strict 3-zone contract:
 * [Brand Title] — [4 clean nav links] — [1 Primary Action]
 */
export const DesktopTopBar: React.FC<NavigationChromeProps> = ({
  activeTab,
  onSelectTab,
  onAddTransaction,
}) => {
  return (
    <header className="hidden lg:block sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="text-base font-bold font-display tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
        >
          EXPENSE TRACKER MOBILE
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-7">
          {TAB_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] px-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  isActive
                    ? 'border-teal-700 text-teal-700 dark:border-teal-400 dark:text-teal-400 font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onAddTransaction}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <Plus size={16} aria-hidden="true" />
            Add Entry
          </button>
        </div>
      </div>
    </header>
  );
};

/**
 * Compact mobile header (48px) keeping total fixed chrome well under the 15% mobile sticky cap.
 */
export const MobileTopBar: React.FC<{
  title: string;
  onAddTransaction: () => void;
}> = ({ title, onAddTransaction }) => {
  return (
    <header className="lg:hidden sticky top-0 z-30 h-12 px-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
      <h1 className="text-[15px] font-bold font-display tracking-tight text-slate-900 dark:text-slate-100 truncate">
        {title}
      </h1>
      <button
        type="button"
        onClick={onAddTransaction}
        aria-label="Add expense or income"
        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
      >
        <Plus size={15} aria-hidden="true" />
        Add
      </button>
    </header>
  );
};

/**
 * Mobile fixed Bottom Tab Bar (56px + safe-area) with 44px+ touch hitboxes.
 */
export const BottomTabBar: React.FC<{
  activeTab: TabRoute;
  onSelectTab: (tab: TabRoute) => void;
}> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Bottom tabs"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
    >
      <div className="grid grid-cols-4 h-14 items-center">
        {TAB_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 ${
                isActive
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {item.renderIcon(isActive)}
              <span
                className={`text-[11px] leading-none tracking-tight ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
