"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useParams } from "next/navigation";
import { Plus, Clock, MapPin, User as UserIcon } from "lucide-react";

export default function AgendaPage() {
  const { id: eventId } = useParams();
  const [sessions, setSessions] = useState<any[]>([]);
  const [speakers, setSpeakers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock fetch since backend routes aren't built yet
    // Replace with real API calls later:
    // api.get(`/events/${eventId}/agenda`)
    setTimeout(() => {
      setSessions([
        { id: '1', title: 'Opening Keynote', startTime: new Date().toISOString(), endTime: new Date(Date.now() + 3600000).toISOString(), location: 'Main Hall' }
      ]);
      setSpeakers([
        { id: '1', name: 'John Doe', role: 'CEO', company: 'Gatherly' }
      ]);
      setLoading(false);
    }, 500);
  }, [eventId]);

  if (loading) return <div className="p-10 text-center">Loading agenda...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Agenda & Speakers</h1>
          <p className="text-slate-500 mt-2">Manage your event's schedule, sessions, and guest speakers.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white border border-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl hover:bg-slate-50 flex items-center gap-2">
            <Plus size={18} /> Add Speaker
          </button>
          <button className="bg-indigo-600 text-white font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 flex items-center gap-2">
            <Plus size={18} /> Add Session
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Schedule</h2>
          {sessions.map(s => (
            <div key={s.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900">{s.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1"><Clock size={14} /> {new Date(s.startTime).toLocaleTimeString()} - {new Date(s.endTime).toLocaleTimeString()}</span>
                  <span className="flex items-center gap-1"><MapPin size={14} /> {s.location || 'TBA'}</span>
                </div>
              </div>
              <button className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100">Edit</button>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="text-center p-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500">
              No sessions added yet.
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Speakers</h2>
          <div className="space-y-4">
            {speakers.map(sp => (
              <div key={sp.id} className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 shrink-0">
                  <UserIcon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">{sp.name}</p>
                  <p className="text-sm text-slate-500 truncate">{sp.role} {sp.company ? `at ${sp.company}` : ''}</p>
                </div>
              </div>
            ))}
            {speakers.length === 0 && (
              <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500 text-sm">
                No speakers added yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
