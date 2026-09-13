"use client";

import { useState, use, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "react-qr-code";
import { fetchEventById, createRazorpayOrder, verifyRazorpayPayment, registerForEvent } from "@/lib/api";

export default function CheckoutPage({ params }: { params: Promise<{ eventId: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const initialTierId = searchParams.get("tier");

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [selectedTierId, setSelectedTierId] = useState<string>("");
  const [ticketCount, setTicketCount] = useState(1);
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState("");

  const [attendeeName, setAttendeeName] = useState("");
  const [attendeeEmail, setAttendeeEmail] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  // Load Razorpay Script dynamically
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    fetchEventById(resolvedParams.eventId).then((data) => {
      setEvent(data);
      if (data && data.ticketTiers?.length > 0) {
        setSelectedTierId(initialTierId || data.ticketTiers[0].id);
      }
      setLoading(false);
    });
  }, [resolvedParams.eventId, initialTierId]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-50 text-neutral-500">
        Loading secure checkout...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-50 text-neutral-500">
        Event not found.
      </div>
    );
  }

  const selectedTier = event.ticketTiers?.find((t: any) => t.id === selectedTierId) || event.ticketTiers?.[0];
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

  async function handleCompleteBooking(e: React.FormEvent) {
    e.preventDefault();
    setIsProcessing(true);

    try {
      if (grandTotal === 0) {
        // Free ticket - just register directly
        const data = await registerForEvent(event.id, selectedTier.id);
        setConfirmedBooking({
          ref: data.id.substring(0, 8).toUpperCase(),
          qrToken: "TKT-" + data.id.substring(0, 12).toUpperCase(),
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
        setIsProcessing(false);
        return;
      }

      // Paid Ticket - Create Razorpay Order
      const order = await createRazorpayOrder(grandTotal, selectedTier.currency);
      
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: event.title,
        description: `Ticket: ${selectedTier.name}`,
        order_id: order.id,
        config: {
          display: {
            blocks: {
              upi: {
                name: "Pay using UPI",
                instruments: [{ method: "upi" }]
              },
              cards_netbanking: {
                name: "Cards, Netbanking & Wallets",
                instruments: [
                  { method: "card" },
                  { method: "netbanking" },
                  { method: "wallet" }
                ]
              }
            },
            sequence: ["block.upi", "block.cards_netbanking"],
            preferences: { show_default_blocks: false }
          }
        },
        handler: async function (response: any) {
          try {
            // Verify payment on backend
            const regData = await verifyRazorpayPayment({
              eventId: event.id,
              ticketTierId: selectedTier.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: grandTotal,
              currency: selectedTier.currency,
            });

            setConfirmedBooking({
              ref: regData.id.substring(0, 8).toUpperCase(),
              qrToken: "TKT-" + regData.id.substring(0, 12).toUpperCase(),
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
          } catch (err) {
            console.error(err);
            alert("Payment verification failed. Please contact support.");
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: attendeeName,
          email: attendeeEmail,
        },
        theme: {
          color: "#0f172a", // slate-900 to match professional UI
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        alert("Payment failed: " + response.error.description);
        setIsProcessing(false);
      });
      rzp.open();

    } catch (error) {
      console.error(error);
      alert("Failed to initiate checkout. Please try again.");
      setIsProcessing(false);
    }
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
              <div className="flex items-center justify-center rounded-xl bg-white p-2 shadow-sm border border-neutral-100">
                <QRCode 
                  value={confirmedBooking.qrToken} 
                  size={144} 
                  level="H"
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }} 
                />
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
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8">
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
              {event.ticketTiers?.map((tier: any) => {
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
                  {selectedTier?.name} x {ticketCount}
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
                ? "Securely Processing..."
                : grandTotal === 0
                ? "Claim Free Ticket"
                : `Pay ${selectedTier?.currency} ${grandTotal}`}
            </button>

            <p className="mt-3 text-center text-[11px] text-neutral-400">
              🔒 Bank-grade security • 100% Guaranteed admission
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
