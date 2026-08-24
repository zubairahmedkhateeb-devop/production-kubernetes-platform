const request = require('supertest');
const app = require('../src/index');

describe('Product Service', () => {
  it('GET /health returns 200 and status UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  it('GET / returns seeded products', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(3);
  });

  it('POST / creates a new product', async () => {
    const res = await request(app)
      .post('/')
      .send({ name: 'USB-C Hub', price: 19.99, stock: 100 });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe('USB-C Hub');
  });

  it('POST / rejects negative price', async () => {
    const res = await request(app).post('/').send({ name: 'Bad Item', price: -5, stock: 1 });
    expect(res.statusCode).toBe(400);
  });

  it('POST /:id/reserve decrements stock', async () => {
    const create = await request(app).post('/').send({ name: 'Cable', price: 5, stock: 10 });
    const id = create.body.data.id;
    const reserve = await request(app).post(`/${id}/reserve`).send({ quantity: 3 });
    expect(reserve.statusCode).toBe(200);
    expect(reserve.body.data.stock).toBe(7);
  });

  it('POST /:id/reserve fails when stock insufficient', async () => {
    const create = await request(app).post('/').send({ name: 'Rare Item', price: 500, stock: 1 });
    const id = create.body.data.id;
    const reserve = await request(app).post(`/${id}/reserve`).send({ quantity: 5 });
    expect(reserve.statusCode).toBe(409);
  });
});
