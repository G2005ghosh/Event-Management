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
    <div className="min-h-screen bg-[#fcfcfc] selection:bg-purple-200 font-sans pb-24">
      {/* Minimalist Top Nav */}
      <div className="w-full px-6 py-8">
        <Link href={`/events/${event.slug}`} className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors text-sm font-medium">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Back to Event
        </Link>
      </div>

      <main className="mx-auto max-w-[1000px] px-6">
        
        {/* Massive Luxury Heading */}
        <div className="mb-16 text-center">
          <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight text-slate-900 uppercase">
            Checkout
          </h1>
          <p className="mt-4 text-lg text-slate-500 uppercase tracking-widest font-medium">
            {event.title}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
          
          {/* Left Column - Minimalist Forms */}
          <div className="space-y-12 lg:col-span-7">
            
            {/* Step 1: Select Ticket */}
            <section>
              <h2 className="text-2xl font-serif text-slate-900 mb-6 border-b border-slate-200 pb-4">1. Select Tickets</h2>
              
              <div className="space-y-2">
                {event.ticketTiers?.map((tier: any) => {
                  const isSelected = tier.id === selectedTierId;
                  const soldOut = tier.quantitySold >= tier.quantityTotal;
                  
                  return (
                    <label
                      key={tier.id}
                      className={`flex cursor-pointer items-center justify-between py-4 transition-all ${
                        soldOut 
                          ? "opacity-40 cursor-not-allowed"
                          : "hover:bg-slate-50 rounded-lg px-2 -mx-2"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`flex h-5 w-5 items-center justify-center rounded-full border border-slate-900 transition-colors ${
                          isSelected ? "bg-slate-900" : "bg-transparent"
                        }`}>
                          {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </div>
                        <input
                          type="radio"
                          name="ticketTier"
                          value={tier.id}
                          checked={isSelected}
                          disabled={soldOut}
                          onChange={() => setSelectedTierId(tier.id)}
                          className="sr-only"
                        />
                        <div>
                          <p className={`text-lg font-medium ${isSelected ? "text-slate-900" : "text-slate-700"}`}>{tier.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {soldOut ? "Sold out" : `${tier.quantityTotal - tier.quantitySold} remaining`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        {isSelected && !soldOut && (
                          <div className="flex items-center gap-3 bg-slate-100 rounded-full px-1 py-1">
                            <button
                              type="button"
                              onClick={(e) => { e.preventDefault(); setTicketCount(Math.max(1, ticketCount - 1)); }}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm text-slate-600 hover:text-slate-900"
                            >
                              -
                            </button>
                            <span className="w-4 text-center text-sm font-bold text-slate-900">{ticketCount}</span>
                            <button
                              type="button"
                              onClick={(e) => { e.preventDefault(); setTicketCount(ticketCount + 1); }}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm text-slate-600 hover:text-slate-900"
                            >
                              +
                            </button>
                          </div>
                        )}
                        <span className="text-lg font-medium text-slate-900 w-16 text-right">
                          {tier.price === 0 ? "FREE" : `${tier.currency} ${tier.price}`}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Attendee Details */}
            <section>
              <h2 className="text-2xl font-serif text-slate-900 mb-6 border-b border-slate-200 pb-4">2. Contact Information</h2>
              
              <form onSubmit={handleCompleteBooking} id="checkout-form" className="space-y-8 mt-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    className="block w-full border-0 border-b-2 border-slate-200 bg-transparent px-0 py-2 text-lg text-slate-900 focus:border-slate-900 focus:ring-0 focus:outline-none placeholder:text-slate-300 transition-colors"
                    placeholder="Evelyn Reed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    className="block w-full border-0 border-b-2 border-slate-200 bg-transparent px-0 py-2 text-lg text-slate-900 focus:border-slate-900 focus:ring-0 focus:outline-none placeholder:text-slate-300 transition-colors"
                    placeholder="evelyn@example.com"
                  />
                </div>
              </form>
            </section>
          </div>

          {/* Right Column - Order Summary Floating Card */}
          <div className="lg:col-span-5 sticky top-12">
            <div className="rounded-3xl bg-white p-8 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] border border-slate-100 relative">
              <h2 className="text-2xl font-serif text-slate-900 mb-8">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-slate-900 font-medium">{selectedTier?.name}</p>
                    <p className="text-sm text-slate-500 mt-1">{ticketCount} × {selectedTier?.currency} {selectedTier?.price}</p>
                  </div>
                  <p className="text-slate-900 font-medium">
                    {selectedTier?.currency} {subtotal.toLocaleString()}
                  </p>
                </div>
                
                {discountPercent > 0 && (
                  <div className="flex justify-between items-center text-sm font-medium text-emerald-600">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{selectedTier?.currency} {discountAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Promo Code Minimalist */}
              <div className="mb-6">
                <div className="flex border-b border-slate-200 pb-2">
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full bg-transparent text-sm uppercase focus:outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="text-xs font-bold uppercase tracking-widest text-slate-900 hover:text-blue-600"
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && (
                  <p className={`mt-2 text-xs font-medium ${discountPercent > 0 ? "text-emerald-600" : "text-rose-500"}`}>
                    {promoMessage}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-6 mb-8">
                <span className="text-lg font-bold text-slate-900">Total</span>
                <span className="text-2xl font-black text-slate-900">
                  {grandTotal === 0 ? "FREE" : `${selectedTier?.currency} ${grandTotal.toLocaleString()}`}
                </span>
              </div>

              <button
                form="checkout-form"
                type="submit"
                disabled={isProcessing}
                className="w-full rounded-2xl bg-gradient-to-r from-[#8B00FF] via-[#4D00FF] to-[#0038ff] py-4 text-center text-sm font-bold text-white shadow-[0_8px_25px_-5px_rgba(77,0,255,0.5)] hover:shadow-[0_12px_30px_-5px_rgba(77,0,255,0.7)] hover:brightness-110 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed uppercase tracking-widest"
              >
                {isProcessing
                  ? "Processing..."
                  : grandTotal === 0
                  ? "Claim Free Pass"
                  : "PAY NOW"}
              </button>

              <p className="mt-5 text-center text-xs font-medium text-slate-500">
                Secure 256-bit SSL Payment.
              </p>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
