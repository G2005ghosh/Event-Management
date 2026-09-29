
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
