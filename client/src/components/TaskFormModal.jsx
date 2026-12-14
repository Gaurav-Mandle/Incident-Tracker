import { useEffect, useState } from 'react';

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];
const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'];
const SERVICE_SUGGESTIONS = ['Auth API', 'Billing', 'Database', 'Notifications', 'Search'];

const EMPTY_FORM = {
  title: '',
  description: '',
  serviceName: '',
  priority: 'Medium',
  status: 'Open',
  assignee: '',
};

function validateFormValues(values) {
  const errors = {};
  const trimmedTitle = values.title.trim();
  const trimmedDescription = values.description.trim();
  const trimmedService = values.serviceName.trim();

  if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
    errors.title = 'Title must be between 3 and 120 characters.';
  }
  if (!trimmedDescription) {
    errors.description = 'Description is required.';
  }
  if (!trimmedService) {
    errors.serviceName = 'Service name is required.';
  }
  if (!PRIORITY_OPTIONS.includes(values.priority)) {
    errors.priority = 'Please select a valid priority.';
  }
  if (!STATUS_OPTIONS.includes(values.status)) {
    errors.status = 'Please select a valid status.';
  }

  return errors;
}

export default function TaskFormModal({
  isOpen,
  initialTask,
  isSubmitting,
  serverErrors,
  serverMessage,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [clientErrors, setClientErrors] = useState({});

  const isEditMode = Boolean(initialTask?._id);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setValues({
        title: initialTask.title || '',
        description: initialTask.description || '',
        serviceName: initialTask.serviceName || '',
        priority: initialTask.priority || 'Medium',
        status: initialTask.status || 'Open',
        assignee: initialTask.assignee || '',
      });
    } else {
      setValues(EMPTY_FORM);
    }
    setClientErrors({});
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const mergedErrors = { ...clientErrors, ...(serverErrors || {}) };

  function handleChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (clientErrors[field]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errors = validateFormValues(values);
    if (Object.keys(errors).length > 0) {
      setClientErrors(errors);
      return;
    }

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      serviceName: values.serviceName.trim(),
      priority: values.priority,
      status: values.status,
      assignee: values.assignee.trim(),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
      <div className="modal">
        <div className="modal__header">
          <h2 id="task-modal-title">{isEditMode ? 'Edit Incident / Task' : 'Log New Incident / Task'}</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="task-form">
          {serverMessage && (
            <div className="alert alert--error" role="alert">
              {serverMessage}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="task-title">
              Title <span className="required">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={values.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g., Auth API returning 500 on token refresh"
              maxLength={120}
            />
            {mergedErrors.title && (
              <p className="field-error" role="alert">
                {mergedErrors.title}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="task-description">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={values.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Describe symptoms, impact, or action items..."
            />
            {mergedErrors.description && (
              <p className="field-error" role="alert">
                {mergedErrors.description}
              </p>
            )}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-service">
                Service Name <span className="required">*</span>
              </label>
              <input
                id="task-service"
                type="text"
                list="service-suggestions"
                value={values.serviceName}
                onChange={(e) => handleChange('serviceName', e.target.value)}
                placeholder="e.g., Auth API"
              />
              <datalist id="service-suggestions">
                {SERVICE_SUGGESTIONS.map((service) => (
                  <option key={service} value={service} />
                ))}
              </datalist>
              {mergedErrors.serviceName && (
                <p className="field-error" role="alert">
                  {mergedErrors.serviceName}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="task-assignee">Assignee (optional)</label>
              <input
                id="task-assignee"
                type="text"
                value={values.assignee}
                onChange={(e) => handleChange('assignee', e.target.value)}
                placeholder="e.g., Alex"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                value={values.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              {mergedErrors.priority && (
                <p className="field-error" role="alert">
                  {mergedErrors.priority}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                value={values.status}
                onChange={(e) => handleChange('status', e.target.value)}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {mergedErrors.status && (
                <p className="field-error" role="alert">
                  {mergedErrors.status}
                </p>
              )}
            </div>
          </div>

          <div className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
