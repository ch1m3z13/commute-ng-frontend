<template>
  <ion-page>
    <AppPageHeader
      title="Notifications"
      :show-back="true"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-md mx-auto">
        <!-- Mark all read -->
        <div
          v-if="notifications.length > 0 && unreadCount > 0"
          class="flex justify-end mb-4"
        >
          <button
            type="button"
            class="text-sm font-semibold text-primary hover:underline"
            @click="markAllAsRead"
          >
            Mark all as read
          </button>
        </div>

        <!-- Loading -->
        <LoadingState
          :loading="isLoading"
          :error="error"
          error-title="Could not load notifications"
          @retry="fetchAllNotifications"
        >
          <!-- Notification list -->
          <div
            v-if="notifications.length > 0"
            class="space-y-2"
          >
            <div
              v-for="notif in notifications"
              :key="notif.id"
              class="notif-card"
              :class="{ 'notif-card--unread': !notif.read }"
              role="button"
              tabindex="0"
              @click="handleNotifClick(notif)"
              @keydown.enter="handleNotifClick(notif)"
            >
              <div class="flex items-start gap-3">
                <div class="notif-icon-wrap">
                  <span
                    class="material-symbols-rounded"
                    style="font-size:20px;"
                  >
                    {{ notifIcon(notif.type) }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-0.5">
                    <p class="font-semibold text-sm text-neutral-900 truncate">
                      {{ notif.title }}
                    </p>
                    <span
                      v-if="!notif.read"
                      class="w-2 h-2 rounded-full bg-primary shrink-0"
                    />
                  </div>
                  <p class="text-xs text-neutral-600 leading-relaxed">
                    {{ notif.body }}
                  </p>
                  <p class="text-xs text-neutral-400 mt-1">
                    {{ formatTime(notif.createdAt) }}
                  </p>
                </div>
                <button
                  type="button"
                  class="shrink-0 p-1 rounded-lg hover:bg-neutral-100 text-neutral-400 hover:text-error-strong transition-colors"
                  aria-label="Delete notification"
                  @click.stop="deleteNotification(notif.id)"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:16px;"
                  >close</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Empty state -->
          <div
            v-else
            class="empty-state-card"
          >
            <span
              class="material-symbols-rounded text-neutral-300"
              style="font-size:48px;"
            >notifications_off</span>
            <p class="font-headline font-bold text-neutral-700 text-base mt-4">
              No notifications yet
            </p>
            <p class="text-neutral-500 text-sm mt-1 max-w-[240px] leading-relaxed">
              You'll see ride requests, updates, and messages here.
            </p>
          </div>
        </LoadingState>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { onMounted } from 'vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import AppBottomNav from '../components/AppBottomNav.vue';
import LoadingState from '../components/LoadingState.vue';
import { useNotifications } from '../composables/useNotifications';
import type { Notification } from '../types/api';

const router = useRouter();
const {
  notifications,
  unreadCount,
  isLoading,
  error,
  fetchAllNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = useNotifications();

function notifIcon(type: string): string {
  const icons: Record<string, string> = {
    ride_request: 'directions_car',
    request_accepted: 'check_circle',
    ride_accepted: 'check_circle',
    request_rejected: 'cancel',
    ride_rejected: 'cancel',
    ride_cancelled: 'event_busy',
    ride_completed: 'verified',
    ride_reminder: 'schedule',
    match_suggested: 'auto_awesome',
    auto_accepted: 'check_circle',
    system: 'info',
  };
  return icons[type] ?? 'notifications';
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

function handleNotifClick(notif: Notification): void {
  if (!notif.read) {
    markAsRead(notif.id);
  }
  if (notif.rideId) {
    router.push(`/chat/${notif.rideId}`);
  }
}

onMounted(() => {
  fetchAllNotifications();
});
</script>

<style scoped>
ion-content { --background: transparent; }

.notif-card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;
}

.notif-card:hover {
  box-shadow: var(--shadow-sm);
}

.notif-card--unread {
  background: var(--green-50);
  border-color: var(--green-200);
}

.notif-icon-wrap {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--neutral-100);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--neutral-600);
  flex-shrink: 0;
}

.notif-card--unread .notif-icon-wrap {
  background: var(--green-100);
  color: var(--green-600);
}

.empty-state-card {
  background: var(--surface-card);
  border: 1.5px dashed var(--neutral-300);
  border-radius: var(--radius-lg);
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
</style>
