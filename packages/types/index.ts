export type UserRole = 'attendee' | 'organizer' | 'admin' | 'super_admin';
export type EventCategory = 'conference' | 'wedding' | 'concert' | 'b2b';
export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';
export type RegistrationStatus = 'pending' | 'confirmed' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';
export type PaymentProvider = 'razorpay' | 'stripe';
export type DiscountType = 'percentage' | 'fixed';
export type SponsorTier = 'platinum' | 'gold' | 'silver';
export type NotificationType = 'email' | 'sms';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface OrganizerProfile {
  id: string;
  userId: string;
  companyName: string;
  verified: boolean;
  payoutAccountId?: string | null;
  user?: User;
}

export interface Event {
  id: string;
  organizerId: string;
  title: string;
  slug: string;
  description: string;
  category: EventCategory;
  startDate: string | Date;
  endDate: string | Date;
  venueName?: string | null;
  address?: string | null;
  isVirtual: boolean;
  virtualLink?: string | null;
  bannerUrl?: string | null;
  status: EventStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
  organizer?: OrganizerProfile;
  ticketTiers?: TicketTier[];
  speakers?: Speaker[];
  sessions?: Session[];
  sponsors?: Sponsor[];
}

export interface TicketTier {
  id: string;
  eventId: string;
  name: string;
  price: number;
  currency: string;
  quantityTotal: number;
  quantitySold: number;
  saleStart?: string | Date | null;
  saleEnd?: string | Date | null;
}

export interface Registration {
  id: string;
  eventId: string;
  ticketTierId: string;
  userId: string;
  status: RegistrationStatus;
  qrCodeToken: string;
  checkedInAt?: string | Date | null;
  createdAt: string | Date;
  event?: Event;
  ticketTier?: TicketTier;
  user?: User;
  payment?: Payment | null;
}

export interface Payment {
  id: string;
  registrationId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  providerPaymentId: string;
  status: PaymentStatus;
  createdAt: string | Date;
}

export interface PromoCode {
  id: string;
  eventId: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  maxUses: number;
  usesCount: number;
  expiresAt?: string | Date | null;
}

export interface Speaker {
  id: string;
  eventId: string;
  name: string;
  bio?: string | null;
  photoUrl?: string | null;
  company?: string | null;
}

export interface Session {
  id: string;
  eventId: string;
  title: string;
  speakerId?: string | null;
  startTime: string | Date;
  endTime: string | Date;
  trackName?: string | null;
  room?: string | null;
  speaker?: Speaker | null;
}

export interface Sponsor {
  id: string;
  eventId: string;
  name: string;
  logoUrl: string;
  tier: SponsorTier;
  websiteUrl?: string | null;
}

export interface NotificationLog {
  id: string;
  userId: string;
  type: NotificationType;
  templateName: string;
  sentAt: string | Date;
  status: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface CreateEventDto {
  title: string;
  slug?: string;
  description: string;
  category: EventCategory;
  startDate: string;
  endDate: string;
  venueName?: string;
  address?: string;
  isVirtual?: boolean;
  virtualLink?: string;
  bannerUrl?: string;
  ticketTiers?: Array<{
    name: string;
    price: number;
    currency?: string;
    quantityTotal: number;
    saleStart?: string;
    saleEnd?: string;
  }>;
}

export interface CreateRegistrationDto {
  eventId: string;
  ticketTierId: string;
  promoCode?: string;
}

export interface CheckInDto {
  qrCodeToken: string;
}

export interface AnalyticsSummary {
  totalEvents: number;
  totalTicketsSold: number;
  totalRevenue: number;
  recentRegistrations: Registration[];
}
