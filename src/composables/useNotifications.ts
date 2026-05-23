import { ref, onUnmounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import type { Notification, NotificationListResponse, UnreadCountResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const { authService } = await import('../services/authService');

export function useNotifications() {
  const notifications = ref<Notification[]>([]);
  const unreadCount = ref<number>(0);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const connected = ref(false);

  let eventSource: EventSource | null = null;

  const fetchAllNotifications = async () => {
    error.value = null;
    isLoading.value = true;
    try {
      const response = await api.get<NotificationListResponse>('/api/notifications');
      notifications.value = response.notifications || [];
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        error.value = err.statusCode >= 500
          ? 'Notification service is temporarily unavailable.'
          : 'Failed to fetch notifications.';
      } else {
        error.value = 'Failed to fetch notifications.';
      }
      console.error('Error fetching notifications:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const fetchUnreadCount = async () => {
    error.value = null;
    try {
      const response = await api.get<UnreadCountResponse>('/api/notifications/unread-count');
      unreadCount.value = response.count || 0;
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        error.value = 'Failed to fetch unread count.';
      } else {
        error.value = 'Failed to fetch unread count.';
      }
      console.error('Error fetching unread count:', err);
    }
  };

  const markAsRead = async (notificationId: string) => {
    error.value = null;
    try {
      await api.patch(`/api/notifications/${notificationId}/read`, {});
      await fetchUnreadCount();
      await fetchAllNotifications();
    } catch (err: unknown) {
      error.value = `Failed to mark notification ${notificationId} as read.`;
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    error.value = null;
    try {
      await api.patch('/api/notifications/read-all', {});
      await fetchUnreadCount();
      await fetchAllNotifications();
    } catch (err: unknown) {
      error.value = 'Failed to mark all notifications as read.';
      console.error('Error marking all notifications as read:', err);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    error.value = null;
    try {
      await api.delete(`/api/notifications/${notificationId}`);
      notifications.value = notifications.value.filter(notif => notif.id !== notificationId);
      await fetchUnreadCount();
    } catch (err: unknown) {
      error.value = `Failed to delete notification ${notificationId}.`;
      console.error('Error deleting notification:', err);
    }
  };

  // SSE connection for real-time notifications
  const connectSSE = () => {
    if (eventSource) return;

    const token = authService.getAccessToken();
    if (!token) return;

    // Use fetch-based SSE since EventSource doesn't support custom headers
    // We'll use a polyfill approach with ReadableStream
    const url = `${API_BASE_URL}/api/notifications/stream`;

    fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` },
      credentials: 'include',
    }).then(response => {
      if (!response.ok) {
        console.error('SSE connection failed:', response.status);
        return;
      }
      connected.value = true;

      const reader = response.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      function read() {
        reader!.read().then(({ done, value }) => {
          if (done) {
            connected.value = false;
            // Reconnect after 3s
            eventSource = null;
            setTimeout(connectSSE, 3000);
            return;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                notifications.value.unshift(data);
                unreadCount.value++;
              } catch (e) {
                // heartbeat or malformed, ignore
              }
            }
          }

          read();
        }).catch(err => {
          console.error('SSE read error:', err);
          connected.value = false;
          eventSource = null;
          setTimeout(connectSSE, 5000);
        });
      }

      read();
    }).catch(err => {
      console.error('SSE connection error:', err);
      connected.value = false;
      eventSource = null;
      setTimeout(connectSSE, 5000);
    });

    eventSource = {} as EventSource; // marker to prevent duplicate connections
  };

  const disconnectSSE = () => {
    if (eventSource) {
      eventSource = null;
      connected.value = false;
    }
  };

  // Auto-connect
  connectSSE();

  onUnmounted(() => {
    disconnectSSE();
  });

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    connected,
    fetchAllNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    connectSSE,
    disconnectSSE,
  };
}
