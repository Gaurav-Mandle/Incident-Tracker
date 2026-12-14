const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const { AppError, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'service-incident-tracker-api',
  });
});

app.use('/api/tasks', taskRoutes);

app.use((req, res, next) => {
  next(new AppError(404, `Route not found: ${req.originalUrl}`));
});

app.use(errorHandler);

module.exports = app;
