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
    <div className="min-h-screen bg-slate-50 selection:bg-blue-200">
      {/* Dynamic Header Background */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-br from-indigo-900 via-blue-900 to-cyan-800 z-0 overflow-hidden rounded-b-[3rem] shadow-lg">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        {/* Animated decorative orbs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500 rounded-full mix-blend-screen filter blur-[80px] opacity-40 animate-pulse"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500 rounded-full mix-blend-screen filter blur-[60px] opacity-30"></div>
      </div>

      <main className="relative z-10 mx-auto max-w-[1100px] px-6 py-12 pt-20">
        <div className="mb-6">
          <Link href={`/events/${event.slug}`} className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm font-medium backdrop-blur-sm bg-white/10 px-4 py-2 rounded-full border border-white/20">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            Back to Event Details
          </Link>
        </div>

        <div className="mb-10 text-white">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight drop-shadow-md">Secure Checkout</h1>
          <p className="mt-2 text-lg font-light text-blue-100 max-w-xl">
            Complete your registration for <span className="font-semibold text-white">{event.title}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          
          {/* Left Column - Form & Ticket Tier Selection */}
          <div className="space-y-8 lg:col-span-7">
            
            {/* Step 1: Select Ticket */}
            <section className="relative rounded-[2rem] bg-white p-8 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-slate-100 ring-1 ring-black/5">
              <div className="absolute -left-4 top-8 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-blue-500/30">
                1
              </div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight ml-2">Select Your Pass</h2>
              
              <div className="mt-6 space-y-4">
                {event.ticketTiers?.map((tier: any) => {
                  const isSelected = tier.id === selectedTierId;
                  const soldOut = tier.quantitySold >= tier.quantityTotal;
                  
                  return (
                    <label
                      key={tier.id}
                      className={`relative flex cursor-pointer items-center justify-between rounded-2xl border-2 p-5 transition-all duration-300 ${
                        soldOut 
                          ? "opacity-50 cursor-not-allowed border-slate-100 bg-slate-50"
                          : isSelected
                          ? "border-blue-500 bg-blue-50/30 shadow-[0_8px_20px_-6px_rgba(59,130,246,0.2)] scale-[1.02] z-10"
                          : "border-slate-100 bg-white hover:border-blue-200 hover:shadow-md"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                          isSelected ? "border-blue-500 bg-blue-500" : "border-slate-300 bg-white"
                        }`}>
                          {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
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
                          <p className={`font-bold text-lg ${isSelected ? "text-blue-900" : "text-slate-800"}`}>{tier.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {soldOut ? "Sold out" : `${tier.quantityTotal - tier.quantitySold} spots left`}
                          </p>
                        </div>
                      </div>
                      <span className={`text-xl font-black ${isSelected ? "text-blue-700" : "text-slate-700"}`}>
                        {tier.price === 0 ? "FREE" : `${tier.currency} ${tier.price}`}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between rounded-2xl bg-slate-50 p-5 border border-slate-100">
                <span className="text-sm font-bold uppercase tracking-widest text-slate-500">Quantity</span>
                <div className="flex items-center gap-4 bg-white rounded-xl shadow-sm border border-slate-200 p-1">
                  <button
                    type="button"
                    onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" /></svg>
                  </button>
                  <span className="w-6 text-center font-bold text-slate-900">{ticketCount}</span>
                  <button
                    type="button"
                    onClick={() => setTicketCount(ticketCount + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                  </button>
                </div>
              </div>
            </section>

            {/* Step 2: Attendee Details */}
            <section className="relative rounded-[2rem] bg-white p-8 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-slate-100 ring-1 ring-black/5">
              <div className="absolute -left-4 top-8 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-blue-500/30">
                2
              </div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight ml-2 mb-6">Attendee Details</h2>
              
              <form onSubmit={handleCompleteBooking} id="checkout-form" className="space-y-5">
                <div className="relative">
                  <label className="absolute -top-2.5 left-4 inline-block bg-white px-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    className="block w-full rounded-xl border-2 border-slate-200 bg-transparent px-4 py-3.5 text-slate-900 transition-all focus:border-blue-500 focus:ring-0 focus:outline-none placeholder:text-slate-400"
                    placeholder="John Doe"
                  />
                </div>

                <div className="relative">
                  <label className="absolute -top-2.5 left-4 inline-block bg-white px-2 text-xs font-bold uppercase tracking-widest text-slate-500">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    className="block w-full rounded-xl border-2 border-slate-200 bg-transparent px-4 py-3.5 text-slate-900 transition-all focus:border-blue-500 focus:ring-0 focus:outline-none placeholder:text-slate-400"
                    placeholder="john@example.com"
                  />
                  <p className="mt-2 ml-2 text-[11px] text-slate-500">Your digital QR pass will be sent here.</p>
                </div>
              </form>
            </section>
          </div>

          {/* Right Column - Order Summary */}
          <div className="space-y-6 lg:col-span-5 sticky top-8">
            <section className="rounded-[2rem] bg-white p-8 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] border border-slate-100 ring-1 ring-black/5 relative overflow-hidden">
              {/* Decorative background for summary */}
              <div className="absolute top-0 left-0 right-0 h-32 bg-slate-50 border-b border-slate-100"></div>
              
              <div className="relative z-10">
                <h2 className="text-xl font-bold text-slate-800 tracking-tight text-center mb-8">Order Summary</h2>

                <div className="space-y-4 pb-6 border-b border-dashed border-slate-300">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-900">{selectedTier?.name}</p>
                      <p className="text-xs text-slate-500 mt-1">Quantity: {ticketCount}</p>
                    </div>
                    <p className="font-bold text-slate-900">
                      {selectedTier?.price === 0 ? "Free" : `${selectedTier?.currency} ${subtotal.toLocaleString()}`}
                    </p>
                  </div>
                  
                  {discountPercent > 0 && (
                    <div className="flex justify-between items-center text-emerald-600 bg-emerald-50 p-2 rounded-lg text-sm font-semibold">
                      <span>Discount ({discountPercent}%)</span>
                      <span>-{selectedTier?.currency} {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                {/* Promo Code Input */}
                <div className="py-6 border-b border-dashed border-slate-300">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Have a promo code?</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. GATHER20"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-2.5 text-sm uppercase transition-all focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyPromo}
                      className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-900 transition-colors shadow-md"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMessage && (
                    <p className={`mt-2 text-xs font-bold flex items-center gap-1.5 ${discountPercent > 0 ? "text-emerald-600" : "text-rose-500"}`}>
                      {discountPercent > 0 ? (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      )}
                      {promoMessage}
                    </p>
                  )}
                </div>

                <div className="pt-6 flex items-end justify-between mb-8">
                  <span className="text-sm font-bold uppercase tracking-widest text-slate-500">Total Due</span>
                  <span className="text-4xl font-black text-slate-900 tracking-tight">
                    {grandTotal === 0 ? "FREE" : `${selectedTier?.currency} ${grandTotal.toLocaleString()}`}
                  </span>
                </div>

                <button
                  form="checkout-form"
                  type="submit"
                  disabled={isProcessing}
                  className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-4 text-center text-base font-bold text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.6)] hover:shadow-[0_15px_40px_-10px_rgba(59,130,246,0.8)] hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed uppercase tracking-wide"
                >
                  {isProcessing
                    ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Processing...
                      </span>
                    )
                    : grandTotal === 0
                    ? "Claim Free Ticket"
                    : `Pay ${selectedTier?.currency} ${grandTotal}`}
                </button>

                <p className="mt-5 flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
                  Encrypted & Secure Checkout
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
