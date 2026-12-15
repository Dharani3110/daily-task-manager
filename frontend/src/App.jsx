import { useEffect, useState } from 'react';
import { getTasks, addTask, toggleTask, deleteTask } from './api';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    try {
      const data = await getTasks();
      setTasks(data);
      setError('');
    } catch (err) {
      setError('Could not load tasks. Is the backend running?');
    }
  }

  async function handleAdd(task) {
    try {
      const created = await addTask(task);
      setTasks((prev) => [created, ...prev]);
      setShowForm(false);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    try {
      const updated = await toggleTask(id);
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active' && t.completed) return false;
    if (filter === 'completed' && !t.completed) return false;
    return t.title.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="container">
      <h1>Daily Task Manager</h1>
      <p className="subtitle">Keep track of what you have to do today</p>

      <div className="stats">
        <div className="stat">
          <b>{total}</b>
          <span>Total</span>
        </div>
        <div className="stat">
          <b>{active}</b>
          <span>Active</span>
        </div>
        <div className="stat">
          <b>{completed}</b>
          <span>Completed</span>
        </div>
        <div className="stat">
          <b>{progress}%</b>
          <span>Progress</span>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <button className="add-btn" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancel' : '+ Add new task'}
      </button>

      {showForm && <TaskForm onAdd={handleAdd} />}

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filters">
          <button
            className={filter === 'all' ? 'selected' : ''}
            onClick={() => setFilter('all')}
          >
            All ({total})
          </button>
          <button
            className={filter === 'active' ? 'selected' : ''}
            onClick={() => setFilter('active')}
          >
            Active ({active})
          </button>
          <button
            className={filter === 'completed' ? 'selected' : ''}
            onClick={() => setFilter('completed')}
          >
            Completed ({completed})
          </button>
        </div>
      </div>

      <div className="task-list">
        {visibleTasks.length === 0 && <p className="empty">No tasks to show.</p>}
        {visibleTasks.map((task) => (
          <TaskItem
            key={task._id}
            task={task}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
