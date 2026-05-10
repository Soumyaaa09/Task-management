import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, isOverdue, isDueSoon, getStatusLabel, getPriorityLabel } from '../utils/helpers';
import { taskService } from '../services/taskService';
import toast from 'react-hot-toast';

const statusClass = { todo: 'badge-todo', 'in-progress': 'badge-progress', done: 'badge-done' };
const priorityClass = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high' };

const TaskCard = ({ task, onDelete, onUpdate }) => {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const overdue = isOverdue(task.dueDate, task.status);
  const dueSoon = isDueSoon(task.dueDate);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this task?')) return;
    setDeleting(true);
    const taskId = task.id || task._id;
    try {
      await taskService.delete(taskId);
      toast.success('Task deleted');
      onDelete?.(taskId);
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusToggle = async (e) => {
    e.stopPropagation();
    const next = task.status === 'done' ? 'todo' : task.status === 'todo' ? 'in-progress' : 'done';
    const taskId = task.id || task._id;
    try {
      const updated = await taskService.update(taskId, { status: next });
      onUpdate?.(updated);
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div
      onClick={() => {
        const taskId = task.id || task._id;
        navigate(`/tasks/${taskId}/edit`);
      }}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '16px 18px',
        cursor: 'pointer',
        transition: 'all var(--transition)',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Priority stripe */}
      <div style={{
        position: 'absolute', top: 0, left: 0, bottom: 0, width: 3,
        borderRadius: '12px 0 0 12px',
        background: task.priority === 'high' ? 'var(--danger)'
          : task.priority === 'medium' ? 'var(--warning)'
          : 'var(--success)',
      }} />

      <div style={{ paddingLeft: 10 }}>
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
          <h3 style={{
            fontSize: 15, fontWeight: 500,
            lineHeight: 1.4,
            color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            flex: 1,
          }}>{task.title}</h3>

          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              background: 'transparent', border: 'none',
              color: 'var(--text-muted)', cursor: 'pointer',
              fontSize: 16, padding: '2px 4px',
              borderRadius: 4, lineHeight: 1,
              transition: 'color var(--transition)',
              flexShrink: 0,
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--danger)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
            title="Delete task"
          >
            {deleting ? '…' : '×'}
          </button>
        </div>

        {/* Description */}
        {task.description && (
          <p style={{
            fontSize: 13, color: 'var(--text-secondary)',
            marginBottom: 12, lineHeight: 1.5,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>{task.description}</p>
        )}

        {/* Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14, alignItems: 'center' }}>
          <span className={`badge ${statusClass[task.status]}`}>{getStatusLabel(task.status)}</span>
          <span className={`badge ${priorityClass[task.priority]}`}>{getPriorityLabel(task.priority)}</span>
          {task.tags?.map(tag => (
            <span key={tag} style={{
              fontSize: 11, padding: '2px 8px',
              borderRadius: 999,
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              fontWeight: 500,
            }}>#{tag}</span>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {task.dueDate ? (
            <span style={{
              fontSize: 12,
              color: overdue ? 'var(--danger)' : dueSoon ? 'var(--warning)' : 'var(--text-muted)',
              fontWeight: overdue || dueSoon ? 500 : 400,
            }}>
              {overdue ? '⚠ Overdue · ' : dueSoon ? '⏰ Due soon · ' : '📅 '}
              {formatDate(task.dueDate)}
            </span>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No due date</span>
          )}

          <button
            onClick={handleStatusToggle}
            style={{
              fontSize: 11, padding: '4px 10px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'all var(--transition)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 500,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
          >
            {task.status === 'done' ? 'Reopen' : 'Advance →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
