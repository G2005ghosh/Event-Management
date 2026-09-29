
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
