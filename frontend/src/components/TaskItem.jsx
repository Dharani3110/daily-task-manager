// turns the stored date into something readable like "Due tomorrow"
function dueText(dateString) {
  if (!dateString) return 'No due date';

  // only take yyyy-mm-dd so timezones don't shift the day
  const [y, m, d] = dateString.slice(0, 10).split('-').map(Number);
  const due = new Date(y, m - 1, d);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days < 0) return `Overdue (${due.toLocaleDateString('en-IN')})`;
  return `Due ${due.toLocaleDateString('en-IN')}`;
}

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div className={`task priority-${task.priority}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task._id)}
      />

      <div className="task-info">
        <span className={task.completed ? 'title done' : 'title'}>{task.title}</span>
        <span className="meta">
          {task.priority} priority | {task.category} | {dueText(task.dueDate)}
        </span>
      </div>

      <button className="delete-btn" onClick={() => onDelete(task._id)}>
        Delete
      </button>
    </div>
  );
}

export default TaskItem;
