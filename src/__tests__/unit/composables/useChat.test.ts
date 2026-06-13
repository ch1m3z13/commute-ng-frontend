import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useChat } from '../../../composables/useChat';
import { api } from '../../../lib/api';

vi.mock('../../../lib/api', () => ({
  api: {
    getChatMessages: vi.fn(),
    sendChatMessage: vi.fn(),
  },
  ApiClientError: class ApiClientError extends Error {
    constructor(public statusCode: number, message: string, public code?: string) {
      super(message);
      this.name = 'ApiClientError';
    }
  },
}));

describe('useChat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches messages and updates ref', async () => {
    (api.getChatMessages as any).mockResolvedValueOnce({
      messages: [{ id: '1', text: 'hello', senderUid: 'user1', senderName: 'Test', createdAt: new Date().toISOString() }],
    });

    const { messages, fetchMessages } = useChat();
    await fetchMessages('ride-1');
    expect(messages.value).toHaveLength(1);
    expect(messages.value[0].text).toBe('hello');
  });

  it('sends message successfully', async () => {
    (api.sendChatMessage as any).mockResolvedValueOnce({ id: '2' });
    const { sendMessage } = useChat();
    const result = await sendMessage('ride-1', 'hi');
    expect(result).toBe(true);
  });

  it('handles send error', async () => {
    (api.sendChatMessage as any).mockRejectedValueOnce(new Error('fail'));
    const { sendMessage, error } = useChat();
    const result = await sendMessage('ride-1', 'hi');
    expect(result).toBe(false);
    expect(error.value).toBe('Failed to send message.');
  });

  it('handles fetch error', async () => {
    (api.getChatMessages as any).mockRejectedValueOnce(new Error('fail'));
    const { fetchMessages, error } = useChat();
    await fetchMessages('ride-1');
    expect(error.value).toBe('Failed to fetch messages.');
  });
});
