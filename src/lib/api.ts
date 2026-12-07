import { authService } from '../services/authService';
import { sessionManager } from '../services/sessionManager';
import type {
  User,
  UserProfile,
  Commute,
  GeocodeResponse,
  GetProfileResponse,
  UpdateProfileResponse,
  GetDriverProfileResponse,
  MyBookingsResponse,
  MyRequestsResponse,
  ActivityHistoryResponse,
  SearchCommutesResponse,
  CreateRideResponse,
  RideActionResponse,
  NotificationListResponse,
  UnreadCountResponse,
  ChatMessagesResponse,
  SendMessageResponse,
  ConversationsResponse,
  VerificationStatus,
  MatchingPreferences,
  RideAction,
  EmptyResponse,
  PaginationParams,
  SendOtpResponse,
  VerifyOtpResponse,
  ResendOtpResponse,
  SubmitIdCardResponse,
  SubmitHeadshotResponse,
  RateRideResponse,
  RideRatingResponse,
  UserRatingsResponse,
  PasswordResetRequestResponse,
  PasswordResetResponse,
  AdminStats,
  AdminUsersResponse,
  AdminPendingVerificationsResponse,
  AdminCommutesResponse,
  AdminRidesResponse,
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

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
    const token = authService.getAccessToken();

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

    let response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (response.status === 401 && !endpoint.includes('/api/users/login') && !endpoint.includes('/api/users/register') && !endpoint.includes('/api/refresh')) {
      const newToken = await authService.refreshAccessToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, { ...config, headers });
      }
    }

    if (response.status === 401) {
      sessionManager.handleExpiry(endpoint);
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

  patch<T>(endpoint: string, body?: Record<string, unknown>, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  },

  delete<T>(endpoint: string, options?: ApiOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  },

  // --- User endpoints ---

  getDriverProfile(uid: string): Promise<GetDriverProfileResponse> {
    return this.get<GetDriverProfileResponse>(`/api/users/${uid}/public`);
  },

  getMyProfile(): Promise<GetProfileResponse> {
    return this.get<GetProfileResponse>('/api/users/me');
  },

  updateMyProfile(updates: Partial<UserProfile>): Promise<UpdateProfileResponse> {
    return this.patch<UpdateProfileResponse>('/api/users/me', updates as Record<string, unknown>);
  },

  createUserProfile(body: Record<string, unknown>): Promise<GetProfileResponse> {
    return this.post<GetProfileResponse>('/api/users', body);
  },

  updatePhone(mobileNumber: string): Promise<UpdateProfileResponse> {
    return this.patch<UpdateProfileResponse>('/api/users/me/phone', { mobileNumber });
  },

  updateVehicle(vehicle: Record<string, unknown>): Promise<UpdateProfileResponse> {
    return this.patch<UpdateProfileResponse>('/api/users/me/vehicle', vehicle);
  },

  getMatchingPreferences(): Promise<MatchingPreferences> {
    return this.get<MatchingPreferences>('/api/users/me/matching-preferences');
  },

  updateMatchingPreferences(prefs: Partial<MatchingPreferences>): Promise<MatchingPreferences> {
    return this.patch<MatchingPreferences>('/api/users/me/matching-preferences', prefs as Record<string, unknown>);
  },

  updateAddresses(addresses: Record<string, unknown>): Promise<UpdateProfileResponse> {
    return this.patch<UpdateProfileResponse>('/api/users/me/addresses', addresses);
  },

  getTopRatedDrivers(): Promise<User[]> {
    return this.get<User[]>('/api/users/drivers/top-rated');
  },

  autocomplete(query: string): Promise<{ results: any[] }> {
    return this.get<{ results: any[] }>(`/api/commutes/autocomplete?q=${encodeURIComponent(query)}`);
  },


  // --- Commute endpoints ---

  getMyCommutes(params?: PaginationParams): Promise<Commute[]> {
    const qs = params ? `?${new URLSearchParams({ page: String(params.page ?? 1), pageSize: String(params.pageSize ?? 20) }).toString()}` : '';
    return this.get<Commute[]>(`/api/commutes/my${qs}`);
  },

  getCommuteById(commuteId: string): Promise<Commute> {
    return this.get<Commute>(`/api/commutes/${commuteId}`);
  },

  createCommute(commute: Record<string, unknown>): Promise<Commute> {
    return this.post<Commute>('/api/commutes', commute);
  },

  updateCommute(commuteId: string, updates: Record<string, unknown>): Promise<Commute> {
    return this.patch<Commute>(`/api/commutes/${commuteId}`, updates);
  },

  searchCommutes(params: {
    pickupLat: number;
    pickupLng: number;
    dropoffLat: number;
    dropoffLng: number;
    desiredTime: string;
    shift: string;
    /** ISO date the rider wants to travel; the API filters recurring + one-off schedules by it. */
    date?: string;
  }): Promise<SearchCommutesResponse> {
    const qs = new URLSearchParams({
      pickupLat: String(params.pickupLat),
      pickupLng: String(params.pickupLng),
      dropoffLat: String(params.dropoffLat),
      dropoffLng: String(params.dropoffLng),
      desiredTime: params.desiredTime,
      shift: params.shift,
    });
    if (params.date) qs.set('date', params.date);
    return this.get<SearchCommutesResponse>(`/api/commutes/match?${qs.toString()}`);
  },

  // --- Ride endpoints ---

  getMyBookings(): Promise<MyBookingsResponse> {
    return this.get<MyBookingsResponse>('/api/rides/my-bookings');
  },

  getMyRequests(): Promise<MyRequestsResponse> {
    return this.get<MyRequestsResponse>('/api/rides/my-requests');
  },

  getActivityHistory(): Promise<ActivityHistoryResponse> {
    return this.get<ActivityHistoryResponse>('/api/rides/activity');
  },

  createRide(ride: Record<string, unknown>): Promise<CreateRideResponse> {
    return this.post<CreateRideResponse>('/api/rides', ride);
  },

  performRideAction(rideId: string, action: RideAction): Promise<RideActionResponse> {
    return this.patch<RideActionResponse>(`/api/rides/${rideId}/${action}`, {});
  },

  // --- Notification endpoints ---

  getNotifications(): Promise<NotificationListResponse> {
    return this.get<NotificationListResponse>('/api/notifications');
  },

  getUnreadCount(): Promise<UnreadCountResponse> {
    return this.get<UnreadCountResponse>('/api/notifications/unread-count');
  },

  markNotificationRead(notificationId: string): Promise<EmptyResponse> {
    return this.patch<EmptyResponse>(`/api/notifications/${notificationId}/read`, {});
  },

  markAllNotificationsRead(): Promise<EmptyResponse> {
    return this.patch<EmptyResponse>('/api/notifications/read-all', {});
  },

  deleteNotification(notificationId: string): Promise<EmptyResponse> {
    return this.delete<EmptyResponse>(`/api/notifications/${notificationId}`);
  },

  // --- Chat endpoints ---

  getConversations(): Promise<ConversationsResponse> {
    return this.get<ConversationsResponse>('/api/chat');
  },

  getChatMessages(rideId: string): Promise<ChatMessagesResponse> {
    return this.get<ChatMessagesResponse>(`/api/chat/${rideId}`);
  },

  sendChatMessage(rideId: string, message: string): Promise<SendMessageResponse> {
    return this.post<SendMessageResponse>(`/api/chat/${rideId}`, { text: message });
  },

  // --- Ride Ratings ---

  rateRide(rideId: string, rating: number, comment?: string): Promise<RateRideResponse> {
    return this.post<RateRideResponse>(`/api/rides/${rideId}/rate`, { rating, comment });
  },

  getRideRating(rideId: string): Promise<RideRatingResponse> {
    return this.get<RideRatingResponse>(`/api/rides/${rideId}/rating`);
  },

  getUserRatings(uid: string): Promise<UserRatingsResponse> {
    return this.get<UserRatingsResponse>(`/api/users/${uid}/ratings`);
  },

  // --- Verification endpoints ---

  getVerificationStatus(): Promise<VerificationStatus> {
    return this.get<VerificationStatus>('/api/verification/status');
  },

  // OTP
  sendOtp(): Promise<SendOtpResponse> {
    return this.post<SendOtpResponse>('/api/verification/otp/send', {});
  },

  verifyOtp(code: string): Promise<VerifyOtpResponse> {
    return this.post<VerifyOtpResponse>('/api/verification/otp/verify', { code });
  },

  resendOtp(): Promise<ResendOtpResponse> {
    return this.post<ResendOtpResponse>('/api/verification/resend-otp', {});
  },

  // ID Card
  async submitIdCardFile(formData: FormData): Promise<SubmitIdCardResponse> {
    const token = authService.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let response = await fetch(`${API_BASE_URL}/api/verification/id-card/submit`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (response.status === 401) {
      const newToken = await authService.refreshAccessToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(`${API_BASE_URL}/api/verification/id-card/submit`, {
          method: 'POST',
          headers,
          body: formData,
        });
      }
    }

    if (response.status === 401) {
      sessionManager.handleExpiry('/api/verification/id-card/submit');
      throw new ApiClientError(401, 'Session expired');
    }

    return handleResponse<SubmitIdCardResponse>(response);
  },

  // Profile headshot (the single user photo — doubles as the profile/avatar photo)
  async submitHeadshotFile(formData: FormData): Promise<SubmitHeadshotResponse> {
    const token = authService.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let response = await fetch(`${API_BASE_URL}/api/verification/headshot`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (response.status === 401) {
      const newToken = await authService.refreshAccessToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(`${API_BASE_URL}/api/verification/headshot`, {
          method: 'POST',
          headers,
          body: formData,
        });
      }
    }

    if (response.status === 401) {
      sessionManager.handleExpiry('/api/verification/headshot');
      throw new ApiClientError(401, 'Session expired');
    }

    return handleResponse<SubmitHeadshotResponse>(response);
  },

  // --- Geocoding ---

  geocode(query: string): Promise<GeocodeResponse> {
    return this.get<GeocodeResponse>(`/api/commutes/geocode?q=${encodeURIComponent(query)}`);
  },

  suggestAreas(query: string, limit = 8): Promise<GeocodeResponse> {
    return this.get<GeocodeResponse>(`/api/commutes/geocode/areas?q=${encodeURIComponent(query)}&limit=${limit}`);
  },

  // --- Password Reset ---

  requestPasswordReset(email: string): Promise<PasswordResetRequestResponse> {
    return this.post<PasswordResetRequestResponse>('/api/password/forgot-password', { email });
  },

  resetPassword(token: string, uid: string, newPassword: string): Promise<PasswordResetResponse> {
    return this.post<PasswordResetResponse>('/api/password/reset-password', { token, uid, newPassword });
  },

  // --- Admin ---

  adminUpdateVerification(uid: string, status: 'pending' | 'verified' | 'rejected', rejectionReason?: string): Promise<unknown> {
    return this.patch<unknown>(`/api/verification/admin/${uid}`, { status, rejectionReason });
  },

  // Admin Dashboard
  getAdminStats(): Promise<AdminStats> {
    return this.get<AdminStats>('/api/admin/stats');
  },

  getAdminUsers(params?: { page?: number; limit?: number; search?: string }): Promise<AdminUsersResponse> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString();
    return this.get<AdminUsersResponse>(`/api/admin/users${query ? '?' + query : ''}`);
  },

  getAdminUser(uid: string): Promise<GetProfileResponse> {
    return this.get<GetProfileResponse>(`/api/admin/users/${uid}`);
  },

  adminUpdateUserRole(uid: string, role: 'executive' | 'admin'): Promise<UpdateProfileResponse> {
    return this.patch<UpdateProfileResponse>(`/api/admin/users/${uid}/role`, { role });
  },

  getAdminPendingVerifications(): Promise<AdminPendingVerificationsResponse> {
    return this.get<AdminPendingVerificationsResponse>('/api/admin/verifications/pending');
  },

  getAdminCommutes(params?: { page?: number; limit?: number; status?: string }): Promise<AdminCommutesResponse> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.status) qs.set('status', params.status);
    const query = qs.toString();
    return this.get<AdminCommutesResponse>(`/api/admin/commutes${query ? '?' + query : ''}`);
  },

  getAdminRides(params?: { page?: number; limit?: number; status?: string }): Promise<AdminRidesResponse> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.status) qs.set('status', params.status);
    const query = qs.toString();
    return this.get<AdminRidesResponse>(`/api/admin/rides${query ? '?' + query : ''}`);
  },

  adminDeactivateUser(uid: string): Promise<{ user: UserProfile; message: string }> {
    return this.patch<{ user: UserProfile; message: string }>(`/api/admin/users/${uid}/deactivate`);
  },

  // --- Verification documents ---

  /**
   * Fetch a user's ID document as an object URL.
   *
   * ID documents are deliberately not served statically and cannot be dropped
   * into an <img src> (image loads carry no Authorization header). The caller
   * fetches the bytes with the Bearer token and hands them to the browser as a
   * blob URL — it owns that URL and must revoke it when finished.
   */
  async getIdCardObjectUrl(uid: string): Promise<string> {
    const endpoint = `/api/verification/id-card/${uid}`;
    const token = authService.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let response = await fetch(`${API_BASE_URL}${endpoint}`, { headers });

    if (response.status === 401) {
      const newToken = await authService.refreshAccessToken();
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, { headers });
      }
    }

    if (response.status === 401) {
      sessionManager.handleExpiry(endpoint);
      throw new ApiClientError(401, 'Session expired');
    }

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({ error: 'Failed to load ID card' }));
      throw new ApiClientError(response.status, error.error, error.code);
    }

    return URL.createObjectURL(await response.blob());
  },
};
