import TaskItem from './TaskItem';
import { ListTodo } from 'lucide-react';

const TaskList = ({ tasks, hasFilters, toggleComplete, deleteTask, editTask }) => {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  if (safeTasks.length === 0) {
    return (
      <div className="empty-state">
        <ListTodo size={48} opacity={0.5} />
        <p>
          {hasFilters
            ? 'No tasks match your current search or filters.'
            : 'No tasks yet. Add one above to get started!'}
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {safeTasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          toggleComplete={toggleComplete}
          deleteTask={deleteTask}
          editTask={editTask}
        />
      ))}
    </div>
  );
};

export default TaskList;
