const mongoose = require('mongoose');

const PRIORITY_VALUES = ['Low', 'Medium', 'High', 'Critical'];
const STATUS_VALUES = ['Open', 'In Progress', 'Resolved'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be between 3 and 120 characters'],
      maxlength: [120, 'Title must be between 3 and 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [1, 'Description is required'],
    },
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [1, 'Service name is required'],
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: PRIORITY_VALUES,
        message: 'Priority must be Low, Medium, High, or Critical',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be Open, In Progress, or Resolved',
      },
      default: 'Open',
    },
    assignee: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ createdAt: -1 });
taskSchema.index({ status: 1, priority: 1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = { Task, PRIORITY_VALUES, STATUS_VALUES };
