import { authService } from '../services/authService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
}

interface ApiError {
  error: string;
  code?: string;
}

export class ApiClientError extends Error {
  constructor(public statusCode: number, message: string, public code?: string) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new ApiClientError(response.status, error.error, error.code);
  }
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export const api = {
  async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const token = await authService.getAccessToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      method: options.method || 'GET',
      headers,
    };

    if (options.body && ['POST', 'PATCH', 'PUT'].includes(options.method || 'GET')) {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (response.status === 401) {
      window.location.href = '/login';
      throw new ApiClientError(401, 'Session expired');
    }

    return handleResponse<T>(response);
  },

  get<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  },

  post<T>(endpoint: string, body: Record<string, unknown>, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  },

  patch<T>(endpoint: string, body: Record<string, unknown>, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  },

  delete<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  },

  getUserById<T>(uid: string): Promise<T> {
    return this.get<T>(`/api/users/${uid}`);
  },

  // New function to get a specific commute by ID
  getCommuteById<T>(commuteId: string): Promise<T> {
    return this.get<T>(`/api/commutes/${commuteId}`);
  },
};
};