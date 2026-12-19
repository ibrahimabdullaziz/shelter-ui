export type Role = "GUEST" | "HOST" | "ADMIN";
export type UserRole = Role;

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "REJECTED"
  | "CANCELLED"
  | "COMPLETED";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isVerified?: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export type LoginRequest = LoginPayload;

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  /** Defaults to GUEST on the server. ADMIN can't be chosen. */
  role?: Extract<Role, "GUEST" | "HOST">;
}

export interface ResendVerificationResponse {
  retryAfterSeconds: number;
}

export type RegisterRequest = RegisterPayload;

export interface RefreshPayload {
  token: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RegisterResponse {
  status: number;
  message: string;
}

export interface ApiResponse<T> {
  status: number | string;
  message: string;
  data: T;
}

export type AuthResponse = ApiResponse<AuthTokens>;

export interface RefreshResponse {
  status: number;
  message: string;
  accessToken: string;
  refreshToken: string;
}

export interface Country {
  id: string;
  name: string;
  code: string;
}

export interface City {
  id: string;
  name: string;
  countryId: string;
}

export interface Currency {
  id: string;
  code: string;
  symbol?: string;
  name?: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  cityId: string;
  categoryId: string;
  currencyId: string;
  isActive?: boolean;
  ownerId?: string;
  photos?: UnitPhoto[];
  createdAt?: string;
  /** Included by GET /api/units/:id only. */
  city?: City & { country?: Country };
  category?: Category;
  currency?: Currency;
  owner?: Pick<User, "firstName" | "lastName">;
}

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UnitPage {
  units: Unit[];
  meta?: PageMeta;
}

export interface UnitFilters {
  cityId?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface CreateUnitPayload {
  title: string;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  cityId: string;
  categoryId: string;
  currencyId: string;
}

export type UpdateUnitPayload = Partial<CreateUnitPayload>;

export interface UnitPhoto {
  id: string;
  url: string;
  publicId: string;
  unitId: string;
}

export interface Booking {
  id: string;
  unitId: string;
  guestId: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
  totalPrice: number | string;
  status: BookingStatus;
  createdAt?: string;
  unit?: Unit;
  /** Included by GET /api/bookings/host only. */
  guest?: Pick<User, "id" | "firstName" | "lastName">;
}

export interface CreateBookingPayload {
  unitId: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
}

export interface UpdateBookingPayload {
  checkIn: string;
  checkOut: string;
  guests?: number;
}

export interface UnitAvailability {
  unitId: string;
  from: string;
  to: string;
  bookedRanges: Array<{ checkIn: string; checkOut: string }>;
}

export interface CreateCountryPayload {
  name: string;
  code: string;
}

export interface CreateCityPayload {
  name: string;
  countryId: string;
}

export interface CreateCategoryPayload {
  name: string;
}

export interface CreateCurrencyPayload {
  code: string;
  symbol: string;
}

export interface CreateReviewPayload {
  rating: number;
  comment?: string;
}

export interface Review {
  id: string;
  unitId: string;
  guestId: string;
  guest?: Pick<User, "firstName" | "lastName"> & { id?: string } | null;
  rating: number;
  comment?: string | null;
  createdAt?: string;
}

export interface UnitReviews {
  reviews: Review[];
  avgRating?: {
    _avg?: {
      rating?: number | null;
    };
  };
}

export interface Favorite {
  userId: string;
  unitId: string;
}

export interface ApiError {
  success: boolean;
  message: string;
}
