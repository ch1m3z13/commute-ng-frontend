import { ref } from 'vue';
import { api } from '../lib/api';

export function useChat() {
  const messages = ref<any[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const sendMessage = async (rideId: string, message: string) => {
    error.value = null;
    try {
      // Assuming the API returns the new message or confirmation
      const response = await api.post(`/api/chat/${rideId}`, { message });
      // Optionally, you might want to add the new message to the local messages list immediately
      // or refetch messages after sending. For now, we'll assume sending is successful.
      console.log('Message sent successfully:', response);
      return true; // Indicate success
    } catch (err: any) {
      error.value = err.message || 'Failed to send message.';
      console.error('Error sending message:', err);
      return false; // Indicate failure
    }
  };

  const fetchMessages = async (rideId: string) => {
    error.value = null;
    isLoading.value = true;
    try {
      const response = await api.get<{ messages: any[] }>(`/api/chat/${rideId}`);
      messages.value = response.messages || [];
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch messages.';
      console.error('Error fetching messages:', err);
    } finally {
      isLoading.value = false;
    }
  };

  // Function to refetch messages, useful for polling or after sending a new message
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