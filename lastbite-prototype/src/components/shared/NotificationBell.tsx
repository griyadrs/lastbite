import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService';
import { formatDateTime } from '../../utils/formatters';

export const NotificationBell: React.FC = () => {
  const { db, currentUser, commitDb } = useApp();
  const [open, setOpen] = useState(false);

  if (!currentUser) return null;

  const userNotifications = db.notifications.filter((n) => n.recipientUserId === currentUser.id);
  const unreadCount = userNotifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#172B2A] hover:bg-gray-50"
        aria-label="Pusat Notifikasi"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F4A340] px-1 text-[11px] font-extrabold text-[#172B2A]">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-40 mt-2 w-80 sm:w-96 rounded-2xl border border-gray-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-[#172B2A]">Notifikasi</p>
                <p className="text-xs text-[#6B7280]">{unreadCount} belum dibaca</p>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={() => commitDb(markAllNotificationsRead(db, currentUser.id))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#228B57] hover:text-[#176B45]"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Tandai semua
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
              {userNotifications.length === 0 ? (
                <p className="p-6 text-center text-xs text-[#6B7280]">Belum ada notifikasi.</p>
              ) : (
                userNotifications.slice(0, 12).map((n) => (
                  <button
                    key={n.id}
                    onClick={() => commitDb(markNotificationRead(db, n.id))}
                    className={`w-full text-left px-4 py-3 transition hover:bg-gray-50 ${
                      !n.isRead ? 'bg-[#EAF5ED]/50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-[#172B2A]">{n.title}</p>
                      {!n.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#228B57]" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">{n.message}</p>
                    <p className="mt-1.5 text-[11px] text-gray-400">{formatDateTime(n.createdAt)}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
