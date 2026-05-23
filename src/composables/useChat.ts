import { ref } from 'vue';
import { api, ApiClientError } from '../lib/api';
import type { ChatMessage, ChatMessagesResponse } from '../types/api';

export function useChat() {
  const messages = ref<ChatMessage[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const sendMessage = async (rideId: string, message: string): Promise<boolean> => {
    error.value = null;
    try {
      await api.post(`/api/chat/${rideId}`, { message });
      return true;
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        error.value = err.statusCode >= 500
          ? 'Chat service is temporarily unavailable.'
          : 'Failed to send message.';
      } else {
        error.value = 'Failed to send message.';
      }
      console.error('Error sending message:', err);
      return false;
    }
  };

  const fetchMessages = async (rideId: string) => {
    error.value = null;
    isLoading.value = true;
    try {
      const response = await api.get<ChatMessagesResponse>(`/api/chat/${rideId}`);
      messages.value = response.messages || [];
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        error.value = err.statusCode >= 500
          ? 'Chat service is temporarily unavailable.'
          : 'Failed to fetch messages.';
      } else {
        error.value = 'Failed to fetch messages.';
      }
      console.error('Error fetching messages:', err);
    } finally {
      isLoading.value = false;
    }
  };

  const refreshMessages = async (rideId: string) => {
    await fetchMessages(rideId);
  };

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    fetchMessages,
    refreshMessages,
  };
}