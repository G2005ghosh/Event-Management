import { EventItem } from "@/types/event";
import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export const api = axios.create({
  baseURL: BACKEND_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 5000,
});

// Attach JWT access_token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token && !token.startsWith("demo-token")) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// --- Auth -----------------------------------------------------------

export async function loginUser(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  if (data.access_token) {
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("user_info", JSON.stringify(data.user));
  }
  return data;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role?: string;
  companyName?: string;
}) {
  const { data } = await api.post("/auth/register", payload);
  if (data.access_token) {
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("user_info", JSON.stringify(data.user));
  }
  return data;
}


export async function sendOtp(emailOrPhone: string) {
  const { data } = await api.post("/auth/send-otp", { emailOrPhone });
  return data;
}

export async function resetPasswordWithOtp(emailOrPhone: string, otp: string, newPassword: string) {
  const { data } = await api.post("/auth/reset-password-otp", { emailOrPhone, otp, newPassword });
  return data;
}

export async function getMe() {

  try {
    const { data } = await api.get("/auth/me");
    return data;
  } catch {
    return null;
  }
}

// --- Events ---------------------------------------------------------

export async function fetchEvents(params?: {
  category?: string;
  search?: string;
  status?: string;
  location?: string;
  date?: string;
}): Promise<EventItem[]> {
  try {
    const { data } = await api.get("/events", { params });
    return Array.isArray(data) ? data : data?.events || data?.data || [];
  } catch (err) {
    console.error("fetchEvents failed:", err);
    return [];
  }
}

export async function fetchEventBySlug(slug: string) {
  try {
    const { data } = await api.get(`/events/slug/${slug}`);
    return data;
  } catch (err) {
    console.error(`fetchEventBySlug failed for ${slug}:`, err);
    return null;
  }
}

export async function fetchEventById(id: string) {
  try {
    const { data } = await api.get(`/events/${id}`);
    return data;
  } catch (err) {
    console.error(`fetchEventById failed for ${id}:`, err);
    return null;
  }
}

export async function createEvent(payload: Record<string, unknown>) {
  const { data } = await api.post("/events", payload);
  return data;
}

export async function updateEvent(id: string, payload: Record<string, unknown>) {
  const { data } = await api.put(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id: string) {
  const { data } = await api.delete(`/events/${id}`);
  return data;
}

export async function getOrganizerStats() {
  try {
    const { data } = await api.get("/events/organizer/stats");
    return data;
  } catch {
    return null;
  }
}

// --- Registrations --------------------------------------------------

export async function createRazorpayOrder(amount: number, currency: string, eventId: string, ticketTierId: string) {
  const { data } = await api.post("/registrations/create-order", { amount, currency, eventId, ticketTierId });
  return data;
}

export async function verifyRazorpayPayment(payload: {
  eventId: string;
  ticketTierId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  amount: number;
  currency: string;
}) {
  const { data } = await api.post("/registrations/verify-payment", payload);
  return data;
}

export async function registerForEvent(eventId: string, ticketTierId: string) {
  const { data } = await api.post("/registrations", { eventId, ticketTierId });
  return data;
}

export async function scanTicket(qrCodeToken: string, eventId: string) {
  const { data } = await api.post("/registrations/check-in", { qrCodeToken, eventId });
  return data;
}

export async function getMyRegistrations() {
  try {
    const { data } = await api.get("/registrations/my");
    return data;
  } catch {
    return [];
  }
}

export async function cancelRegistration(id: string) {
  const { data } = await api.delete(`/registrations/${id}`);
  return data;
}

// --- Admin Payouts ---------------------------------------------------

export async function getAdminPayouts(status?: string) {
  const params = status && status !== "all" ? { status } : {};
  const { data } = await api.get("/admin/payouts", { params });
  return data;
}

export async function getAdminPayments() {
  const { data } = await api.get("/admin/payments");
  return data;
}

export async function createAdminPayout(organizerId: string, amount: number) {
  const { data } = await api.post("/admin/payouts", { organizerId, amount });
  return data;
}

export async function processAdminPayout(id: string) {
  const { data } = await api.put(`/admin/payouts/${id}/process`);
  return data;
}

export async function rejectAdminPayout(id: string) {
  const { data } = await api.put(`/admin/payouts/${id}/reject`);
  return data;
}


