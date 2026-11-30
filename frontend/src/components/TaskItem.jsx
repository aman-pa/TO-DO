import { useState } from 'react';
import { Check, Trash2, Edit2, X, Save, Calendar, Tag, Clock } from 'lucide-react';

const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

const formatDisplayDate = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isOverdue = (dueDate, completed) => {
  if (!dueDate || completed) return false;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return dueDay < today;
};

const TaskItem = ({ task, toggleComplete, deleteTask, editTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [editPriority, setEditPriority] = useState(task.priority || 'medium');
  const [editCategory, setEditCategory] = useState(task.category || 'General');
  const [editDueDate, setEditDueDate] = useState(toDateInputValue(task.dueDate));
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditPriority(task.priority || 'medium');
    setEditCategory(task.category || 'General');
    setEditDueDate(toDateInputValue(task.dueDate));
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!editTitle.trim() || saving) return;
    setSaving(true);
    const updated = await editTask(task._id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      priority: editPriority,
      category: editCategory.trim() || 'General',
      dueDate: editDueDate || null,
    });
    setSaving(false);
    if (updated) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div
        className="task-item glass-card"
        style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}
      >
        <div className="input-group">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            disabled={saving}
            autoFocus
          />
        </div>
        <div className="input-group">
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            disabled={saving}
            rows={2}
          />
        </div>
        <div className="form-details-grid">
          <div className="input-group">
            <label>Priority</label>
            <select
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value)}
              disabled={saving}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="input-group">
            <label>Category</label>
            <input
              type="text"
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
              disabled={saving}
            />
          </div>
          <div className="input-group">
            <label>Due Date</label>
            <input
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              disabled={saving}
            />
          </div>
        </div>
        <div className="task-actions" style={{ marginLeft: 0, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn-icon success"
            onClick={handleSave}
            disabled={saving}
            title="Save"
          >
            <Save size={20} />
          </button>
          <button
            type="button"
            className="btn-icon danger"
            onClick={handleCancel}
            disabled={saving}
            title="Cancel"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  const priority = task.priority || 'medium';
  const overdue = isOverdue(task.dueDate, task.completed);

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-content">
        <div className="task-title-row">
          <h3 className="task-title">{task.title}</h3>
          <span className={`badge priority-${priority}`}>{priority}</span>
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          <span className="meta-chip">
            <Tag size={12} />
            {task.category || 'General'}
          </span>
          {task.dueDate && (
            <span className={`meta-chip ${overdue ? 'overdue' : ''}`}>
              <Calendar size={12} />
              Due {formatDisplayDate(task.dueDate)}
              {overdue ? ' (Overdue)' : ''}
            </span>
          )}
          {task.createdAt && (
            <span className="meta-chip muted">
              <Clock size={12} />
              Added {formatDisplayDate(task.createdAt)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn-icon success"
          onClick={() => toggleComplete(task._id, task.completed)}
          title={task.completed ? 'Mark pending' : 'Mark complete'}
        >
          <Check size={20} />
        </button>
        <button
          type="button"
          className="btn-icon"
          onClick={startEditing}
          title="Edit"
        >
          <Edit2 size={20} />
        </button>
        <button
          type="button"
          className="btn-icon danger"
          onClick={() => deleteTask(task._id)}
          title="Delete"
        >
          <Trash2 size={20} />
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
