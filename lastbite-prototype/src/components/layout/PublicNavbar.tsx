import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Leaf, LogOut, Menu, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { NotificationBell } from '../shared/NotificationBell';

export const PublicNavbar: React.FC = () => {
  const { currentUser, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    currentUser?.role === 'ADMIN'
      ? '/admin'
      : currentUser?.role === 'MERCHANT'
      ? '/merchant'
      : '/customer';

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore Food' },
    { to: '/nearby', label: 'Nearby Denpasar' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/impact', label: 'Our Impact' },
    { to: '/donations', label: 'Donation Channel' },
    { to: '/partner', label: 'Become a Partner' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176B45] text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-[#172B2A] leading-none">
              LAST<span className="text-[#228B57]">BITE</span>
            </span>
            <span className="text-[10px] font-semibold tracking-wide text-[#6B7280]">
              Rescue Food. Save More.
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#EAF5ED] text-[#176B45]'
                    : 'text-[#6B7280] hover:bg-gray-50 hover:text-[#172B2A]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          {currentUser ? (
            <>
              <NotificationBell />
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 rounded-xl bg-[#228B57] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard ({currentUser.role})
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="rounded-xl border border-gray-200 p-2.5 text-[#6B7280] hover:bg-gray-50 hover:text-red-600"
                title="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-bold text-[#172B2A] hover:bg-gray-100"
              >
                Login
              </Link>
              <Link
                to="/explore"
                className="rounded-xl bg-[#228B57] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#176B45]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {currentUser && <NotificationBell />}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-xl border border-gray-200 p-2 text-[#172B2A]"
            aria-label="Menu navigasi"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-[#EAF5ED] text-[#176B45]' : 'text-[#172B2A] hover:bg-gray-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-4">
            {currentUser ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#228B57] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Buka Dashboard ({currentUser.role})
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-red-600"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-center text-sm font-bold text-[#172B2A]"
                >
                  Demo Login
                </Link>
                <Link
                  to="/explore"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#228B57] px-4 py-2.5 text-center text-sm font-bold text-white"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
