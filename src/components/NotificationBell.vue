<template>
  <button
    type="button"
    class="relative p-2 rounded-xl hover:bg-neutral-100 active:scale-95 transition-all"
    aria-label="Notifications"
    @click="goToNotifications"
  >
    <span
      class="material-symbols-rounded"
      style="color: var(--neutral-700);"
    >notifications</span>
    <span
      v-if="unreadCount > 0"
      class="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-error rounded-full text-white text-[10px] font-bold flex items-center justify-center"
      :aria-label="`${unreadCount} unread notifications`"
    >{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
  </button>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useNotifications } from '../composables/useNotifications';

const router = useRouter();

const { unreadCount, fetchUnreadCount } = useNotifications();

function goToNotifications(): void {
  router.push('/notifications');
}

onMounted(() => {
  fetchUnreadCount();
});
</script>
