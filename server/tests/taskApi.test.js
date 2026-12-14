const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const { Task } = require('../src/models/Task');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

const sampleTask = {
  title: 'Auth API returning 500 on token refresh',
  description: 'Users are logged out after 15 minutes when refresh endpoint throws TypeError.',
  serviceName: 'Auth API',
  priority: 'Critical',
  status: 'Open',
  assignee: 'Alex',
};

describe('Service & Incident Task Tracker API', () => {
  test('GET /api/health returns service status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: 'ok',
      service: 'service-incident-tracker-api',
    });
  });

  describe('POST /api/tasks', () => {
    test('creates a valid task and returns 201', async () => {
      const res = await request(app).post('/api/tasks').send(sampleTask);

      expect(res.status).toBe(201);
      expect(res.body._id).toBeDefined();
      expect(res.body.title).toBe(sampleTask.title);
      expect(res.body.serviceName).toBe('Auth API');
      expect(res.body.priority).toBe('Critical');
      expect(res.body.status).toBe('Open');
      expect(res.body.assignee).toBe('Alex');
    });

    test('creates a task without optional assignee', async () => {
      const { assignee, ...withoutAssignee } = sampleTask;
      const res = await request(app).post('/api/tasks').send(withoutAssignee);

      expect(res.status).toBe(201);
      expect(res.body.assignee).toBe('');
    });

    test('returns 400 with field-level errors on invalid input', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'ab',
        description: '   ',
        serviceName: '',
        priority: 'Urgent',
        status: 'Closed',
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Validation failed');
      expect(Array.isArray(res.body.errors)).toBe(true);
      const fields = res.body.errors.map((e) => e.field);
      expect(fields).toEqual(
        expect.arrayContaining(['title', 'description', 'serviceName', 'priority', 'status'])
      );
    });
  });

  describe('GET /api/tasks', () => {
    test('returns empty tasks and zeroed summary when no tasks exist', async () => {
      const res = await request(app).get('/api/tasks');

      expect(res.status).toBe(200);
      expect(res.body.tasks).toEqual([]);
      expect(res.body.summary).toEqual({
        total: 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
        critical: 0,
      });
    });

    test('filters by status, priority, and search while preserving full summary counts', async () => {
      await Task.create([
        sampleTask,
        {
          title: 'Billing webhook timeout',
          description: 'Stripe webhook retries exhausting worker pool.',
          serviceName: 'Billing',
          priority: 'High',
          status: 'In Progress',
          assignee: 'Sam',
        },
        {
          title: 'Database index rebuild',
          description: 'Add compound index on orders collection.',
          serviceName: 'Database',
          priority: 'Low',
          status: 'Resolved',
          assignee: '',
        },
      ]);

      const res = await request(app).get('/api/tasks?status=In%20Progress&priority=High&search=billing');

      expect(res.status).toBe(200);
      expect(res.body.tasks).toHaveLength(1);
      expect(res.body.tasks[0].serviceName).toBe('Billing');
      expect(res.body.summary).toEqual({
        total: 3,
        open: 1,
        inProgress: 1,
        resolved: 1,
        critical: 1,
      });
    });

    test('returns 400 when filter query params are invalid', async () => {
      const res = await request(app).get('/api/tasks?status=InvalidStatus');

      expect(res.status).toBe(400);
      expect(res.body.errors[0].field).toBe('status');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    test('supports quick status update', async () => {
      const created = await Task.create(sampleTask);

      const res = await request(app)
        .put(`/api/tasks/${created._id}`)
        .send({ status: 'In Progress' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('In Progress');
      expect(res.body.title).toBe(sampleTask.title);
    });

    test('supports full task edit', async () => {
      const created = await Task.create(sampleTask);

      const res = await request(app).put(`/api/tasks/${created._id}`).send({
        title: 'Updated Auth API incident',
        description: 'Root cause identified in JWT clock skew.',
        serviceName: 'Auth API',
        priority: 'Medium',
        status: 'Resolved',
        assignee: 'Jordan',
      });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated Auth API incident');
      expect(res.body.priority).toBe('Medium');
      expect(res.body.status).toBe('Resolved');
      expect(res.body.assignee).toBe('Jordan');
    });

    test('returns 400 on invalid ObjectId', async () => {
      const res = await request(app).put('/api/tasks/not-a-valid-id').send({ status: 'Resolved' });
      expect(res.status).toBe(400);
    });

    test('returns 404 when task ID does not exist', async () => {
      const missingId = new mongoose.Types.ObjectId();
      const res = await request(app).put(`/api/tasks/${missingId}`).send({ status: 'Resolved' });
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Task not found');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    test('deletes an existing task and returns 200', async () => {
      const created = await Task.create(sampleTask);

      const res = await request(app).delete(`/api/tasks/${created._id}`);
      expect(res.status).toBe(200);
      expect(res.body.id).toBe(String(created._id));

      const remaining = await Task.findById(created._id);
      expect(remaining).toBeNull();
    });

    test('returns 404 when deleting a non-existent task', async () => {
      const missingId = new mongoose.Types.ObjectId();
      const res = await request(app).delete(`/api/tasks/${missingId}`);
      expect(res.status).toBe(404);
    });
  });
});
