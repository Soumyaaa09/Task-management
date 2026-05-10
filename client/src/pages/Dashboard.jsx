import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskService } from '../services/taskService';
import { getErrorMessage } from '../utils/helpers';
import TaskCard from '../components/TaskCard';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

const STATUSES = ['all', 'todo', 'in-progress', 'done'];
const PRIORITIES = ['all', 'high', 'medium', 'low'];

const statLabels = { all: 'All', todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };
const priLabels  = { all: 'All', high: 'High', medium: 'Medium', low: 'Low' };

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const fetchTasks = useCallback(async () => {
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;
      if (search) params.search = search;
      const data = await taskService.getAll(params);
      setTasks(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, search]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(fetchTasks, search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [fetchTasks, search]);

  // Real-time socket updates
  useEffect(() => {
    if (!user?.token) return;
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token: user.token },
    });

    socket.on('task:created', (task) => setTasks((prev) => [task, ...prev]));
    socket.on('task:updated', (updated) => setTasks((prev) => prev.map((t) => (t.id || t._id) === (updated.id || updated._id) ? updated : t)));
    socket.on('task:deleted', ({ id, _id }) => setTasks((prev) => prev.filter((t) => (t.id || t._id) !== (id || _id))));

    return () => socket.disconnect();
  }, [user?.token]);

  const handleDelete = (id) => setTasks((prev) => prev.filter((t) => (t.id || t._id) !== id));
  const handleUpdate = (updated) => setTasks((prev) => prev.map((t) => ((t.id || t._id) === (updated.id || updated._id) ? updated : t)));


  // Stats
  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    progress: tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  const filterBtnStyle = (active) => ({
    padding: '6px 14px',
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 500,
    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
    background: active ? 'var(--accent-soft)' : 'transparent',
    color: active ? 'var(--accent)' : 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'all 150ms ease',
    fontFamily: 'var(--font-sans)',
  });

  return (
    <div>
      <Navbar title="Dashboard" />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Total', value: stats.total, color: 'var(--text-secondary)' },
          { label: 'To Do', value: stats.todo, color: '#94a3b8' },
          { label: 'In Progress', value: stats.progress, color: 'var(--info)' },
          { label: 'Done', value: stats.done, color: 'var(--success)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 20px',
          }}>
            <div style={{ fontSize: 28, fontWeight: 700, color, letterSpacing: '-0.04em', lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search tasks…"
          style={{
            flex: '1 1 200px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '9px 14px',
            fontSize: 14,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            outline: 'none',
            transition: 'border-color 150ms',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />

        <Link to="/tasks/create" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '9px 18px',
          background: 'var(--accent)',
          color: '#fff',
          borderRadius: 'var(--radius-md)',
          fontSize: 14, fontWeight: 600,
          transition: 'background 150ms',
          whiteSpace: 'nowrap',
        }}>
          + New Task
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 2 }}>Status:</span>
          {STATUSES.map(s => (
            <button key={s} style={filterBtnStyle(statusFilter === s)} onClick={() => setStatusFilter(s)}>
              {statLabels[s]}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 2 }}>Priority:</span>
          {PRIORITIES.map(p => (
            <button key={p} style={filterBtnStyle(priorityFilter === p)} onClick={() => setPriorityFilter(p)}>
              {priLabels[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Task grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><Loader size={32} /></div>
      ) : tasks.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 20px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
        }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>📋</div>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No tasks yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
            {search || statusFilter !== 'all' || priorityFilter !== 'all'
              ? 'No tasks match your filters.'
              : 'Create your first task to get started.'}
          </p>
          <Link to="/tasks/create" style={{
            display: 'inline-flex', padding: '10px 20px',
            background: 'var(--accent)', color: '#fff',
            borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 600,
          }}>+ Create Task</Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 16,
        }}>
          {tasks.map(task => (
            <TaskCard key={task.id || task._id} task={task} onDelete={handleDelete} onUpdate={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
