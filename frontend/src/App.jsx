import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './index.css';

const resolveApiUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (import.meta.env.DEV) {
    return '/api/tasks';
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.onrender.com')
  ) {
    return 'https://to-do-eeks.onrender.com/api/tasks';
  }
  return '/api/tasks';
};

const API_URL = resolveApiUrl();

const api = axios.create({
  timeout: 20000,
});

const getErrorMessage = (error, fallback) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out while waiting for the server. It may still be waking up.';
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
};

const isTransientError = (error) => {
  const status = error?.response?.status;
  return !status || status >= 500 || error?.code === 'ECONNABORTED';
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('Loading tasks...');
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    setStatusMessage('Loading tasks...');

    const maxAttempts = 4;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await api.get(API_URL);
        if (!Array.isArray(response.data)) {
          throw new Error('Server is starting up and returned a non-JSON response.');
        }
        setTasks(response.data);
        setLoading(false);
        return;
      } catch (err) {
        console.error(`Error fetching tasks (attempt ${attempt}/${maxAttempts}):`, err);
        const shouldRetry =
          attempt < maxAttempts &&
          (isTransientError(err) || err.message?.includes('non-JSON'));

        if (shouldRetry) {
          setStatusMessage(
            `Waking up backend server (attempt ${attempt + 1}/${maxAttempts})...`
          );
          await new Promise((resolve) => setTimeout(resolve, 4000 * attempt));
        } else {
          setError(
            getErrorMessage(
              err,
              'Unable to load tasks. Please check your connection or try again.'
            )
          );
          setLoading(false);
          return;
        }
      }
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskData) => {
    setError('');
    try {
      const response = await api.post(API_URL, taskData);
      if (!response.data || !response.data._id) {
        throw new Error('Server returned an unexpected response while creating the task.');
      }
      setTasks((prev) => [response.data, ...prev]);
      return true;
    } catch (err) {
      console.error('Error adding task:', err);
      setError(getErrorMessage(err, 'Failed to add task. Please try again.'));
      return false;
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    setError('');
    try {
      const response = await api.put(`${API_URL}/${id}`, {
        completed: !currentStatus,
      });
      if (!response.data || !response.data._id) {
        throw new Error('Server returned an unexpected response while updating the task.');
      }
      setTasks((prev) =>
        prev.map((task) => (task._id === id ? response.data : task))
      );
      return true;
    } catch (err) {
      console.error('Error updating task:', err);
      setError(getErrorMessage(err, 'Failed to update task. Please try again.'));
      return false;
    }
  };

  const deleteTask = async (id) => {
    setError('');
    try {
      await api.delete(`${API_URL}/${id}`);
      setTasks((prev) => prev.filter((task) => task._id !== id));
      return true;
    } catch (err) {
      console.error('Error deleting task:', err);
      setError(getErrorMessage(err, 'Failed to delete task. Please try again.'));
      return false;
    }
  };

  const editTask = async (id, updatedData) => {
    setError('');
    try {
      const response = await api.put(`${API_URL}/${id}`, updatedData);
      if (!response.data || !response.data._id) {
        throw new Error('Server returned an unexpected response while saving the task.');
      }
      setTasks((prev) =>
        prev.map((task) => (task._id === id ? response.data : task))
      );
      return true;
    } catch (err) {
      console.error('Error updating task:', err);
      setError(getErrorMessage(err, 'Failed to save task changes. Please try again.'));
      return false;
    }
  };

  const clearCompleted = async () => {
    setError('');
    try {
      await api.delete(`${API_URL}/completed/clear`);
      setTasks((prev) => prev.filter((task) => !task.completed));
    } catch (err) {
      console.error('Error clearing completed tasks:', err);
      setError(getErrorMessage(err, 'Failed to clear completed tasks.'));
    }
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    return {
      total,
      completed,
      active: total - completed,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (priorityFilter !== 'all' && (task.priority || 'medium') !== priorityFilter) {
        return false;
      }
      if (normalizedSearch) {
        const matchesTitle = task.title?.toLowerCase().includes(normalizedSearch);
        const matchesDesc = task.description?.toLowerCase().includes(normalizedSearch);
        const matchesCategory = task.category?.toLowerCase().includes(normalizedSearch);
        return matchesTitle || matchesDesc || matchesCategory;
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  const hasFilters =
    statusFilter !== 'all' || priorityFilter !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="app-container">
      <div className="header">
        <h1>
          <CheckCircle2
            size={36}
            className="inline-icon"
            style={{ verticalAlign: 'middle', marginRight: '10px' }}
          />
          To-Do List
        </h1>
        <p>Organize your daily tasks and save every detail in MongoDB.</p>
      </div>

      <div className="glass-card">
        <TaskForm addTask={addTask} />
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <div className="error-banner-text">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-retry" onClick={fetchTasks}>
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      <div className="glass-card toolbar-card">
        <div className="stats-row">
          <div className="stats-pills">
            <span className="stat-pill">Total: {stats.total}</span>
            <span className="stat-pill pending">Pending: {stats.active}</span>
            <span className="stat-pill completed">Completed: {stats.completed}</span>
          </div>
          {stats.completed > 0 && (
            <button
              type="button"
              className="btn btn-clear"
              onClick={clearCompleted}
            >
              <Trash2 size={15} />
              Clear Completed
            </button>
          )}
        </div>

        <div className="controls-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search tasks, notes, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-group">
            {['all', 'active', 'completed'].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          <select
            className="priority-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
      </div>

      <div className="task-container">
        {loading ? (
          <div className="empty-state">{statusMessage}</div>
        ) : (
          <TaskList
            tasks={filteredTasks}
            hasFilters={hasFilters}
            toggleComplete={toggleComplete}
            deleteTask={deleteTask}
            editTask={editTask}
          />
        )}
      </div>
    </div>
  );
}

export default App;
