import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle2 } from 'lucide-react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './index.css';

const API_URL = 'https://to-do-eeks.onrender.com/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch tasks
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setLoading(false);
    }
  };

  const addTask = async (taskData) => {
    try {
      const response = await axios.post(API_URL, taskData);
      setTasks([response.data, ...tasks]);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, {
        completed: !currentStatus,
      });
      setTasks(
        tasks.map((task) => (task._id === id ? response.data : task))
      );
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter((task) => task._id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const editTask = async (id, updatedData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, updatedData);
      setTasks(
        tasks.map((task) => (task._id === id ? response.data : task))
      );
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>
          <CheckCircle2 size={36} className="inline-icon" style={{ verticalAlign: 'middle', marginRight: '10px' }} />
          To-Do List
        </h1>
        <p>Organize your daily tasks beautifully.</p>
      </div>

      <div className="glass-card">
        <TaskForm addTask={addTask} />
      </div>

      <div className="task-container">
        {loading ? (
          <div className="empty-state">Loading tasks...</div>
        ) : (
          <TaskList
            tasks={tasks}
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
