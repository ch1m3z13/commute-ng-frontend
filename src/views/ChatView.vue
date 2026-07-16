<template>
  <ion-page>
    <AppPageHeader
      title="Chat"
      :show-back="true"
    />

    <ion-content class="ion-padding">
      <main
        class="pt-20 px-4 max-w-2xl mx-auto pb-32 flex flex-col"
        style="min-height: calc(100dvh - 80px);"
      >
        <!-- Error -->
        <div
          v-if="error"
          class="mb-4 px-4 py-3 bg-error-soft-strong border border-error-strong rounded-xl text-sm text-error-strong flex items-center gap-2"
        >
          <span
            class="material-symbols-rounded"
            style="font-size:16px;"
          >error</span>
          {{ error }}
        </div>

        <!-- Messages area -->
        <div
          ref="messagesContainer"
          class="flex-1 space-y-3 overflow-y-auto mb-4"
          style="max-height: calc(100dvh - 220px);"
        >
          <!-- Loading -->
          <div
            v-if="isLoading && messages.length === 0"
            class="flex flex-col items-center py-12"
          >
            <div class="relative w-12 h-12">
              <div class="absolute inset-0 rounded-full border-4 border-neutral-200" />
              <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin-slow" />
            </div>
            <p class="text-neutral-500 text-sm mt-4">
              Loading messages...
            </p>
          </div>

          <!-- Empty state -->
          <div
            v-else-if="messages.length === 0"
            class="flex flex-col items-center py-12"
          >
            <span
              class="material-symbols-rounded text-neutral-300"
              style="font-size:48px;"
            >chat</span>
            <p class="text-neutral-500 text-sm mt-4">
              No messages yet. Start the conversation below.
            </p>
          </div>

          <!-- Message list -->
          <template v-else>
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="flex"
              :class="isOwnMessage(msg) ? 'justify-end' : 'justify-start'"
            >
              <div
                class="max-w-[80%] rounded-2xl px-4 py-3"
                :class="isOwnMessage(msg) ? 'bg-primary text-white rounded-br-md' : 'bg-neutral-100 text-neutral-900 rounded-bl-md'"
              >
                <p
                  v-if="!isOwnMessage(msg)"
                  class="text-xs font-semibold mb-1"
                  :class="isOwnMessage(msg) ? 'text-on-primary-soft' : 'text-primary'"
                >
                  {{ msg.senderName }}
                </p>
                <p class="text-sm leading-relaxed">
                  {{ msg.body }}
                </p>
                <p
                  class="text-[10px] mt-1"
                  :class="isOwnMessage(msg) ? 'text-on-primary-soft' : 'text-neutral-400'"
                >
                  {{ formatTime(msg.createdAt) }}
                </p>
              </div>
            </div>
          </template>
        </div>

        <!-- Input area -->
        <div class="sticky bottom-0 bg-surface-solid border-t border-neutral-200 px-4 py-3 -mx-4">
          <form
            class="flex items-center gap-3"
            @submit.prevent="handleSend"
          >
            <input
              v-model="newMessage"
              type="text"
              placeholder="Type a message..."
              class="flex-1 bg-neutral-100 border border-neutral-200 rounded-full px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              :disabled="sending"
              autocomplete="off"
            >
            <button
              type="submit"
              :disabled="!newMessage.trim() || sending"
              class="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shrink-0 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
              aria-label="Send message"
            >
              <span
                v-if="sending"
                class="material-symbols-rounded text-sm animate-spin-slow"
              >progress_activity</span>
              <span
                v-else
                class="material-symbols-rounded"
              >send</span>
            </button>
          </form>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRoute } from 'vue-router';
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import { useChat } from '../composables/useChat';
import { authService } from '../services/authService';
import type { ChatMessage } from '../types/api';

const route = useRoute();
const rideId = route.params.rideId as string;

const { messages, isLoading, error, sendMessage, fetchMessages } = useChat();

const newMessage = ref('');
const sending = ref(false);
const messagesContainer = ref<HTMLElement | null>(null);
let pollTimer: ReturnType<typeof setInterval> | null = null;

function isOwnMessage(msg: ChatMessage): boolean {
  const user = authService.getCurrentUser();
  return msg.senderUid === user?.uid;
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
  return date.toLocaleDateString();
}

async function scrollToBottom(): Promise<void> {
  await nextTick();
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
}

async function handleSend(): Promise<void> {
  const text = newMessage.value.trim();
  if (!text || sending.value) return;

  sending.value = true;
  const success = await sendMessage(rideId, text);
  if (success) {
    newMessage.value = '';
    await fetchMessages(rideId);
    await scrollToBottom();
  }
  sending.value = false;
}

async function pollMessages(): Promise<void> {
  await fetchMessages(rideId);
  await scrollToBottom();
}

onMounted(async () => {
  if (!rideId) {
    error.value = 'Invalid chat URL.';
    return;
  }

  await fetchMessages(rideId);
  await scrollToBottom();

  // Poll for new messages every 5s (MVP spec)
  pollTimer = setInterval(pollMessages, 5000);
});

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
});

watch(messages, () => {
  scrollToBottom();
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}

@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }
</style>
