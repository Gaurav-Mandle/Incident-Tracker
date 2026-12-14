const express = require('express');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const {
  validateObjectId,
  validateTaskCreate,
  validateTaskUpdate,
  validateTaskQuery,
} = require('../middleware/validateTask');

const router = express.Router();

router.get('/', validateTaskQuery, getTasks);
router.post('/', validateTaskCreate, createTask);
router.put('/:id', validateTaskUpdate, updateTask);
router.delete('/:id', validateObjectId, deleteTask);

module.exports = router;
