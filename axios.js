import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LuLayoutDashboard,
  LuBookOpen,
  LuListChecks,
  LuTimer,
  LuCalendarDays,
  LuNotebookText,
  LuBarChart3,
  LuUserCircle2,
  LuX,
  LuGraduationCap,
} from 'react-icons/lu';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LuLayoutDashboard },
  { to: '/subjects', label: 'Subjects', icon: LuBookOpen },
  { to: '/tasks', label: 'Tasks', icon: LuListChecks },
  { to: '/sessions', label: 'Study Sessions', icon: LuTimer },
  { to: '/calendar', label: 'Calendar', icon: LuCalendarDays },
  { to: '/notes', label: 'Notes', icon: LuNotebookText },
  { to: '/analytics', label: 'Analytics', icon: LuBarChart3 },
  { to: '/profile', label: 'Profile', icon: LuUserCircle2 },
];

const Sidebar = ({ open, onClose }) => {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-64 transform border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
              <LuGraduationCap size={20} />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">
              StudyPlanner
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <LuX size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-slate-200 p-4 text-xs text-slate-400 dark:border-slate-800">
          © {new Date().getFullYear()} StudyPlanner
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
