// Core domain models
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  phoneNumber?: string | null;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile extends User {
  role?: 'executive' | 'admin';
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  addresses?: Address[];
  vehicle?: Vehicle | null;
  carMake?: string;
  carModel?: string;
  carYear?: string;
  plateNumber?: string;
  rating?: number;
  reviewCount?: number;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  isVerified?: boolean;
  /** Whether the profile headshot (photoURL) passed admin review */
  photoVerified?: boolean;
  photoRejected?: boolean;
  photoReviewedAt?: string;
  mobileNumber?: string;
  company?: string;
  nin?: string;
  homeAddress?: string;
  homeLat?: number;
  homeLng?: number;
  officeAddress?: string;
  officeLat?: number;
  officeLng?: number;
  /** Region metadata for multi-city support */
  homeCityId?: string;
  homeState?: string;
}

export interface Address {
  id: string;
  label: string;
  street: string;
  lat: number;
  lng: number;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  color?: string;
  seatsCapacity: number;
  createdAt: string;
  updatedAt: string;
}

// Commute = published ride by a driver
export interface Commute {
  id: string;
  authorUid: string;
  authorName: string;
  authorPhoto?: string | null;
  startPoint: string;
  startLat: number;
  startLng: number;
  destination: string;
  destLat: number;
  destLng: number;
  departureTime: string;
  shift: 'morning' | 'evening';
  seatsAvailable: number;
  carYear: number;
  carMake: string;
  carModel: string;
  plateNumber: string;
  recurring?: boolean;
  daysOfWeek?: string[];
  commuteDate?: string | null;
  pickupRadiusMeters?: number;
  timeFlexibilityMinutes?: number;
  authorRating?: number;
  createdAt: string;
  updatedAt: string;
  /** Region metadata for multi-city support */
  cityId?: string;
  state?: string;
}

// Ride = booking from passenger's perspective, request from driver's perspective
export interface Ride {
  id: string;
  commuteId: string;
  passengerUid: string;
  driverUid: string;
  passengerName?: string;
  passengerPhoto?: string | null;
  driverName?: string;
  driverPhotoURL?: string | null;
  startPoint: string;
  destination: string;
  departureTime: string;
  seatsAvailable: number;
  carMake?: string;
  carModel?: string;
  carYear?: string;
  plateNumber?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled' | 'auto_suggested';
  matchScore?: number;
  detourMeters?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Ride from passenger's view (booking)
export interface Booking extends Ride {
  driverName: string;
  driverPhotoURL?: string | null;
  startPoint: string;
  destination: string;
  departureTime: string;
  carYear: string;
  carMake: string;
  carModel: string;
  plateNumber: string;
}

// Ride from driver's view (request)
export interface RideRequest extends Ride {
  passengerName: string;
  passengerPhoto?: string | null;
}

// Search result: a commute with match quality info
export interface CommuteMatch {
  commute: Commute;
  matchScore: number;
  seatsRemaining: number;
  totalDetourMeters: number;
  pickupDetourMeters: number;
  dropoffDetourMeters: number;
  timeDeltaMinutes: number;
}

// API Response Contracts

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Auth API responses
export interface LoginResponse {
  token: string;
  uid: string;
  refreshToken: string;
}

export interface RegisterResponse {
  token: string;
  uid: string;
  refreshToken: string;
  emailVerificationRequired?: boolean;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

// Ride API responses
export interface MyBookingsResponse {
  rides: Booking[];
}

export interface MyRequestsResponse {
  rides: RideRequest[];
}

export interface SearchCommutesResponse {
  matches: CommuteMatch[];
  totalCount?: number;
}

export interface CreateRideResponse {
  ride: Ride;
}

export interface UpdateRideResponse {
  ride: Ride;
}

// Profile API responses
export interface GetProfileResponse {
  user: UserProfile;
}

export interface UpdateProfileResponse {
  user: UserProfile;
}

export interface GetUserResponse {
  user: User;
}

// Public driver profile returned by GET /api/users/:uid/public.
// Deliberately excludes PII we don't want public (NIN, home address, docs).
export interface PublicDriverProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  phoneNumber?: string | null;
  rating?: number | null;
  isVerified?: boolean;
  vehicle?: {
    make: string;
    model: string;
    year: number;
    plateNumber: string;
  } | null;
}

export interface GetDriverProfileResponse {
  driver: PublicDriverProfile;
}

// Geocoding
export interface GeocodeResult {
  displayName: string;
  lat: number;
  lng: number;
}

export interface GeocodeResponse {
  results: GeocodeResult[];
}

// Notifications
export interface Notification {
  id: string;
  type: 'ride_request' | 'request_accepted' | 'request_rejected' | 'ride_cancelled' | 'ride_completed' | 'ride_reminder' | 'match_suggested' | 'auto_accepted' | 'capacity_update' | 'verification_approved' | 'verification_rejected' | 'verification_pending';
  title: string;
  body: string;
  read: boolean;
  rideId?: string;
  commuteId?: string;
  actorUid?: string;
  actorName?: string;
  actorPhoto?: string | null;
  startPoint?: string;
  destination?: string;
  departureTime?: string;
  createdAt: string;
}

export interface NotificationListResponse {
  notifications: Notification[];
}

export interface UnreadCountResponse {
  count: number;
}

// Chat
export interface ChatMessage {
  id: string;
  rideId: string;
  senderUid: string;
  senderName: string;
  body: string;
  createdAt: string;
}

export interface ChatMessagesResponse {
  messages: ChatMessage[];
}

export interface SendMessageResponse {
  message: ChatMessage;
}

export interface Conversation {
  rideId: string;
  otherUser: {
    uid: string;
    displayName: string;
    photoURL: string | null;
  };
  lastMessage: ChatMessage | null;
  unreadCount: number;
}

export interface ConversationsResponse {
  conversations: Conversation[];
}

// Ride Ratings
export interface RideRating {
  id: string;
  rideId: string;
  raterUid: string;
  rateeUid: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface RideRatingResponse {
  rating: RideRating | null;
}

export interface UserRatingsResponse {
  average: number;
  count: number;
  ratings: RideRating[];
}

export interface RateRideRequest {
  rating: number;
  comment?: string;
}

export interface RateRideResponse {
  id: string;
  rideId: string;
  raterUid: string;
  rateeUid: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

// Verification
export type VerificationTier = 'basic' | 'full';
export type IdCardStatus = 'not_submitted' | 'pending_review' | 'approved' | 'rejected';
export type PhotoStatus = 'not_submitted' | 'pending_review' | 'approved' | 'rejected';

export interface VerificationStatus {
  /** Backward-compatible flag (true only at 'full' tier) */
  isVerified: boolean;
  /** 'unverified' | 'pending' | 'verified' | 'rejected' */
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  /** 'basic' | 'full' */
  tier: VerificationTier;
  /** Email OTP step completed */
  emailVerified: boolean;
  /** ID card approved by admin */
  idCardVerified: boolean;
  /** State of ID card document submission */
  idCardStatus: IdCardStatus;
  /** Whether the profile headshot passed admin review */
  photoVerified: boolean;
  /** State of the profile headshot submission */
  photoStatus: PhotoStatus;
  /** ISO timestamp of last photo review */
  photoReviewedAt?: string;
  /** Present when verificationStatus === 'rejected' */
  rejectionReason?: string;
}

// Profile headshot
export interface SubmitHeadshotResponse {
  message: string;
  photoStatus: PhotoStatus;
  photoURL: string;
}

// Activity history (commutes published + rides participated in)
export type ActivityKind = 'commute' | 'ride';
export type ActivityRole = 'driver' | 'passenger' | 'owner';

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  role: ActivityRole;
  startPoint: string;
  destination: string;
  departureTime: string;
  status: string;
  carMake?: string;
  carModel?: string;
  carYear?: string;
  plateNumber?: string;
  matchScore?: number;
  detourMeters?: number;
  counterpartyName?: string;
  counterpartyPhoto?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActivityHistoryResponse {
  activity: ActivityItem[];
}

// OTP
export interface SendOtpResponse {
  message: string;
  expiresInSeconds: number;
  /** Dev only — remove in production */
  _debug_otp?: string;
}

export interface VerifyOtpResponse {
  message: string;
  emailVerified: boolean;
}

export interface ResendOtpResponse {
  message: string;
  expiresInSeconds: number;
  _debug_otp?: string;
}

// ID Card
export interface SubmitIdCardResponse {
  message: string;
  idCardStatus: IdCardStatus;
  verificationStatus: 'pending';
}

// Matching preferences
export interface MatchingPreferences {
  autoAccept?: boolean;
  maxPickupDetourMeters?: number;
  timeFlexibilityMinutes?: number;
  preferredShift?: 'morning' | 'evening' | 'any';
  [key: string]: unknown;
}

// Password Reset
export interface PasswordResetRequestResponse {
  message: string;
}

export interface PasswordResetResponse {
  message: string;
}

// Address
export interface UpdateAddressesRequest {
  addresses: Array<{
    id: string;
    label: string;
    street: string;
    lat: number;
    lng: number;
  }>;
}

// Pagination params
export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// Paginated response wrapper
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Ride action (accept, reject, cancel, complete)
export type RideAction = 'accept' | 'reject' | 'cancel' | 'complete';

export interface RideActionResponse {
  ride: Ride;
}

export interface EmptyResponse {
  // Intentionally empty — for 200 responses with no body
}

// ─── Admin Types ────────────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number;
  pendingVerifications: number;
  activeCommutes: number;
  activeRides: number;
}

export interface AdminUser {
  uid: string;
  displayName: string;
  email: string;
  mobileNumber?: string;
  role: string;
  verificationStatus: string;
  isVerified: boolean;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUsersResponse {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminPendingUser {
  uid: string;
  displayName: string;
  email: string;
  mobileNumber?: string;
  nin?: string;
  verificationStatus: string;
  hasIdCard: boolean;
  idCardVerified: boolean;
  photoURL?: string;
  photoVerified: boolean;
  rejectionReason?: string;
  createdAt: string;
}

export interface AdminPendingVerificationsResponse {
  users: AdminPendingUser[];
}

export interface AdminCommute {
  id: string;
  authorUid: string;
  authorName: string;
  authorEmail: string;
  startPoint: string;
  destination: string;
  departureTime: string;
  seatsAvailable: number;
  status: string;
  type: string;
  shift?: string;
  createdAt: string;
}

export interface AdminCommutesResponse {
  commutes: AdminCommute[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminRide {
  id: string;
  commuteId: string;
  driverUid: string;
  driverName: string;
  driverEmail: string;
  passengerUid: string;
  passengerName: string;
  passengerEmail: string;
  startPoint: string;
  destination: string;
  departureTime: string;
  status: string;
  matchScore?: number;
  createdAt: string;
}

export interface AdminRidesResponse {
  rides: AdminRide[];
  total: number;
  page: number;
  pageSize: number;
}
