export interface TicketTier {
  id: string;
  name: string;
  price: number;
  currency: string;
  quantityTotal: number;
  quantitySold: number;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: "conference" | "wedding" | "concert" | "b2b";
  startDate: string;
  endDate: string;
  venueName: string;
  address?: string;
  isVirtual: boolean;
  virtualLink?: string;
  bannerUrl?: string;
  status: "draft" | "published" | "cancelled" | "completed";
  ticketTiers: TicketTier[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "attendee" | "organizer" | "admin" | "super_admin";
}
