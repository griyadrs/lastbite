import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ExternalLink, Leaf, LogOut, Menu, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { NotificationBell } from '../shared/NotificationBell';

export interface SidebarNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

interface DashboardLayoutProps {
  title: string;
  subtitle: string;
  roleLabel: string;
  navItems: SidebarNavItem[];
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  roleLabel,
  navItems,
  children,
}) => {
  const { currentUser, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FAF7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-gray-200 lg:bg-white">
        <div className="flex items-center gap-2.5 border-b border-gray-100 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#176B45] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-extrabold text-[#172B2A] leading-none">LASTBITE</p>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#228B57]">
                {roleLabel}
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#EAF5ED] text-[#176B45]'
                    : 'text-[#6B7280] hover:bg-gray-50 hover:text-[#172B2A]'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4 space-y-2">
          <Link
            to="/explore"
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-[#172B2A] hover:bg-gray-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Buka Marketplace Publik
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Sesi
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#172B2A]/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#176B45] text-white">
                  <Leaf className="h-4 w-4" />
                </div>
                <span className="font-extrabold text-[#172B2A]">LASTBITE • {roleLabel}</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-1 text-gray-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-[#EAF5ED] text-[#176B45]' : 'text-[#6B7280] hover:bg-gray-50'
                    }`
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-gray-100 p-4 space-y-2">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="block rounded-xl border border-gray-200 px-3 py-2 text-center text-xs font-bold text-[#172B2A]"
              >
                Kembali ke Homepage
              </Link>
              <button
                onClick={() => {
                  logout();
                  setSidebarOpen(false);
                  navigate('/');
                }}
                className="w-full rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 border-b border-gray-200/80 bg-white/95 backdrop-blur px-4 py-3.5 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-gray-200 p-2 text-[#172B2A] lg:hidden"
                aria-label="Buka menu dashboard"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg sm:text-xl font-extrabold text-[#172B2A]">{title}</h1>
                <p className="truncate text-xs text-[#6B7280]">{subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <NotificationBell />
              {currentUser && (
                <div className="hidden sm:flex items-center gap-2.5 rounded-xl border border-gray-200 bg-[#F8FAF7] px-3 py-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#176B45] text-xs font-bold text-white">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="text-xs leading-tight">
                    <p className="font-bold text-[#172B2A]">{currentUser.name}</p>
                    <p className="text-[11px] text-[#6B7280]">{currentUser.role}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
