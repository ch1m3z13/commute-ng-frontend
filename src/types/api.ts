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
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  addresses?: Address[];
  vehicle?: Vehicle | null;
  rating?: number;
  reviewCount?: number;
  verificationStatus?: 'pending' | 'verified' | 'rejected';
  isVerified?: boolean;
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
  authorPhotoURL?: string | null;
  startPoint: string;
  startPointLat: number;
  startPointLng: number;
  destination: string;
  destinationLat: number;
  destinationLng: number;
  departureTime: string;
  shift: 'morning' | 'evening';
  seatsAvailable: number;
  carYear: number;
  carMake: string;
  carModel: string;
  plateNumber: string;
  recurring?: boolean;
  daysOfWeek?: string[];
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
  passengerId: string;
  driverId: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled' | 'auto_suggested';
  matchScore?: number;
  detourMeters?: number;
  requestedAt: string;
  respondedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
}

// Ride from passenger's view (booking)
export interface Booking extends Ride {
  driverName: string;
  driverPhotoURL?: string | null;
  startPoint: string;
  destination: string;
  departureTime: string;
  carYear: number;
  carMake: string;
  carModel: string;
  plateNumber: string;
}

// Ride from driver's view (request)
export interface RideRequest extends Ride {
  passengerName: string;
  passengerPhotoURL?: string | null;
  startPoint: string;
  destination: string;
  departureTime: string;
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
  user: User;
}

export interface RegisterResponse {
  token: string;
  user: User;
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
  type: 'ride_request' | 'ride_accepted' | 'ride_rejected' | 'ride_cancelled' | 'ride_completed' | 'system' | string;
  title: string;
  body: string;
  read: boolean;
  rideId?: string;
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

// Verification
export type VerificationTier = 'basic' | 'standard' | 'full';
export type IdCardStatus = 'not_submitted' | 'pending_review' | 'approved' | 'rejected';

export interface VerificationStatus {
  /** Backward-compatible flag (true only at 'full' tier) */
  isVerified: boolean;
  /** 'unverified' | 'pending' | 'verified' | 'rejected' */
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  /** 'basic' | 'standard' | 'full' */
  tier: VerificationTier;
  /** Email OTP step completed */
  emailVerified: boolean;
  /** NIN format validated */
  ninVerified: boolean;
  /** ID card approved by admin */
  idCardVerified: boolean;
  /** State of ID card document submission */
  idCardStatus: IdCardStatus;
  /** Present when verificationStatus === 'rejected' */
  rejectionReason?: string;
}

export interface SubmitVerificationResponse {
  isVerified: boolean;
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

// NIN
export interface ValidateNinResponse {
  message: string;
  ninVerified: boolean;
}

// ID Card
export interface SubmitIdCardResponse {
  message: string;
  idCardStatus: IdCardStatus;
  verificationStatus: 'pending';
}

// Matching preferences
export interface MatchingPreferences {
  maxDetourMeters?: number;
  preferredShift?: 'morning' | 'evening';
  [key: string]: unknown;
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
