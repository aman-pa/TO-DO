import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

const CATEGORY_SUGGESTIONS = ['General', 'Work', 'Personal', 'Study', 'Shopping'];

const TaskForm = ({ addTask }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;

    setSubmitting(true);
    const created = await addTask({
      title: title.trim(),
      description: description.trim(),
      priority,
      category: category.trim() || 'General',
      dueDate: dueDate || null,
    });
    setSubmitting(false);

    if (created) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('General');
      setDueDate('');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="input-group">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
          required
        />
      </div>

      <div className="input-group">
        <textarea
          placeholder="Add a description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={submitting}
          rows={2}
        />
      </div>

      <div className="form-details-grid">
        <div className="input-group">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={submitting}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="input-group">
          <label htmlFor="task-category">Category</label>
          <input
            id="task-category"
            type="text"
            list="category-suggestions"
            placeholder="General"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={submitting}
          />
          <datalist id="category-suggestions">
            {CATEGORY_SUGGESTIONS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div className="input-group">
          <label htmlFor="task-due-date">Due Date</label>
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={submitting}
          />
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        style={{ alignSelf: 'flex-start' }}
        disabled={submitting}
      >
        <PlusCircle size={20} />
        {submitting ? 'Saving...' : 'Add Task'}
      </button>
    </form>
  );
};

export default TaskForm;
