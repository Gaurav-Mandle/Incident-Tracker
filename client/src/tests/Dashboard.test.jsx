import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import Dashboard from '../pages/Dashboard';
import * as taskApi from '../services/taskApi';

vi.mock('../services/taskApi');

const mockTasks = [
  {
    _id: '1',
    title: 'Auth API returning 500 on token refresh',
    description: 'Users receive 500 after 15m idle.',
    serviceName: 'Auth API',
    priority: 'Critical',
    status: 'Open',
    assignee: 'Alex',
    createdAt: '2026-12-13T10:00:00.000Z',
  },
  {
    _id: '2',
    title: 'Billing webhook retry delay',
    description: 'Webhook queue processing slowly.',
    serviceName: 'Billing',
    priority: 'High',
    status: 'In Progress',
    assignee: '',
    createdAt: '2026-12-13T09:00:00.000Z',
  },
];

const mockSummary = {
  total: 2,
  open: 1,
  inProgress: 1,
  resolved: 0,
  critical: 1,
};

describe('Dashboard UI Workflows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders summary counts and task list after loading', async () => {
    taskApi.fetchTasks.mockResolvedValue({ tasks: mockTasks, summary: mockSummary });

    render(<Dashboard />);

    expect(screen.getByText(/loading incidents and tasks/i)).toBeInTheDocument();

    expect(await screen.findByText('Auth API returning 500 on token refresh')).toBeInTheDocument();
    expect(screen.getByTestId('summary-total')).toHaveTextContent('2');
    expect(screen.getByTestId('summary-open')).toHaveTextContent('1');
    expect(screen.getByTestId('summary-inProgress')).toHaveTextContent('1');
    expect(screen.getByTestId('summary-resolved')).toHaveTextContent('0');
    expect(screen.getByTestId('summary-critical')).toHaveTextContent('1');
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
  });

  test('renders empty state when no tasks exist', async () => {
    taskApi.fetchTasks.mockResolvedValue({
      tasks: [],
      summary: { total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0 },
    });

    render(<Dashboard />);

    expect(await screen.findByText(/no incidents or tasks yet/i)).toBeInTheDocument();
  });

  test('validates client-side form input and creates a new task', async () => {
    const user = userEvent.setup();
    taskApi.fetchTasks.mockResolvedValue({
      tasks: [],
      summary: { total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0 },
    });
    taskApi.createTask.mockResolvedValue({
      _id: '3',
      title: 'Database connection pool exhausted',
      description: 'Max connections reached on primary.',
      serviceName: 'Database',
      priority: 'Critical',
      status: 'Open',
      assignee: 'Sam',
    });

    render(<Dashboard />);
    await screen.findByText(/no incidents or tasks yet/i);

    await user.click(screen.getAllByRole('button', { name: /\+ log incident \/ task/i })[0]);

    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/title/i), 'ab');
    await user.click(within(dialog).getByRole('button', { name: /create task/i }));

    expect(await within(dialog).findByText(/title must be between 3 and 120 characters/i)).toBeInTheDocument();
    expect(taskApi.createTask).not.toHaveBeenCalled();

    await user.clear(within(dialog).getByLabelText(/title/i));
    await user.type(within(dialog).getByLabelText(/title/i), 'Database connection pool exhausted');
    await user.type(within(dialog).getByLabelText(/description/i), 'Max connections reached on primary.');
    await user.type(within(dialog).getByLabelText(/service name/i), 'Database');
    await user.selectOptions(within(dialog).getByLabelText(/priority/i), 'Critical');
    await user.type(within(dialog).getByLabelText(/assignee/i), 'Sam');

    await user.click(within(dialog).getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(taskApi.createTask).toHaveBeenCalledWith({
        title: 'Database connection pool exhausted',
        description: 'Max connections reached on primary.',
        serviceName: 'Database',
        priority: 'Critical',
        status: 'Open',
        assignee: 'Sam',
      });
    });
  });

  test('filters tasks by status, priority, and search query', async () => {
    const user = userEvent.setup();
    taskApi.fetchTasks.mockResolvedValue({ tasks: mockTasks, summary: mockSummary });

    render(<Dashboard />);
    await screen.findByText('Auth API returning 500 on token refresh');

    await user.selectOptions(screen.getByLabelText(/^status$/i), 'Open');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'Critical');
    await user.type(screen.getByLabelText(/^search$/i), 'Auth');

    await waitFor(() => {
      expect(taskApi.fetchTasks).toHaveBeenLastCalledWith({
        status: 'Open',
        priority: 'Critical',
        search: 'Auth',
      });
    });
  });

  test('updates task status quickly and supports confirmed deletion', async () => {
    const user = userEvent.setup();
    taskApi.fetchTasks.mockResolvedValue({ tasks: mockTasks, summary: mockSummary });
    taskApi.updateTask.mockResolvedValue({ ...mockTasks[0], status: 'Resolved' });
    taskApi.deleteTask.mockResolvedValue({ message: 'Task deleted successfully', id: '1' });

    render(<Dashboard />);
    await screen.findByText('Auth API returning 500 on token refresh');

    const statusSelect = screen.getByLabelText('Status for Auth API returning 500 on token refresh');
    await user.selectOptions(statusSelect, 'Resolved');

    await waitFor(() => {
      expect(taskApi.updateTask).toHaveBeenCalledWith('1', { status: 'Resolved' });
    });

    const deleteButtons = screen.getAllByRole('button', { name: /^delete$/i });
    await user.click(deleteButtons[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(taskApi.deleteTask).not.toHaveBeenCalled();

    await user.click(deleteButtons[0]);
    await user.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(taskApi.deleteTask).toHaveBeenCalledWith('1');
    });
  });

  test('displays error banner when loading fails', async () => {
    taskApi.fetchTasks.mockRejectedValue({
      response: { data: { message: 'Database unavailable' } },
    });

    render(<Dashboard />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});
