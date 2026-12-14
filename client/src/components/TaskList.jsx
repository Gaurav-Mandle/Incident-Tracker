const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'];

function formatTimestamp(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TaskList({
  tasks,
  isLoading,
  hasActiveFilters,
  updatingTaskId,
  onQuickStatusChange,
  onEdit,
  onDeleteRequest,
  onCreateClick,
  onClearFilters,
}) {
  if (isLoading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading incidents and tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="state-box">
          <h3>No matching tasks</h3>
          <p>Try adjusting your status, priority, or search query.</p>
          <button type="button" className="btn btn--ghost" onClick={onClearFilters}>
            Reset Filters
          </button>
        </div>
      );
    }

    return (
      <div className="state-box">
        <h3>No incidents or tasks yet</h3>
        <p>Log your team&apos;s first operational incident or task to start tracking.</p>
        <button type="button" className="btn btn--primary" onClick={onCreateClick}>
          + Log Incident / Task
        </button>
      </div>
    );
  }

  return (
    <section className="task-list" aria-label="Incident and task list">
      {tasks.map((task) => {
        const isUpdating = updatingTaskId === task._id;
        const priorityClass = `badge--priority-${task.priority.toLowerCase()}`;
        const statusClass = `badge--status-${task.status.toLowerCase().replace(/\s+/g, '-')}`;

        return (
          <article key={task._id} className="task-card">
            <div className="task-card__main">
              <div className="task-card__badges">
                <span className={`badge ${priorityClass}`}>{task.priority}</span>
                <span className={`badge ${statusClass}`}>{task.status}</span>
                <span className="badge badge--service">{task.serviceName}</span>
              </div>

              <h3 className="task-card__title">{task.title}</h3>
              <p className="task-card__description">{task.description}</p>

              <div className="task-card__meta">
                <span>
                  Assignee: <strong>{task.assignee ? task.assignee : 'Unassigned'}</strong>
                </span>
                {task.createdAt && <span>Logged {formatTimestamp(task.createdAt)}</span>}
              </div>
            </div>

            <div className="task-card__actions">
              <label className="sr-only" htmlFor={`quick-status-${task._id}`}>
                Quick status for {task.title}
              </label>
              <select
                id={`quick-status-${task._id}`}
                aria-label={`Status for ${task.title}`}
                value={task.status}
                disabled={isUpdating}
                onChange={(e) => onQuickStatusChange(task._id, e.target.value)}
                className="task-card__status-select"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onEdit(task)}
                disabled={isUpdating}
              >
                Edit
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => onDeleteRequest(task)}
                disabled={isUpdating}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
