"use client";

import { useRouter } from "next/navigation";
import { useState, use, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "react-qr-code";
import { fetchEventById, createRazorpayOrder, verifyRazorpayPayment, registerForEvent } from "@/lib/api";

export default function CheckoutPage({ params }: { params: Promise<{ eventId: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const initialTierId = searchParams.get("tier");

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [selectedTierId, setSelectedTierId] = useState<string>("");
  const [ticketCount, setTicketCount] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>({});
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState("");

  const [attendeeName, setAttendeeName] = useState("");
  const [attendeeEmail, setAttendeeEmail] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  // â”€â”€ Load Razorpay only if not already injected by event detail page â”€â”€
  useEffect(() => {
    if (!document.querySelector('script[src*="razorpay"]')) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

    // Auth check
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("You must be logged in to buy tickets.");
      router.push(`/login?redirect=/checkout/${resolvedParams.eventId}`);
    }
  }, [resolvedParams.eventId]);

  useEffect(() => {
    const eventId = resolvedParams.eventId;

    // â”€â”€ Try localStorage cache first (populated by event detail page) â”€â”€
    try {
      const cached = sessionStorage.getItem(`event_${eventId}`);
      if (cached) {
        const data = JSON.parse(cached);
        setEvent(data);
        setSelectedTierId(initialTierId || data.ticketTiers?.[0]?.id || "");
        setLoading(false);
        // Still fetch in background to keep data fresh
        fetchEventById(eventId).then((fresh) => {
          if (fresh) {
            setEvent(fresh);
            sessionStorage.setItem(`event_${eventId}`, JSON.stringify(fresh));
          }
        }).catch(() => {});
        return;
      }
    } catch {}

    // â”€â”€ No cache â€” fetch from API â”€â”€
    fetchEventById(eventId).then((data) => {
      setEvent(data);
      if (data?.ticketTiers?.length > 0) {
        setSelectedTierId(initialTierId || data.ticketTiers[0].id);
        try { sessionStorage.setItem(`event_${eventId}`, JSON.stringify(data)); } catch {}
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
  const addonTotal = (event?.addOns || []).reduce((sum: number, a: any) => sum + (a.price * (selectedAddons[a.id] || 0)), 0);
  const baseTotal = selectedTier ? selectedTier.price * ticketCount : 0;
  const subtotal = baseTotal + addonTotal;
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
          qrToken: data.qrCodeToken,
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
      const order = await createRazorpayOrder(grandTotal, selectedTier.currency, event.id, selectedTier.id);
      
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
              qrToken: regData.qrCodeToken,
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

    } catch (error: any) {
      console.error(error);
      alert((error as any)?.response?.data?.message || "Failed to initiate checkout. Please try again.");
      setIsProcessing(false);
    }
  }

  if (confirmedBooking) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <div className="rounded-2xl border-2 border-emerald-600 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
            âœ“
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
                <p className="text-xs text-neutral-600 mt-1">ðŸ“ {confirmedBooking.venue}</p>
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
    <div className="min-h-screen flex flex-col lg:flex-row bg-white font-sans selection:bg-purple-200">
      
      {/* LEFT COLUMN: Event Details & Order Summary (Dark / Image Background) */}
      <div className="relative w-full lg:w-5/12 bg-slate-900 text-white flex flex-col justify-between overflow-hidden lg:h-screen lg:sticky lg:top-0 shadow-2xl z-10">
        {/* Background Image with Heavy Overlay */}
        {event.bannerUrl && (
          <div className="absolute inset-0 z-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover opacity-90 scale-105" />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/30 via-slate-900/50 to-slate-900/90 z-10"></div>
          </div>
        )}
        
        {/* Abstract shapes if no image */}
        {!event.bannerUrl && (
          <div className="absolute inset-0 z-0 bg-slate-900 overflow-hidden">
            <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40"></div>
          </div>
        )}

        <div className="relative z-20 px-8 py-12 lg:px-16 lg:py-16 flex-1 flex flex-col">
          <Link href={`/events/${event.slug}`} className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm font-medium mb-12">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            Back to Event
          </Link>

          <div>
            <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold uppercase tracking-widest text-white mb-4">
              Secure Checkout
            </span>
            <h1 className="text-3xl lg:text-5xl font-black tracking-tight text-white leading-tight mb-4 drop-shadow-md">
              {event.title}
            </h1>
            <p className="text-white/60 text-sm uppercase tracking-widest font-medium flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></svg>
              {event.isVirtual ? "Virtual Event" : event.venueName}
            </p>
          </div>

          <div className="mt-auto pt-16">
            <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>
              
              <h2 className="text-sm font-bold uppercase tracking-widest text-white/50 mb-6 relative z-10">Order Summary</h2>

              <div className="space-y-4 mb-6 relative z-10 border-b border-white/10 pb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg text-white">{selectedTier?.name}</p>
                    <p className="text-sm text-white/60 mt-1">Qty: {ticketCount}</p>
                  </div>
                  <p className="font-bold text-lg text-white">
                    {selectedTier?.price === 0 ? "Free" : `${selectedTier?.currency} ${baseTotal.toLocaleString()}`}
                  </p>
                </div>
                  {Object.entries(selectedAddons).map(([id, qty]) => {
                    if (!qty) return null;
                    const addon = event.addOns.find((a: any) => a.id === id);
                    if (!addon) return null;
                    return (
                      <div key={id} className="flex justify-between items-center mt-3 pt-3 border-t border-white/10">
                        <div>
                          <p className="font-medium text-white">{addon.name}</p>
                          <p className="text-sm text-white/60 mt-1">Qty: {qty}</p>
                        </div>
                        <p className="font-bold text-lg text-white">
                          {addon.currency} {(addon.price * (qty as number)).toLocaleString()}
                        </p>
                      </div>
                    );
                  })}

                
                {discountPercent > 0 && (
                  <div className="flex justify-between items-center text-sm font-bold text-emerald-400 bg-emerald-400/10 px-3 py-2 rounded-lg border border-emerald-400/20">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{selectedTier?.currency} {discountAmount.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="flex items-end justify-between relative z-10">
                <span className="text-sm font-bold uppercase tracking-widest text-white/50">Total Due</span>
                <span className="text-4xl font-black text-white tracking-tight">
                  {grandTotal === 0 ? "FREE" : `${selectedTier?.currency} ${grandTotal.toLocaleString()}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Form (Pristine White) */}
      <div className="w-full lg:w-7/12 bg-white px-6 py-12 lg:px-20 lg:py-20 flex flex-col justify-center relative">
        
        {/* Promo Code Floating Widget */}
        <div className="absolute top-8 right-6 lg:top-12 lg:right-12 z-20">
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200 shadow-sm transition-all focus-within:border-blue-300 focus-within:shadow-md focus-within:bg-white">
            <svg className="w-5 h-5 text-slate-400 ml-2" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>
            <input
              type="text"
              placeholder="Promo code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="w-32 bg-transparent text-sm font-bold uppercase tracking-wide text-slate-700 outline-none placeholder:text-slate-400 placeholder:font-medium placeholder:normal-case"
            />
            <button
              type="button"
              onClick={applyPromo}
              className="bg-slate-900 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors shadow-sm"
            >
              Apply
            </button>
          </div>
          {promoMessage && (
            <p className={`absolute top-full right-0 mt-2 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg whitespace-nowrap shadow-sm ${discountPercent > 0 ? "bg-emerald-100 text-emerald-700 border border-emerald-200" : "bg-rose-100 text-rose-700 border border-rose-200"}`}>
              {promoMessage}
            </p>
          )}
        </div>

        <div className="max-w-xl w-full mx-auto">
          
          {/* Section 1: Ticket Selection */}
          <div className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white text-sm font-bold shadow-md">1</span>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Select Pass</h2>
            </div>
            
            <div className="space-y-4">
              {event.ticketTiers?.map((tier: any) => {
                const isSelected = tier.id === selectedTierId;
                const soldOut = tier.quantitySold >= tier.quantityTotal;
                
                return (
                  <label
                    key={tier.id}
                    className={`relative flex cursor-pointer items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300 ${
                      soldOut 
                        ? "opacity-40 cursor-not-allowed border-slate-100 bg-slate-50"
                        : isSelected
                        ? "border-blue-600 bg-blue-50/50 shadow-[0_8px_30px_-12px_rgba(37,99,235,0.3)] ring-4 ring-blue-600/10"
                        : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all ${
                        isSelected ? "border-blue-600 bg-blue-600 scale-110" : "border-slate-300 bg-white"
                      }`}>
                        {isSelected && <div className="h-2 w-2 rounded-full bg-white shadow-sm" />}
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
                        <p className={`text-lg font-bold ${isSelected ? "text-slate-900" : "text-slate-700"}`}>{tier.name}</p>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5 uppercase tracking-wider">
                          {soldOut ? "Sold out" : `${tier.quantityTotal - tier.quantitySold} remaining`}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      {isSelected && !soldOut && (
                        <div className="flex items-center gap-3 bg-white rounded-xl shadow-sm border border-slate-200 p-1">
                          <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); setTicketCount(Math.max(1, ticketCount - 1)); }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" /></svg>
                          </button>
                          <span className="w-4 text-center font-bold text-slate-900">{ticketCount}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); setTicketCount(ticketCount + 1); }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                          </button>
                        </div>
                      )}
                      <span className={`text-xl font-black ${isSelected ? "text-blue-700" : "text-slate-900"} min-w-[80px] text-right`}>
                        {tier.price === 0 ? "FREE" : `${tier.currency} ${tier.price}`}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Section 2: Contact Info */}
          <div>
            <div className="flex items-center gap-4 mb-6">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white text-sm font-bold shadow-md">2</span>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Attendee Details</h2>
            </div>
            
            <form onSubmit={handleCompleteBooking} id="checkout-form" className="space-y-6">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                </div>
                <input
                  type="text"
                  required
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="block w-full rounded-2xl border-2 border-slate-200 bg-slate-50 pl-12 pr-4 py-4 text-slate-900 font-medium transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:outline-none placeholder:text-slate-400"
                  placeholder="Full Name"
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
                </div>
                <input
                  type="email"
                  required
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  className="block w-full rounded-2xl border-2 border-slate-200 bg-slate-50 pl-12 pr-4 py-4 text-slate-900 font-medium transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:outline-none placeholder:text-slate-400"
                  placeholder="Email Address"
                />
                <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-400 ml-4">
                  QR pass will be sent here
                </p>
              </div>

              <div className="pt-8">
                <button
                  form="checkout-form"
                  type="submit"
                  disabled={isProcessing}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#8B00FF] via-[#4D00FF] to-[#0038ff] py-5 text-center text-base font-black text-white shadow-[0_10px_30px_-10px_rgba(77,0,255,0.6)] hover:shadow-[0_20px_40px_-10px_rgba(77,0,255,0.8)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed uppercase tracking-widest"
                >
                  {isProcessing
                    ? (
                      <span className="flex items-center justify-center gap-3">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Processing...
                      </span>
                    )
                    : grandTotal === 0
                    ? "Complete Free Registration"
                    : `Pay ${selectedTier?.currency} ${grandTotal.toLocaleString()}`}
                </button>

                <p className="mt-6 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>
                  256-bit Secure Encryption
                </p>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}


