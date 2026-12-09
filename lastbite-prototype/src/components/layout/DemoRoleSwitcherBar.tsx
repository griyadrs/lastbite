import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Shield, ShoppingBag, Store, User } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { UserRole } from '../../types/entities';

export const DemoRoleSwitcherBar: React.FC = () => {
  const { currentUser, switchDemoRole, resetDemoData } = useApp();
  const navigate = useNavigate();

  const handleSwitch = (role: UserRole | 'GUEST') => {
    switchDemoRole(role);
    if (role === 'GUEST') navigate('/');
    if (role === 'CUSTOMER') navigate('/customer');
    if (role === 'MERCHANT') navigate('/merchant');
    if (role === 'ADMIN') navigate('/admin');
  };

  return (
    <div className="bg-[#172B2A] text-white border-b border-white/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#F4A340] px-2 py-0.5 font-extrabold text-[#172B2A]">
            BMC PROTOTYPE DEMO
          </span>
          <span className="hidden md:inline text-white/80">
            Pindah peran cepat untuk demonstrasi juri:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => handleSwitch('GUEST')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
              !currentUser ? 'bg-[#228B57] text-white' : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Public
          </button>
          <button
            onClick={() => handleSwitch('CUSTOMER')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
              currentUser?.role === 'CUSTOMER'
                ? 'bg-[#228B57] text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Customer
          </button>
          <button
            onClick={() => handleSwitch('MERCHANT')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
              currentUser?.role === 'MERCHANT'
                ? 'bg-[#228B57] text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Merchant
          </button>
          <button
            onClick={() => handleSwitch('ADMIN')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition ${
              currentUser?.role === 'ADMIN'
                ? 'bg-[#228B57] text-white'
                : 'bg-white/10 text-white/80 hover:bg-white/20'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            Admin
          </button>

          <button
            onClick={resetDemoData}
            className="ml-1 inline-flex items-center gap-1 rounded-lg border border-white/20 px-2.5 py-1 font-semibold text-white/90 hover:bg-white/15"
            title="Reset seluruh data demo ke kondisi awal"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
