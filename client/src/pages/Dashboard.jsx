import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import FilterBar from '../components/FilterBar';
import SummaryCards from '../components/SummaryCards';
import TaskFormModal from '../components/TaskFormModal';
import TaskList from '../components/TaskList';
import { createTask, deleteTask, fetchTasks, updateTask } from '../services/taskApi';

const DEFAULT_SUMMARY = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  critical: 0,
};

const INITIAL_FILTERS = {
  status: '',
  priority: '',
  search: '',
};

function parseApiError(err, fallbackMessage) {
  const data = err?.response?.data;
  const fieldErrors = {};

  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item.field && item.message) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  return {
    message: data?.message || fallbackMessage,
    fieldErrors,
  };
}

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(DEFAULT_SUMMARY);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalServerErrors, setModalServerErrors] = useState({});
  const [modalServerMessage, setModalServerMessage] = useState('');

  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      const data = await fetchTasks(filters);
      setTasks(data.tasks || []);
      setSummary(data.summary || DEFAULT_SUMMARY);
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to load incidents and tasks. Please try again.');
      setErrorBanner(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleClearFilters() {
    setFilters(INITIAL_FILTERS);
  }

  function openCreateModal() {
    setEditingTask(null);
    setModalServerErrors({});
    setModalServerMessage('');
    setIsModalOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setModalServerErrors({});
    setModalServerMessage('');
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingTask(null);
    setModalServerErrors({});
    setModalServerMessage('');
  }

  async function handleFormSubmit(payload) {
    setIsSubmitting(true);
    setModalServerErrors({});
    setModalServerMessage('');

    try {
      if (editingTask?._id) {
        await updateTask(editingTask._id, payload);
      } else {
        await createTask(payload);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to save task. Please check your input.');
      setModalServerErrors(parsed.fieldErrors);
      setModalServerMessage(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickStatusChange(taskId, nextStatus) {
    setUpdatingTaskId(taskId);
    setErrorBanner('');
    try {
      await updateTask(taskId, { status: nextStatus });
      await loadTasks();
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to update task status.');
      setErrorBanner(parsed.message);
      await loadTasks();
    } finally {
      setUpdatingTaskId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget?._id) return;
    setIsDeleting(true);
    setErrorBanner('');
    try {
      await deleteTask(deleteTarget._id);
      setDeleteTarget(null);
      await loadTasks();
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to delete task.');
      setErrorBanner(parsed.message);
      setDeleteTarget(null);
      await loadTasks();
    } finally {
      setIsDeleting(false);
    }
  }

  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.search);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Service &amp; Incident Task Tracker</h1>
          <p className="app-subtitle">
            Log, prioritize, filter, and resolve operational incidents across your services.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreateModal}>
          + Log Incident / Task
        </button>
      </header>

      <main className="app-main">
        <SummaryCards summary={summary} />

        <FilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
        />

        {errorBanner && (
          <div className="alert alert--error alert--banner" role="alert">
            <span>{errorBanner}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={loadTasks}>
              Retry
            </button>
          </div>
        )}

        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          updatingTaskId={updatingTaskId}
          onQuickStatusChange={handleQuickStatusChange}
          onEdit={openEditModal}
          onDeleteRequest={setDeleteTarget}
          onCreateClick={openCreateModal}
          onClearFilters={handleClearFilters}
        />
      </main>

      <TaskFormModal
        isOpen={isModalOpen}
        initialTask={editingTask}
        isSubmitting={isSubmitting}
        serverErrors={modalServerErrors}
        serverMessage={modalServerMessage}
        onClose={closeModal}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Incident / Task"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title || ''}"? This action cannot be undone.`}
        isConfirming={isDeleting}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
