import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useNotifications } from '../../../composables/useNotifications';
import { api } from '../../../lib/api';

vi.mock('../../../lib/api', () => ({
  api: {
    getNotifications: vi.fn(),
    getUnreadCount: vi.fn(),
    markNotificationRead: vi.fn(),
    markAllNotificationsRead: vi.fn(),
    deleteNotification: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {
    constructor(public statusCode: number, message: string, public code?: string) {
      super(message);
      this.name = 'ApiClientError';
    }
  },
}));

vi.mock('../../../services/authService', () => ({
  authService: {
    getAccessToken: vi.fn().mockReturnValue(null),
  },
}));

describe('useNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches notifications and updates ref', async () => {
    (api.getNotifications as any).mockResolvedValueOnce({
      notifications: [{ id: '1', type: 'ride_request', read: false }],
    });

    const { notifications, fetchAllNotifications } = useNotifications();
    await fetchAllNotifications();
    expect(notifications.value).toHaveLength(1);
  });

  it('fetches unread count', async () => {
    (api.getUnreadCount as any).mockResolvedValueOnce({ count: 5 });
    const { unreadCount, fetchUnreadCount } = useNotifications();
    await fetchUnreadCount();
    expect(unreadCount.value).toBe(5);
  });

  it('marks notification as read', async () => {
    (api.markNotificationRead as any).mockResolvedValueOnce({});
    (api.getUnreadCount as any).mockResolvedValueOnce({ count: 0 });
    (api.getNotifications as any).mockResolvedValueOnce({ notifications: [] });

    const { markAsRead } = useNotifications();
    await markAsRead('notif-1');
    expect(api.markNotificationRead).toHaveBeenCalledWith('notif-1');
  });

  it('marks all as read', async () => {
    (api.markAllNotificationsRead as any).mockResolvedValueOnce({});
    (api.getUnreadCount as any).mockResolvedValueOnce({ count: 0 });
    (api.getNotifications as any).mockResolvedValueOnce({ notifications: [] });

    const { markAllAsRead } = useNotifications();
    await markAllAsRead();
    expect(api.markAllNotificationsRead).toHaveBeenCalled();
  });

  it('deletes notification', async () => {
    (api.deleteNotification as any).mockResolvedValueOnce({});
    (api.getUnreadCount as any).mockResolvedValueOnce({ count: 0 });

    const { notifications, deleteNotification } = useNotifications();
    notifications.value = [{ id: '1', type: 'ride_request', read: false }] as any;
    await deleteNotification('1');
    expect(notifications.value).toHaveLength(0);
  });
});
