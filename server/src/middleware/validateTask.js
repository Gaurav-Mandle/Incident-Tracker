const { body, param, query, validationResult } = require('express-validator');
const { PRIORITY_VALUES, STATUS_VALUES } = require('../models/Task');
const { AppError } = require('./errorHandler');

/**
 * Forward express-validator failures to centralized error-handling middleware.
 */
function handleValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(new AppError(400, 'Validation failed', errors));
}

const taskFieldRules = [
  body('title')
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('serviceName')
    .isString()
    .withMessage('Service name must be a string')
    .trim()
    .notEmpty()
    .withMessage('Service name is required'),
  body('priority')
    .isIn(PRIORITY_VALUES)
    .withMessage(`Priority must be one of: ${PRIORITY_VALUES.join(', ')}`),
  body('status')
    .isIn(STATUS_VALUES)
    .withMessage(`Status must be one of: ${STATUS_VALUES.join(', ')}`),
  body('assignee')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Assignee must be a string')
    .trim(),
];

const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid task ID'),
  handleValidationErrors,
];

const validateTaskCreate = [...taskFieldRules, handleValidationErrors];

/**
 * Validates PUT /api/tasks/:id.
 * Supports either a quick status-only update ({ status }) or a full task edit.
 */
const validateTaskUpdate = [
  param('id').isMongoId().withMessage('Invalid task ID'),
  body('status')
    .isIn(STATUS_VALUES)
    .withMessage(`Status must be one of: ${STATUS_VALUES.join(', ')}`),
  body('title')
    .if((value, { req }) => !isQuickStatusOnly(req.body))
    .isString()
    .withMessage('Title must be a string')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),
  body('description')
    .if((value, { req }) => !isQuickStatusOnly(req.body))
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('serviceName')
    .if((value, { req }) => !isQuickStatusOnly(req.body))
    .isString()
    .withMessage('Service name must be a string')
    .trim()
    .notEmpty()
    .withMessage('Service name is required'),
  body('priority')
    .if((value, { req }) => !isQuickStatusOnly(req.body))
    .isIn(PRIORITY_VALUES)
    .withMessage(`Priority must be one of: ${PRIORITY_VALUES.join(', ')}`),
  body('assignee')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Assignee must be a string')
    .trim(),
  handleValidationErrors,
];

const validateTaskQuery = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(STATUS_VALUES)
    .withMessage(`Status filter must be one of: ${STATUS_VALUES.join(', ')}`),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(PRIORITY_VALUES)
    .withMessage(`Priority filter must be one of: ${PRIORITY_VALUES.join(', ')}`),
  query('search').optional().isString().trim(),
  handleValidationErrors,
];

function isQuickStatusOnly(bodyObj) {
  if (!bodyObj || typeof bodyObj !== 'object') return false;
  const keys = Object.keys(bodyObj);
  return keys.length === 1 && keys[0] === 'status';
}

module.exports = {
  validateObjectId,
  validateTaskCreate,
  validateTaskUpdate,
  validateTaskQuery,
};
