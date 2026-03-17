'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Task = {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'pending' | 'in-progress' | 'completed'>('pending');
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadTasks = async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: '8' });
    if (filter) params.set('status', filter);
    if (search) params.set('search', search);

    const res = await fetch(`/api/tasks?${params.toString()}`);
    if (res.status === 401) {
      router.push('/');
      return;
    }
    const body = await res.json();
    setTasks(body.data || []);
    setTotal(body.total || 0);
    setLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, [page, filter, search]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, status }),
    });

    if (res.ok) {
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPage(1);
      await loadTasks();
      return;
    }

    const body = await res.json();
    alert(body.error || 'Unable to add task');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;

    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadTasks();
    } else {
      const body = await res.json();
      alert(body.error || 'Delete failed');
    }
  };

  const changeStatus = async (id: string, nextStatus: Task['status']) => {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadTasks();
    } else {
      const body = await res.json();
      alert(body.error || 'Status update failed');
    }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const maxPage = Math.ceil(total / 8) || 1;

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mb-4 flex justify-between items-center">
        <h1 className="text-3xl font-bold">Task Manager Dashboard</h1>
        <button onClick={logout} className="px-3 py-2 rounded bg-red-500 text-white hover:bg-red-600">Logout</button>
      </div>

      <section className="grid gap-4 md:grid-cols-2 mb-6">
        <form onSubmit={handleAddTask} className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold mb-2">Add Task</h2>
          <div className="space-y-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full border p-2 rounded"
              required
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="w-full border p-2 rounded"
              required
            />
            <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-full border p-2 rounded">
              <option value="pending">pending</option>
              <option value="in-progress">in-progress</option>
              <option value="completed">completed</option>
            </select>
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Create Task</button>
          </div>
        </form>

        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold mb-2">Search & Filter</h2>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title"
            className="w-full border p-2 rounded mb-2"
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full border p-2 rounded">
            <option value="">All statuses</option>
            <option value="pending">pending</option>
            <option value="in-progress">in-progress</option>
            <option value="completed">completed</option>
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          tasks.map((task) => (
            <article key={task.id} className="rounded-lg border bg-white p-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">{task.title}</h3>
                <button onClick={() => handleDelete(task.id)} className="text-sm text-red-600 hover:text-red-800">
                  Delete
                </button>
              </div>
              <p className="text-sm text-slate-600 mt-1">{task.description}</p>
              <p className="text-xs text-slate-500 mt-1">Created at: {new Date(task.createdAt).toLocaleString()}</p>
              <div className="mt-2 space-x-2">
                <span className="inline-flex items-center rounded bg-slate-100 px-2 py-1 text-xs">{task.status}</span>
                {task.status !== 'completed' && (
                  <button onClick={() => changeStatus(task.id, task.status === 'pending' ? 'in-progress' : 'completed')} className="text-xs text-blue-600 hover:underline">
                    Mark {task.status === 'pending' ? 'in-progress' : 'completed'}
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      <footer className="mt-6 flex items-center justify-center gap-2">
        <button onClick={() => setPage((v) => Math.max(v - 1, 1))} disabled={page <= 1} className="px-3 py-1 rounded border" >Previous</button>
        <span>Page {page} of {maxPage}</span>
        <button onClick={() => setPage((v) => Math.min(v + 1, maxPage))} disabled={page >= maxPage} className="px-3 py-1 rounded border" >Next</button>
      </footer>
    </main>
  );
}
