const { Task } = require('../models/Task');
const { AppError } = require('../middleware/errorHandler');

/**
 * Wrap async Express handlers so rejected promises forward to errorHandler.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilterQuery({ status, priority, search }) {
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: pattern }, { serviceName: pattern }];
  }
  return filter;
}

async function computeSummaryCounts() {
  const [total, open, inProgress, resolved, critical] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: 'Open' }),
    Task.countDocuments({ status: 'In Progress' }),
    Task.countDocuments({ status: 'Resolved' }),
    Task.countDocuments({ priority: 'Critical' }),
  ]);

  return { total, open, inProgress, resolved, critical };
}

const getTasks = asyncHandler(async (req, res) => {
  const filter = buildFilterQuery(req.query);

  const [tasks, summary] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1 }),
    computeSummaryCounts(),
  ]);

  res.status(200).json({ tasks, summary });
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description, serviceName, priority, status, assignee } = req.body;

  const task = await Task.create({
    title,
    description,
    serviceName,
    priority,
    status,
    assignee: assignee || '',
  });

  res.status(201).json(task);
});

const updateTask = asyncHandler(async (req, res) => {
  const allowedFields = ['title', 'description', 'serviceName', 'priority', 'status', 'assignee'];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field] === null ? '' : req.body[field];
    }
  }

  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    throw new AppError(404, 'Task not found');
  }

  res.status(200).json(task);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    throw new AppError(404, 'Task not found');
  }

  res.status(200).json({
    message: 'Task deleted successfully',
    id: req.params.id,
  });
});

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
