import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { UserRole } from '../../types/entities';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    const homeForRole =
      currentUser.role === 'ADMIN'
        ? '/admin'
        : currentUser.role === 'MERCHANT'
        ? '/merchant'
        : '/customer';

    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-[#172B2A]">Akses Ditolak (403)</h2>
          <p className="mt-2 text-sm text-[#6B7280]">
            Role aktif Anda adalah <span className="font-bold text-[#172B2A]">{currentUser.role}</span>. Halaman ini hanya dapat diakses oleh role{' '}
            <span className="font-bold text-[#176B45]">{allowedRoles.join(', ')}</span>.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={homeForRole}
              className="rounded-xl bg-[#228B57] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#176B45]"
            >
              Ke Dashboard Saya
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-[#172B2A] hover:bg-gray-50"
            >
              Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
