import os

os.makedirs("frontend/src/app/(organizer)/events/manage/[id]/sponsors/crm", exist_ok=True)
os.makedirs("frontend/src/app/(organizer)/events/manage/[id]/sponsors/deliverables", exist_ok=True)
os.makedirs("frontend/src/app/(organizer)/events/manage/[id]/staff", exist_ok=True)
os.makedirs("frontend/src/app/(organizer)/events/manage/[id]/tasks", exist_ok=True)

# 1. Staff Page
staff_page = """
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function StaffPage({ params }: { params: { id: string } }) {
  const [staff, setStaff] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', email: '', phone: '', role: 'VOLUNTEER', departmentId: '' });

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    try {
      const [sRes, dRes] = await Promise.all([
        api.get(`/events/${params.id}/staff`),
        api.get(`/events/${params.id}/staff/departments`)
      ]);
      setStaff(sRes.data);
      setDepartments(dRes.data);
    } catch (error) {
      toast.error("Failed to load staff data");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/events/${params.id}/staff`, newStaff);
      toast.success("Staff added");
      setShowAdd(false);
      loadData();
    } catch (error) {
      toast.error("Failed to add staff");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this staff member?")) return;
    try {
      await api.delete(`/events/${params.id}/staff/${id}`);
      toast.success("Removed");
      loadData();
    } catch (error) {
      toast.error("Failed to remove");
    }
  };

  if (loading) return <div className="p-8 text-slate-500">Loading Staff & Volunteers...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Workforce Management</h1>
        <button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition">
          + Add Staff
        </button>
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-xl shadow border border-slate-200 mb-6">
          <h2 className="font-bold text-lg mb-4">Add New Staff / Volunteer</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Name" className="border p-2 rounded" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
            <input type="email" placeholder="Email" className="border p-2 rounded" value={newStaff.email} onChange={e => setNewStaff({...newStaff, email: e.target.value})} />
            <input placeholder="Phone" className="border p-2 rounded" value={newStaff.phone} onChange={e => setNewStaff({...newStaff, phone: e.target.value})} />
            <select className="border p-2 rounded" value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
              <option value="VOLUNTEER">Volunteer</option>
              <option value="COORDINATOR">Coordinator</option>
              <option value="MANAGER">Manager</option>
              <option value="SECURITY">Security</option>
            </select>
            <div className="md:col-span-2">
              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg mr-2 hover:bg-green-700">Save</button>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-500">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-semibold text-slate-700">Name</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Role</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Contact</th>
              <th className="px-6 py-3 font-semibold text-slate-700 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff.map(s => (
              <tr key={s.id}>
                <td className="px-6 py-4 font-medium">{s.name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${s.role === 'MANAGER' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'}`}>{s.role}</span>
                </td>
                <td className="px-6 py-4 text-slate-500 text-sm">
                  {s.email}<br/>{s.phone}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleDelete(s.id)} className="text-red-500 hover:text-red-700 text-sm font-bold">Remove</button>
                </td>
              </tr>
            ))}
            {staff.length === 0 && (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">No staff added yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
"""
with open("frontend/src/app/(organizer)/events/manage/[id]/staff/page.tsx", "w", encoding='utf-8') as f: f.write(staff_page)

# 2. Tasks Page
tasks_page = """
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function TasksPage({ params }: { params: { id: string } }) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'TODO', priority: 'MEDIUM' });

  useEffect(() => {
    loadTasks();
  }, [params.id]);

  const loadTasks = async () => {
    try {
      const res = await api.get(`/events/${params.id}/tasks`);
      setTasks(res.data);
    } catch (e) {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/events/${params.id}/tasks`, newTask);
      toast.success("Task created");
      setShowAdd(false);
      setNewTask({ title: '', description: '', status: 'TODO', priority: 'MEDIUM' });
      loadTasks();
    } catch (e) {
      toast.error("Failed to create task");
    }
  };

  const moveTask = async (taskId: string, newStatus: string) => {
    try {
      await api.put(`/events/${params.id}/tasks/${taskId}`, { status: newStatus });
      loadTasks();
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  const columns = ['TODO', 'IN_PROGRESS', 'DONE'];

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-6 h-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Operations & Tasks</h1>
        <button onClick={() => setShowAdd(true)} className="bg-sky-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-sky-700">+ New Task</button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-4 rounded-xl border mb-6 shadow-sm flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-slate-500 mb-1">Title</label>
            <input required className="w-full border p-2 rounded" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Priority</label>
            <select className="border p-2 rounded" value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold">Save</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(status => (
          <div key={status} className="bg-slate-100 rounded-xl p-4 min-h-[500px]">
            <h2 className="font-bold text-slate-700 mb-4 flex justify-between">
              {status.replace('_', ' ')}
              <span className="bg-slate-200 px-2 rounded-full text-xs">{tasks.filter(t => t.status === status).length}</span>
            </h2>
            <div className="space-y-3">
              {tasks.filter(t => t.status === status).map(t => (
                <div key={t.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 group">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-800">{t.title}</h3>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded ${t.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{t.priority}</span>
                  </div>
                  {t.description && <p className="text-xs text-slate-500 mb-3">{t.description}</p>}
                  <div className="flex gap-2">
                    {status !== 'TODO' && <button onClick={() => moveTask(t.id, columns[columns.indexOf(status)-1])} className="text-xs text-blue-600 hover:underline">← Move Back</button>}
                    {status !== 'DONE' && <button onClick={() => moveTask(t.id, columns[columns.indexOf(status)+1])} className="text-xs text-blue-600 hover:underline ml-auto">Move Next →</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
"""
with open("frontend/src/app/(organizer)/events/manage/[id]/tasks/page.tsx", "w", encoding='utf-8') as f: f.write(tasks_page)

# 3. Sponsor CRM Leads Page
crm_page = """
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function CrmLeadsPage({ params }: { params: { id: string } }) {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeads();
  }, [params.id]);

  const loadLeads = async () => {
    try {
      const res = await api.get(`/events/${params.id}/crm/leads`);
      setLeads(res.data);
    } finally { setLoading(false); }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      await api.put(`/events/${params.id}/crm/leads/${id}`, { status });
      loadLeads();
    } catch(e) { toast.error("Failed to update status"); }
  };

  if (loading) return <div className="p-8">Loading CRM...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Sponsorship CRM Pipeline</h1>
      
      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-6 py-3 font-semibold text-slate-700">Company</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Contact</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Status</th>
              <th className="px-6 py-3 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map(l => (
              <tr key={l.id}>
                <td className="px-6 py-4 font-bold text-slate-800">{l.companyName}</td>
                <td className="px-6 py-4 text-sm text-slate-600">{l.contactName}<br/>{l.email}</td>
                <td className="px-6 py-4">
                  <select 
                    value={l.status} 
                    onChange={(e) => handleStatus(l.id, e.target.value)}
                    className="bg-slate-50 border p-1 rounded text-sm font-bold"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="PROPOSAL_SENT">Proposal Sent</option>
                    <option value="NEGOTIATING">Negotiating</option>
                    <option value="WON">Won (Converted)</option>
                    <option value="LOST">Lost</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  {l.status === 'WON' && <span className="text-xs font-bold text-emerald-600">Converted ✓</span>}
                </td>
              </tr>
            ))}
            {leads.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-500">No leads yet. Set up a form to collect them!</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
"""
with open("frontend/src/app/(organizer)/events/manage/[id]/sponsors/crm/page.tsx", "w", encoding='utf-8') as f: f.write(crm_page)

# 4. Sponsor Deliverables Page
deliverables_page = """
"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function DeliverablesPage({ params }: { params: { id: string } }) {
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    try {
      const res = await api.get(`/events/${params.id}/crm/deliverables`);
      setDeliverables(res.data);
    } finally { setLoading(false); }
  };

  const handleCheck = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
      await api.put(`/events/${params.id}/crm/deliverables/${id}`, { status: newStatus });
      loadData();
    } catch(e) { toast.error("Error updating"); }
  }

  if (loading) return <div className="p-8">Loading Deliverables...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Sponsor Fulfillment Checklist</h1>
      
      <div className="grid grid-cols-1 gap-4">
        {deliverables.map(d => (
          <div key={d.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <input 
                type="checkbox" 
                checked={d.status === 'COMPLETED'}
                onChange={() => handleCheck(d.id, d.status)}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
              <div>
                <h3 className={`font-bold ${d.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{d.title}</h3>
                <p className="text-xs text-slate-500">Sponsor: {d.sponsor?.name}</p>
              </div>
            </div>
            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${d.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {d.status}
            </span>
          </div>
        ))}
        {deliverables.length === 0 && <p className="text-slate-500">No deliverables generated yet. Add sponsors to see checklists.</p>}
      </div>
    </div>
  );
}
"""
with open("frontend/src/app/(organizer)/events/manage/[id]/sponsors/deliverables/page.tsx", "w", encoding='utf-8') as f: f.write(deliverables_page)
print("Frontend pages created.")
