const request = require('supertest');
const app = require('../src/index');

describe('User Service', () => {
  it('GET /health returns 200 and status UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  it('GET /health/ready returns READY', async () => {
    const res = await request(app).get('/health/ready');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('READY');
  });

  it('GET / returns seeded users', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(2);
  });

  it('POST / creates a new user', async () => {
    const res = await request(app)
      .post('/')
      .send({ name: 'Test User', email: 'test.user@example.com' });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.email).toBe('test.user@example.com');
  });

  it('POST / rejects invalid payload', async () => {
    const res = await request(app).post('/').send({ name: 'A' });
    expect(res.statusCode).toBe(400);
  });

  it('GET /:id returns 404 for unknown user', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.statusCode).toBe(404);
  });

  it('DELETE /:id removes a user', async () => {
    const create = await request(app)
      .post('/')
      .send({ name: 'Delete Me', email: 'delete.me@example.com' });
    const id = create.body.data.id;
    const del = await request(app).delete(`/${id}`);
    expect(del.statusCode).toBe(204);
  });
});
