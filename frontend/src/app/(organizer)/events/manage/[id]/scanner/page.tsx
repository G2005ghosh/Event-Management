"use client";

import { use, useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { scanTicket } from "@/lib/api";

export default function QRScannerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: eventId } = use(params);
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (!scanning) return;
    
    // Create scanner instance
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    async function onScanSuccess(decodedText: string) {
      // Pause scanning on successful read
      scanner.pause();
      setScanning(false);
      setError(null);
      setScanResult(null);

      // We expect the QR code to just contain the qrCodeToken
      // (from the checkout page, we currently generate a fake one "TKT-...", 
      // but in reality it's the qrCodeToken from the backend)
      // Let's assume decodedText is the raw qrCodeToken.
      
      // Since the checkout page currently hardcodes `qrToken: "TKT-" + data.id...`,
      // we need to extract the real ID if it's there, but actually we should just scan the raw token.
      
      try {
        const result = await scanTicket(decodedText, eventId);
        setScanResult(result);
      } catch (err: any) {
        setError(err.response?.data?.message || "Invalid ticket or server error");
      }
    }

    function onScanFailure(error: any) {
      // Ignore normal frame scan failures
    }

    scanner.render(onScanSuccess, onScanFailure);

    return () => {
      try {
        scanner.clear().catch(console.error);
      } catch(e) {}
    };
  }, [eventId, scanning]);

  return (
    <div className="p-8 max-w-2xl mx-auto min-h-screen">
      <h1 className="text-3xl font-black text-slate-900 mb-6">Scan Attendee Tickets</h1>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        {scanning ? (
          <div id="reader" className="w-full rounded-lg overflow-hidden border-2 border-dashed border-slate-300"></div>
        ) : (
          <div className="text-center py-10">
            {scanResult ? (
              <div className="space-y-4">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-emerald-700">Check-in Successful!</h2>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-left mx-auto max-w-sm">
                  <p className="text-sm text-slate-500 uppercase font-bold tracking-wider mb-1">Attendee</p>
                  <p className="text-lg font-semibold text-slate-900">{scanResult.user?.name || "Unknown"}</p>
                  <p className="text-sm text-slate-600">{scanResult.user?.email}</p>
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-wider mb-1">Ticket Type</p>
                    <p className="text-md font-bold text-slate-900">{scanResult.ticketTier?.name}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-red-700">Scan Failed</h2>
                <p className="text-slate-600">{error}</p>
              </div>
            )}
            
            <button 
              onClick={() => setScanning(true)}
              className="mt-8 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all"
            >
              Scan Next Ticket
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
