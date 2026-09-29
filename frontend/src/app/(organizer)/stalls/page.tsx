"use client";

import { useEffect, useState, useRef } from "react";
import { api } from "@/lib/api";
import { Plus, Search, Map, LayoutList, Loader2, CheckCircle2, Clock, AlertCircle, Store } from "lucide-react";

interface Stall {
  id: string;
  stallNumber: string;
  type: string;
  price: number;
  status: "AVAILABLE" | "RESERVED" | "BOOKED";
  vendorName?: string;
  category: string;
  x?: number;
  y?: number;
}

export default function StallsManagementPage() {
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStall, setEditingStall] = useState<Stall | null>(null);
  const [newStall, setNewStall] = useState<Partial<Stall>>({
    stallNumber: "",
    type: "STANDARD",
    price: 0,
    category: "Food",
  });


  async function fetchStalls() {
    try {
      setIsLoading(true);
      const response = await api.get("/organizer/stalls");
      setStalls(response.data.stalls);
    } catch (error) {
      console.error("Failed to fetch stalls", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchStalls();
  }, []);

  const handleUpdateStall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStall) return;
    try {
      const response = await api.patch(`/organizer/stalls/${editingStall.id}`, editingStall);
      setStalls(stalls.map(s => s.id === editingStall.id ? response.data : s));
      setIsEditModalOpen(false);
      alert("Stall updated successfully!");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }, message: string };
      console.error(error);
      alert("Failed to update stall: " + (error.response?.data?.message || error.message));
    }
  }

  useEffect(() => {
    fetchStalls();
  }, []);

  const handleCreateStall = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post("/organizer/stalls", newStall);
      setStalls([...stalls, response.data]);
      setIsModalOpen(false);
      setNewStall({ stallNumber: "", type: "STANDARD", price: 0, category: "Food" });
      alert("Stall created successfully!");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }, message: string };
      console.error(error);
      alert("Failed to create stall: " + (error.response?.data?.message || error.message));
    }
  }

  useEffect(() => {
    fetchStalls();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "RESERVED": return "bg-amber-50 text-amber-700 border-amber-200";
      case "BOOKED": return "bg-slate-100 text-slate-700 border-slate-200";
      default: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  }

  useEffect(() => {
    fetchStalls();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "AVAILABLE": return <CheckCircle2 size={14} className="text-emerald-500" />;
      case "RESERVED": return <Clock size={14} className="text-amber-500" />;
      case "BOOKED": return <AlertCircle size={14} className="text-slate-500" />;
      default: return null;
    }
  }

  useEffect(() => {
    fetchStalls();
  }, []);

  const filteredStalls = stalls.filter(stall => 
    stall.stallNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stall.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stall.vendorName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">Stall Management</h1>
          <p className="text-sm font-medium text-slate-500">Manage vendor spaces, floor plans, and bookings.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setViewMode("map")}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Map size={16} />
            Edit Floor Plan
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
          >
            <Plus size={18} />
            Add Stall
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Inventory", value: stalls.length || "0", color: "blue" },
          { label: "Available", value: stalls.filter(s => s.status === "AVAILABLE").length || "0", color: "emerald" },
          { label: "Reserved (Pending)", value: stalls.filter(s => s.status === "RESERVED").length || "0", color: "amber" },
          { label: "Revenue Potential", value: `Rs. ${stalls.reduce((sum, s) => sum + s.price, 0).toLocaleString("en-IN")}`, color: "indigo" },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-t-2xl border border-slate-200 border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search stalls, vendors, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex items-center bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
              viewMode === "list" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <LayoutList size={16} />
            List
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
              viewMode === "map" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Map size={16} />
            Map
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="bg-white border border-slate-200 rounded-b-2xl overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[400px] text-slate-400">
            <Loader2 className="animate-spin mb-4" size={32} />
            <p className="font-medium text-sm">Loading stall inventory...</p>
          </div>
        ) : viewMode === "map" ? (
          <InteractiveFloorPlan 
            stalls={stalls} 
            onSavePositions={async (positions) => {
              try {
                await api.post("/organizer/stalls/positions", { positions });
                alert("Floor plan saved successfully!");
                window.location.reload();
              } catch (e) {
                console.error(e);
                alert("Failed to save positions.");
              }
            }} 
          />
        ) : stalls.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[400px] text-slate-500">
            <Store size={48} className="text-slate-300 mb-4" />
            <p className="font-bold text-lg text-slate-900 mb-1">No Stalls Configured</p>
            <p className="text-sm mb-6 max-w-sm text-center">Start by adding your first stall or use the floor plan builder to set up your venue.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30"
            >
              Create First Stall
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Stall ID</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Vendor</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStalls.map((stall) => (
                  <tr key={stall.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-black text-slate-900">{stall.stallNumber}</p>
                      <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">{stall.type}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold">
                        {stall.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">Rs. {stall.price.toLocaleString("en-IN")}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(stall.status)}`}>
                        {getStatusIcon(stall.status)}
                        {stall.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {stall.vendorName ? (
                        <p className="font-bold text-slate-900">{stall.vendorName}</p>
                      ) : (
                        <span className="text-sm font-medium text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => { setEditingStall(stall); setIsEditModalOpen(true); }}
                        className="text-indigo-600 hover:text-indigo-900 text-sm font-bold hover:underline"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900">Add New Stall</h2>
              <p className="text-sm text-slate-500 mt-1">Configure inventory and pricing.</p>
            </div>
            <form onSubmit={handleCreateStall} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Stall Number</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" 
                  placeholder="e.g. A-101"
                  value={newStall.stallNumber}
                  onChange={e => setNewStall({...newStall, stallNumber: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Price ()</label>
                <input 
                  required
                  type="number" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" 
                  placeholder="Price"
                  value={newStall.price}
                  onChange={e => setNewStall({...newStall, price: Number(e.target.value)})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Type</label>
                  <select 
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    value={newStall.type}
                    onChange={e => setNewStall({...newStall, type: e.target.value})}
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="PREMIUM">Premium</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                  <select 
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    value={newStall.category}
                    onChange={e => setNewStall({...newStall, category: e.target.value})}
                  >
                    <option value="Food">Food</option>
                    <option value="Merchandise">Merchandise</option>
                    <option value="Tech">Tech</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 text-slate-600 bg-slate-100 font-bold rounded-xl hover:bg-slate-200 transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 text-white bg-indigo-600 font-bold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-500/20 transition">
                  Create Stall
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isEditModalOpen && editingStall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900">Manage Stall</h2>
              <p className="text-sm text-slate-500 mt-1">Update stall details and assignment.</p>
            </div>
            <form onSubmit={handleUpdateStall} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Stall Number</label>
                <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" value={editingStall.stallNumber} onChange={e => setEditingStall({...editingStall, stallNumber: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Status</label>
                  <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={editingStall.status} onChange={e => setEditingStall({...editingStall, status: e.target.value as "AVAILABLE" | "RESERVED" | "BOOKED"})}>
                    <option value="AVAILABLE">Available</option>
                    <option value="RESERVED">Reserved</option>
                    <option value="BOOKED">Booked</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Price</label>
                  <input required type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={editingStall.price} onChange={e => setEditingStall({...editingStall, price: Number(e.target.value)})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Vendor Name (Optional)</label>
                <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={editingStall.vendorName || ""} onChange={e => setEditingStall({...editingStall, vendorName: e.target.value})} placeholder="Assigned vendor" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 px-4 py-2.5 text-slate-600 bg-slate-100 font-bold rounded-xl hover:bg-slate-200 transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 text-white bg-indigo-600 font-bold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-500/20 transition">
                  Update Stall
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import Draggable from 'react-draggable';
import { Save } from 'lucide-react';

function InteractiveFloorPlan({ stalls, onSavePositions }: { stalls: Stall[], onSavePositions: (positions: { id: string, x: number, y: number }[]) => void }) {
  const [positions, setPositions] = useState<Record<string, { x: number, y: number }>>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const initial: Record<string, { x: number, y: number }> = {};
    stalls.forEach(s => {
      initial[s.id] = { x: s.x || 0, y: s.y || 0 };
    });
    setPositions(initial);
  }, [stalls]);

  const handleDrag = (id: string, e: unknown, data: { x: number, y: number }) => {
    setPositions(prev => ({ ...prev, [id]: { x: data.x, y: data.y } }));
    setHasChanges(true);
  };

  const save = () => {
    const formatted = Object.keys(positions).map(id => ({ id, x: positions[id].x, y: positions[id].y }));
    onSavePositions(formatted);
    setHasChanges(false);
  };

  const getStatusColor = (status: string) => {
    if (status === "AVAILABLE") return "bg-emerald-50 border-emerald-500 text-emerald-700";
    if (status === "RESERVED") return "bg-amber-50 border-amber-500 text-amber-700";
    return "bg-slate-100 border-slate-400 text-slate-700";
  };

  return (
    <div className="relative h-[600px] w-full bg-slate-50 overflow-auto border-t border-slate-200" style={{ backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 0)", backgroundSize: "20px 20px" }}>
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button 
          onClick={save}
          disabled={!hasChanges}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold shadow-md transition-all ${
            hasChanges ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-slate-400 cursor-not-allowed border border-slate-200'
          }`}
        >
          <Save size={16} /> Save Floor Plan
        </button>
      </div>

      <div className="w-[1200px] h-[800px] relative">
        {stalls.map(stall => (
          <DraggableStall
            key={stall.id}
            stall={stall}
            position={{ x: positions[stall.id]?.x || 0, y: positions[stall.id]?.y || 0 }}
            onDrag={(e: unknown, data: {x: number, y: number}) => handleDrag(stall.id, e, data)}
            getStatusColor={getStatusColor}
          />
        ))}
      </div>
    </div>
  );
}

function DraggableStall({ stall, position, onDrag, getStatusColor }: any) {
  const nodeRef = useRef(null);
  return (
    <Draggable
      nodeRef={nodeRef}
      position={position}
      onDrag={onDrag}
      bounds="parent"
      grid={[20, 20]} // Snap to grid
    >
      <div ref={nodeRef} className={`absolute cursor-move border-2 shadow-sm rounded-lg flex flex-col items-center justify-center p-2 select-none hover:shadow-lg transition-shadow ${getStatusColor(stall.status)}`}
           style={{ 
             width: stall.type === 'PREMIUM' ? 120 : stall.type === 'VIP' ? 160 : 80, 
             height: stall.type === 'PREMIUM' ? 120 : stall.type === 'VIP' ? 160 : 80 
           }}>
        <p className="font-black text-lg">{stall.stallNumber}</p>
        <p className="text-[9px] uppercase tracking-wider font-bold opacity-70 truncate text-center w-full">{stall.category}</p>
      </div>
    </Draggable>
  );
}

