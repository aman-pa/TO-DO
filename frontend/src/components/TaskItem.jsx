import { useState } from 'react';
import { Check, Trash2, Edit2, X, Save } from 'lucide-react';

const TaskItem = ({ task, toggleComplete, deleteTask, editTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!editTitle.trim() || saving) return;
    setSaving(true);
    const updated = await editTask(task._id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
    });
    setSaving(false);
    if (updated) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="task-item glass-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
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

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-content">
        <h3 className="task-title">{task.title}</h3>
        {task.description && <p className="task-desc">{task.description}</p>}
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
