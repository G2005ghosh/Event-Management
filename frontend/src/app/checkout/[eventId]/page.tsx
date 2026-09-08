"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MOCK_EVENTS } from "@/lib/mockData";

export default function CheckoutPage({ params }: { params: Promise<{ eventId: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const initialTierId = searchParams.get("tier");

  const event = MOCK_EVENTS.find((e) => e.id === resolvedParams.eventId) || MOCK_EVENTS[0];
  const [selectedTierId, setSelectedTierId] = useState<string>(initialTierId || event.ticketTiers[0]?.id || "");
  const [ticketCount, setTicketCount] = useState(1);
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState("");

  const [attendeeName, setAttendeeName] = useState("Alex Johnson");
  const [attendeeEmail, setAttendeeEmail] = useState("alex@example.com");

  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  const selectedTier = event.ticketTiers.find((t: any) => t.id === selectedTierId) || event.ticketTiers[0];
  const subtotal = selectedTier ? selectedTier.price * ticketCount : 0;
  const discountAmount = (subtotal * discountPercent) / 100;
  const grandTotal = Math.max(0, subtotal - discountAmount);

  function applyPromo() {
    if (promoCode.trim().toUpperCase() === "GATHER20") {
      setDiscountPercent(20);
      setPromoMessage("Coupon GATHER20 applied: 20% OFF!");
    } else if (promoCode.trim().toUpperCase() === "VIPFREE") {
      setDiscountPercent(100);
      setPromoMessage("Coupon VIPFREE applied: 100% OFF!");
    } else {
      setDiscountPercent(0);
      setPromoMessage("Invalid coupon code. Try 'GATHER20'");
    }
  }

  function handleCompleteBooking(e: React.FormEvent) {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const bookingRef = "GTH-" + Math.random().toString(36).substring(2, 8).toUpperCase();
      const qrToken = "TKT-" + Math.random().toString(36).substring(2, 12).toUpperCase();

      setConfirmedBooking({
        ref: bookingRef,
        qrToken: qrToken,
        tierName: selectedTier.name,
        ticketCount: ticketCount,
        attendeeName,
        attendeeEmail,
        totalPaid: grandTotal,
        currency: selectedTier.currency,
        eventName: event.title,
        eventDate: event.startDate,
        venue: event.isVirtual ? "Virtual Event Access" : event.venueName,
      });
    }, 900);
  }

  if (confirmedBooking) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <div className="rounded-2xl border-2 border-emerald-600 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
            ✓
          </div>
          <span className="mt-4 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Registration Confirmed
          </span>
          <h1 className="mt-2 text-3xl font-bold text-neutral-900">You&apos;re Going!</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Confirmation reference: <strong className="text-neutral-900">{confirmedBooking.ref}</strong>
          </p>

          <div className="mt-8 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-left">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-200 pb-4">
              <div>
                <p className="text-xs uppercase font-medium text-neutral-500">Event</p>
                <h3 className="font-bold text-neutral-900 text-lg">{confirmedBooking.eventName}</h3>
                <p className="text-xs text-neutral-600 mt-1">📍 {confirmedBooking.venue}</p>
              </div>
              <div className="text-center sm:text-right">
                <span className="rounded bg-neutral-900 px-3 py-1 text-xs font-semibold text-white">
                  {confirmedBooking.tierName}
                </span>
                <p className="text-xs text-neutral-500 mt-1">Qty: {confirmedBooking.ticketCount}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center justify-center rounded-lg bg-white p-6 shadow-inner">
              <div className="flex h-36 w-36 items-center justify-center rounded-lg border-2 border-neutral-800 bg-neutral-900 p-2 text-white">
                <div className="text-center">
                  <div className="font-mono text-2xl font-black tracking-widest">[QR]</div>
                  <div className="text-[9px] uppercase tracking-wider mt-1 text-neutral-300">Fast Pass Scan</div>
                </div>
              </div>
              <p className="mt-3 font-mono text-xs font-semibold tracking-wider text-neutral-700">
                TOKEN: {confirmedBooking.qrToken}
              </p>
              <p className="text-xs text-neutral-400">Present this QR code at the venue gate for check-in</p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-neutral-600">
              <div>
                <span className="block font-medium text-neutral-500">Attendee</span>
                <span className="font-semibold text-neutral-900">{confirmedBooking.attendeeName}</span>
              </div>
              <div>
                <span className="block font-medium text-neutral-500">Amount Paid</span>
                <span className="font-semibold text-neutral-900">
                  {confirmedBooking.totalPaid === 0 ? "Free Access" : `${confirmedBooking.currency} ${confirmedBooking.totalPaid}`}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/events"
              className="rounded-lg bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Browse More Events
            </Link>
            <button
              onClick={() => window.print()}
              className="rounded-lg border border-neutral-300 px-6 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              Print Ticket
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 flex items-center gap-2 text-sm text-neutral-500">
        <Link href={`/events/${event.slug}`} className="hover:underline">← Back to Event Details</Link>
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Secure Checkout</h1>
      <p className="mt-1 text-sm text-neutral-600">Finalize your registration for {event.title}</p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column - Form & Ticket Tier Selection */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-900">1. Select Ticket Tier</h2>
            <div className="mt-4 space-y-3">
              {event.ticketTiers.map((tier: any) => {
                const isSelected = tier.id === selectedTierId;
                return (
                  <label
                    key={tier.id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-4 transition ${
                      isSelected
                        ? "border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900"
                        : "border-neutral-200 hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="ticketTier"
                        value={tier.id}
                        checked={isSelected}
                        onChange={() => setSelectedTierId(tier.id)}
                        className="h-4 w-4 text-neutral-900"
                      />
                      <div>
                        <p className="font-semibold text-neutral-900">{tier.name}</p>
                        <p className="text-xs text-neutral-500">
                          {tier.quantityTotal - tier.quantitySold} spots left
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-neutral-900">
                      {tier.price === 0 ? "Free" : `${tier.currency} ${tier.price}`}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
              <span className="text-sm font-medium text-neutral-700">Quantity</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                  className="h-8 w-8 rounded border border-neutral-300 font-bold hover:bg-neutral-100"
                >
                  -
                </button>
                <span className="font-semibold text-neutral-900">{ticketCount}</span>
                <button
                  type="button"
                  onClick={() => setTicketCount(ticketCount + 1)}
                  className="h-8 w-8 rounded border border-neutral-300 font-bold hover:bg-neutral-100"
                >
                  +
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-900">2. Attendee Contact Details</h2>
            <form onSubmit={handleCompleteBooking} id="checkout-form" className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Email Address (for Digital QR Pass)
                </label>
                <input
                  type="email"
                  required
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none"
                />
              </div>
            </form>
          </section>
        </div>

        {/* Right Column - Order Summary */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
            <h2 className="text-lg font-bold text-neutral-900">Order Summary</h2>

            <div className="mt-4 space-y-2 border-b border-neutral-200 pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">
                  {selectedTier?.name} × {ticketCount}
                </span>
                <span className="font-semibold text-neutral-900">
                  {selectedTier?.currency} {subtotal}
                </span>
              </div>
              {discountPercent > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount ({discountPercent}%)</span>
                  <span>-{selectedTier?.currency} {discountAmount}</span>
                </div>
              )}
            </div>

            {/* Promo Code Input */}
            <div className="mt-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code (e.g. GATHER20)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full rounded-md border border-neutral-300 px-3 py-1.5 text-xs focus:border-neutral-500 focus:outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={applyPromo}
                  className="rounded-md bg-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-300"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p className={`mt-1 text-xs ${discountPercent > 0 ? "text-emerald-600 font-medium" : "text-neutral-500"}`}>
                  {promoMessage}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-neutral-200 pt-4">
              <span className="text-base font-bold text-neutral-900">Total</span>
              <span className="text-2xl font-black text-neutral-900">
                {grandTotal === 0 ? "FREE" : `${selectedTier?.currency} ${grandTotal}`}
              </span>
            </div>

            <button
              form="checkout-form"
              type="submit"
              disabled={isProcessing}
              className="mt-6 w-full rounded-lg bg-neutral-900 py-3 text-center text-sm font-semibold text-white shadow transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {isProcessing
                ? "Securing Ticket…"
                : grandTotal === 0
                ? "Claim Free Ticket"
                : `Pay ${selectedTier?.currency} ${grandTotal}`}
            </button>

            <p className="mt-3 text-center text-[11px] text-neutral-400">
              🔒 Instant QR issuance · 100% Guaranteed admission
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

