import { ref } from 'vue';
import { api } from '../lib/api';

export function useNotifications() {
  const notifications = ref<any[]>([]);
  const unreadCount = ref<number>(0);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchAllNotifications = async () => {
    error.value = null;
    isLoading.value = true;
    try {
      const response = await api.get<{ notifications: any[] }>('/api/notifications');
      notifications.value = response.notifications || [];
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch notifications.';
      console.error('Error fetching notifications:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const fetchUnreadCount = async () => {
    error.value = null;
    try {
      const response = await api.get<{ count: number }>('/api/notifications/unread-count');
      unreadCount.value = response.count || 0;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch unread count.';
      console.error('Error fetching unread count:', err);
    }
  };

  const markAsRead = async (notificationId: string) => {
    error.value = null;
    try {
      await api.patch(`/api/notifications/${notificationId}/read`, {});
      // Update local state if needed, e.g., mark the specific notification as read or refetch count
      await fetchUnreadCount(); // Refresh unread count
      // Optionally, refetch all notifications or update local data
      await fetchAllNotifications(); // Refetch all to reflect read status visually
    } catch (err: any) {
      error.value = `Failed to mark notification ${notificationId} as read.`;
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    error.value = null;
    try {
      await api.patch('/api/notifications/read-all', {});
      // Update local state
      await fetchUnreadCount(); // Refresh unread count
      await fetchAllNotifications(); // Refetch all to reflect read status visually
    } catch (err: any) {
      error.value = 'Failed to mark all notifications as read.';
      console.error('Error marking all notifications as read:', err);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    error.value = null;
    try {
      await api.delete(`/api/notifications/${notificationId}`);
      // Remove the notification from the local list
      notifications.value = notifications.value.filter(notif => notif.id !== notificationId);
      // Optionally, refetch unread count if deleting affects it
      await fetchUnreadCount();
    } catch (err: any) {
      error.value = `Failed to delete notification ${notificationId}.`;
      console.error('Error deleting notification:', err);
    }
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    fetchAllNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}