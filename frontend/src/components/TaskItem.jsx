import { useState } from 'react';
import { Check, Trash2, Edit2, X, Save } from 'lucide-react';

const TaskItem = ({ task, toggleComplete, deleteTask, editTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);

  const handleSave = () => {
    if (!editTitle.trim()) return;
    editTask(task._id, { title: editTitle, description: editDescription });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDescription(task.description);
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
            autoFocus
          />
        </div>
        <div className="input-group">
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            rows={2}
          />
        </div>
        <div className="task-actions" style={{ marginLeft: 0, justifyContent: 'flex-end' }}>
          <button className="btn-icon success" onClick={handleSave} title="Save">
            <Save size={20} />
          </button>
          <button className="btn-icon danger" onClick={handleCancel} title="Cancel">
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
          className="btn-icon success" 
          onClick={() => toggleComplete(task._id, task.completed)}
          title={task.completed ? "Mark pending" : "Mark complete"}
        >
          <Check size={20} />
        </button>
        <button 
          className="btn-icon" 
          onClick={() => setIsEditing(true)}
          title="Edit"
        >
          <Edit2 size={20} />
        </button>
        <button 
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
