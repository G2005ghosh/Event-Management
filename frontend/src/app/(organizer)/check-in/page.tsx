"use client";

import { useEffect, useState, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { api } from "@/lib/api";
import { QrCode, CheckCircle2, XCircle, Search, User } from "lucide-react";

export default function CheckInScannerPage() {
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState("");
  const [eventId, setEventId] = useState("");
  const [events, setEvents] = useState<any[]>([]);

  async function handleCheckIn(token: string) {
    try {
      setError(null);
      setScanResult(null);
      const { data } = await api.post("/organizer/check-in", { qrCodeToken: token, eventId });
      setScanResult(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid ticket or already checked in.");
    }
  };

  useEffect(() => {
    // Fetch active events for the organizer
    api.get("/organizer/events").then(({ data }) => {
      setEvents(data.events || []);
      if (data.events?.length > 0) {
        setEventId(data.events[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (!eventId) return;
    
    // Prevent double initialization in React Strict Mode
    const scannerId = "reader";
    const element = document.getElementById(scannerId);
    if (element && element.innerHTML !== "") return;

    // Initialize QR Scanner
    const scanner = new Html5QrcodeScanner(scannerId, { 
      qrbox: { width: 250, height: 250 }, 
      fps: 5 
    }, false);

    scanner.render(
      (decodedText) => {
        handleCheckIn(decodedText);
        scanner.pause(true);
        setTimeout(() => scanner.resume(), 3000);
      },
      (err) => { /* ignore */ }
    );

    return () => {
      scanner.clear().catch(e => console.error(e));
    };
  }, [eventId]);


  return (
    <div className="p-8 max-w-5xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">Check-in Scanner</h1>
        <p className="text-sm font-medium text-slate-500">Scan attendee QR tickets for rapid event entry.</p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row gap-6 items-center">
        <div className="w-full md:w-1/3">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select Active Event</label>
          <select 
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
          >
            {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </div>
        <div className="w-full md:w-2/3">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Manual Ticket ID Entry</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Enter Ticket ID / QR Token"
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20"
            />
            <button 
              onClick={() => handleCheckIn(manualToken)}
              className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md transition-colors flex items-center gap-2"
            >
              <Search size={18} />
              Verify
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scanner Box */}
        <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-xl border-4 border-slate-800">
          <div className="p-4 bg-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold">
              <QrCode size={20} className="text-blue-400" />
              Live Camera Feed
            </div>
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
          <style dangerouslySetInnerHTML={{__html: `
            #reader { background: white !important; padding: 20px; }
            #reader * { color: #0f172a !important; }
            #reader button { background: #4f46e5 !important; color: white !important; padding: 10px 20px; border-radius: 8px; font-weight: bold; margin: 10px 5px; border: none; cursor: pointer; }
            #reader a { color: #4f46e5 !important; text-decoration: underline; font-weight: bold; margin-top: 10px; display: inline-block; }
            #reader select { padding: 8px; border-radius: 6px; border: 1px solid #cbd5e1; margin-bottom: 10px; }
          `}} />
          <div id="reader" className="w-full bg-white min-h-[400px]"></div>
        </div>

        {/* Results Box */}
        <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200 flex flex-col justify-center">
          {scanResult ? (
            <div className="text-center animate-in zoom-in duration-300">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-2xl font-black text-emerald-600 mb-2">Access Granted!</h2>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100 text-left mt-6">
                <div className="flex items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                    <User size={24} />
                  </div>
                  <div>
                    <p className="font-black text-lg text-slate-900">{scanResult.user.name}</p>
                    <p className="text-sm font-medium text-slate-500">{scanResult.user.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ticket Type</p>
                    <p className="font-bold text-slate-900">{scanResult.ticketTier.name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Check-in Time</p>
                    <p className="font-bold text-slate-900">{new Date(scanResult.checkedInAt).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <a 
                    href={`/api/public/certificates/${scanResult.id}`}
                    target="_blank"
                    className="block w-full py-2.5 text-center bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-100 transition-colors"
                  >
                    Generate Certificate
                  </a>
                </div>
              </div>
            </div>
          ) : error ? (
            <div className="text-center animate-in zoom-in duration-300">
              <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <XCircle size={48} />
              </div>
              <h2 className="text-2xl font-black text-red-600 mb-2">Access Denied</h2>
              <p className="text-slate-600 font-medium bg-red-50 py-3 px-4 rounded-xl border border-red-100 mt-4">
                {error}
              </p>
            </div>
          ) : (
            <div className="text-center text-slate-400">
              <QrCode size={64} className="mx-auto mb-4 opacity-20" />
              <p className="font-medium">Waiting for ticket scan...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
