import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  LastbiteDatabase,
  MerchantProfile,
  User,
  UserRole,
} from '../types/entities';
import { storageRepository } from '../repositories/storageRepository';
import { syncExpiredListings } from '../services/productService';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

interface AppContextValue {
  db: LastbiteDatabase;
  currentUser: User | null;
  currentMerchant: MerchantProfile | null;
  toasts: ToastMessage[];
  updateDb: (updater: (prev: LastbiteDatabase) => LastbiteDatabase) => void;
  commitDb: (nextDb: LastbiteDatabase) => void;
  loginAsUser: (userId: string) => void;
  switchDemoRole: (role: UserRole | 'GUEST') => void;
  logout: () => void;
  resetDemoData: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<LastbiteDatabase>(() => {
    const loaded = storageRepository.loadDatabase();
    return syncExpiredListings(loaded).db;
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    storageRepository.loadSessionUserId()
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist DB changes automatically
  useEffect(() => {
    storageRepository.saveDatabase(db);
  }, [db]);

  // Periodically check for expired product listings using actual device clock
  useEffect(() => {
    const timer = setInterval(() => {
      setDb((prev) => {
        const res = syncExpiredListings(prev);
        return res.changed ? res.db : prev;
      });
    }, 15_000);
    return () => clearInterval(timer);
  }, []);

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === currentUserId) || null,
    [db.users, currentUserId]
  );

  const currentMerchant = useMemo(() => {
    if (!currentUser || currentUser.role !== 'MERCHANT') return null;
    return db.merchants.find((m) => m.userId === currentUser.id) || null;
  }, [db.merchants, currentUser]);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const commitDb = (nextDb: LastbiteDatabase) => {
    setDb(nextDb);
  };

  const updateDb = (updater: (prev: LastbiteDatabase) => LastbiteDatabase) => {
    setDb((prev) => updater(prev));
  };

  const loginAsUser = (userId: string) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return;
    if (user.status === 'SUSPENDED') {
      addToast({
        type: 'error',
        title: 'Akun Ditangguhkan',
        description: 'Akun ini sedang ditangguhkan oleh Administrator.',
      });
      return;
    }
    setCurrentUserId(user.id);
    storageRepository.saveSessionUserId(user.id);
    addToast({
      type: 'success',
      title: `Masuk sebagai ${user.name}`,
      description: `Role aktif: ${user.role}`,
    });
  };

  const switchDemoRole = (role: UserRole | 'GUEST') => {
    if (role === 'GUEST') {
      setCurrentUserId(null);
      storageRepository.saveSessionUserId(null);
      addToast({ type: 'info', title: 'Mode Pengunjung (Public Website)' });
      return;
    }
    const defaultUserByRole: Record<UserRole, string> = {
      CUSTOMER: 'usr_cust_1',
      MERCHANT: 'usr_mrc_1',
      ADMIN: 'usr_admin_1',
    };
    const target =
      db.users.find((u) => u.id === defaultUserByRole[role]) ||
      db.users.find((u) => u.role === role);
    if (target) {
      loginAsUser(target.id);
    }
  };

  const logout = () => {
    setCurrentUserId(null);
    storageRepository.saveSessionUserId(null);
    addToast({ type: 'info', title: 'Berhasil keluar dari sesi.' });
  };

  const resetDemoData = () => {
    const fresh = storageRepository.resetDatabase();
    setDb(fresh);
    addToast({
      type: 'info',
      title: 'Data Demo Direset',
      description: 'Seluruh produk, pesanan, stok, dan statistik kembali ke kondisi awal presentasi.',
    });
  };

  return (
    <AppContext.Provider
      value={{
        db,
        currentUser,
        currentMerchant,
        toasts,
        updateDb,
        commitDb,
        loginAsUser,
        switchDemoRole,
        logout,
        resetDemoData,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
