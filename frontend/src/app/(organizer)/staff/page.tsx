"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Plus, Loader2, UserCircle, Phone, Mail, ShieldAlert, CheckCircle2, MoreVertical } from "lucide-react";

export default function StaffPage() {
  const [staffList, setStaffList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newStaff, setNewStaff] = useState({
    name: "",
    role: "VOLUNTEER",
    email: "",
    phone: "",
    permissions: [] as string[],
  });


  async function fetchStaff() {
    try {
      setIsLoading(true);
      const { data } = await api.get("/organizer/staff");
      setStaffList(data.staff);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff || !newTaskTitle) return;
    try {
      await api.post(`/organizer/staff/${selectedStaff.id}/tasks`, { title: newTaskTitle });
      alert("Task assigned successfully!");
      setTaskModalOpen(false);
      setNewTaskTitle("");
    } catch (error: any) {
      alert("Failed to assign task: " + (error.response?.data?.message || error.message));
    }
  }

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleUpdatePermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff) return;
    try {
      await api.post(`/organizer/staff/${selectedStaff.id}/permissions`, { permissions: selectedStaff.permissions });
      alert("Permissions updated successfully!");
      setPermModalOpen(false);
      fetchStaff();
    } catch (error: any) {
      alert("Failed to update permissions: " + (error.response?.data?.message || error.message));
    }
  }

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/organizer/staff", newStaff);
      setStaffList([...staffList, data]);
      setIsModalOpen(false);
      setNewStaff({ name: "", role: "VOLUNTEER", email: "", phone: "", permissions: [] });
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    fetchStaff();
  }, []);

  const getRoleBadge = (role: string) => {
    switch(role) {
      case "MANAGER": return <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-[10px] font-black uppercase tracking-wider">Manager</span>;
      case "COORDINATOR": return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-[10px] font-black uppercase tracking-wider">Coordinator</span>;
      case "SECURITY": return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md text-[10px] font-black uppercase tracking-wider">Security</span>;
      default: return <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-[10px] font-black uppercase tracking-wider">Volunteer</span>;
    }
  }

  useEffect(() => {
    fetchStaff();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">Team & Staff</h1>
          <p className="text-sm font-medium text-slate-500">Manage event staff, volunteers, roles, and task assignments.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
        >
          <Plus size={18} />
          Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Team Size", value: staffList.length },
          { label: "Managers", value: staffList.filter(s => s.role === "MANAGER").length },
          { label: "Volunteers", value: staffList.filter(s => s.role === "VOLUNTEER").length },
          { label: "Security", value: staffList.filter(s => s.role === "SECURITY").length },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-slate-200">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="font-medium text-sm">Loading team roster...</p>
        </div>
      ) : staffList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <UserCircle size={48} className="text-slate-300 mb-4" />
          <p className="font-bold text-lg text-slate-900 mb-1">No Staff Added</p>
          <p className="text-sm mb-6 max-w-sm text-center">Add your team members and volunteers to start assigning them roles and tasks.</p>
          <button onClick={() => setIsModalOpen(true)} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30">
            Add First Member
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {staffList.map((member) => (
            <div key={member.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:border-indigo-300 transition-colors flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-black text-xl">
                  {member.name.charAt(0)}
                </div>
                {getRoleBadge(member.role)}
              </div>
              <h3 className="font-black text-lg text-slate-900 mb-3">{member.name}</h3>
              <div className="flex flex-wrap gap-1 mb-4">
                {member.permissions && member.permissions.map((p: string) => (
                  <span key={p} className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold rounded-md uppercase tracking-wider">
                    {p}
                  </span>
                ))}
              </div>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Phone size={14} className="text-slate-400" /> {member.phone || "No phone"}
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 truncate">
                  <Mail size={14} className="text-slate-400" /> {member.email || "No email"}
                </div>
              </div>
              <div className="mt-auto pt-4 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => { setSelectedStaff(member); setTaskModalOpen(true); }}
                  className="flex-1 py-1.5 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  Assign Task
                </button>
                <button 
                  onClick={() => { setSelectedStaff(member); setPermModalOpen(true); }}
                  className="flex-1 py-1.5 text-xs font-bold bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Permissions
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900">Add Staff Member</h2>
              <p className="text-sm text-slate-500 mt-1">Add a new person to your event team.</p>
            </div>
            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Role / Position</label>
                  <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
                    <option value="MANAGER">Event Manager</option>
                    <option value="COORDINATOR">Coordinator</option>
                    <option value="SECURITY">Security / Check-in</option>
                    <option value="VOLUNTEER">Volunteer</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Phone</label>
                  <input type="tel" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email</label>
                  <input type="email" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Granular Permissions</label>
                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  {[
                    { id: "CHECKIN", label: "QR Check-in" },
                    { id: "SPONSORS", label: "Sponsor CRM" },
                    { id: "VENDORS", label: "Vendors & Logistics" },
                    { id: "STALLS", label: "Floor Plan Builder" },
                    { id: "SETTINGS", label: "Organizer Settings" },
                  ].map(perm => (
                    <label key={perm.id} className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                        checked={newStaff.permissions.includes(perm.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewStaff({...newStaff, permissions: [...newStaff.permissions, perm.id]});
                          } else {
                            setNewStaff({...newStaff, permissions: newStaff.permissions.filter(p => p !== perm.id)});
                          }
                        }}
                      />
                      {perm.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2.5 text-slate-600 bg-slate-100 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 text-white bg-indigo-600 font-bold rounded-xl hover:bg-indigo-700">Add to Team</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {taskModalOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900">Assign Task</h2>
              <p className="text-sm text-slate-500 mt-1">Assign a duty to {selectedStaff.name}.</p>
            </div>
            <form onSubmit={handleAssignTask} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Task Title</label>
                <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} placeholder="e.g. Guard front gate" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setTaskModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {permModalOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-black text-slate-900">Edit Permissions</h2>
              <p className="text-sm text-slate-500 mt-1">Manage RBAC for {selectedStaff.name}.</p>
            </div>
            <form onSubmit={handleUpdatePermissions} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                {[
                  { id: "CHECKIN", label: "QR Check-in" },
                  { id: "SPONSORS", label: "Sponsor CRM" },
                  { id: "VENDORS", label: "Vendors & Logistics" },
                  { id: "STALLS", label: "Floor Plan Builder" },
                  { id: "SETTINGS", label: "Organizer Settings" },
                ].map(perm => (
                  <label key={perm.id} className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                      checked={selectedStaff.permissions?.includes(perm.id) || false}
                      onChange={(e) => {
                        let newPerms = selectedStaff.permissions || [];
                        if (e.target.checked) newPerms = [...newPerms, perm.id];
                        else newPerms = newPerms.filter((p: string) => p !== perm.id);
                        setSelectedStaff({...selectedStaff, permissions: newPerms});
                      }}
                    />
                    {perm.label}
                  </label>
                ))}
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setPermModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

