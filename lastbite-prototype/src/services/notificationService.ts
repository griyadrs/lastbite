import { LastbiteDatabase, NotificationItem, NotificationType } from '../types/entities';
import { generateId } from '../utils/formatters';

export function pushNotification(
  db: LastbiteDatabase,
  payload: {
    recipientUserId: string;
    type: NotificationType;
    title: string;
    message: string;
    relatedEntityId?: string;
  }
): LastbiteDatabase {
  const item: NotificationItem = {
    id: generateId('ntf'),
    recipientUserId: payload.recipientUserId,
    type: payload.type,
    title: payload.title,
    message: payload.message,
    isRead: false,
    relatedEntityId: payload.relatedEntityId,
    createdAt: new Date().toISOString(),
  };
  return {
    ...db,
    notifications: [item, ...db.notifications],
  };
}

export function markNotificationRead(db: LastbiteDatabase, notificationId: string): LastbiteDatabase {
  return {
    ...db,
    notifications: db.notifications.map((n) =>
      n.id === notificationId ? { ...n, isRead: true } : n
    ),
  };
}

export function markAllNotificationsRead(db: LastbiteDatabase, userId: string): LastbiteDatabase {
  return {
    ...db,
    notifications: db.notifications.map((n) =>
      n.recipientUserId === userId ? { ...n, isRead: true } : n
    ),
  };
}
