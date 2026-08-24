jest.mock('../src/services/serviceClient', () => ({
  getUser: jest.fn(),
  getProduct: jest.fn(),
  reserveStock: jest.fn()
}));

const request = require('supertest');
const app = require('../src/index');
const serviceClient = require('../src/services/serviceClient');

describe('Order Service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET /health returns 200 and status UP', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('UP');
  });

  it('POST / creates an order when user and product exist and stock is available', async () => {
    serviceClient.getUser.mockResolvedValue({ id: 'u1', name: 'Alice' });
    serviceClient.getProduct.mockResolvedValue({ id: 'p1', price: 10 });
    serviceClient.reserveStock.mockResolvedValue({ id: 'p1', stock: 7 });

    const res = await request(app).post('/').send({ userId: 'u1', productId: 'p1', quantity: 3 });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.totalPrice).toBe(30);
    expect(res.body.data.status).toBe('pending');
  });

  it('POST / returns 404 when user does not exist', async () => {
    serviceClient.getUser.mockResolvedValue(null);
    const res = await request(app).post('/').send({ userId: 'unknown', productId: 'p1', quantity: 1 });
    expect(res.statusCode).toBe(404);
  });

  it('POST / returns 409 when stock reservation fails', async () => {
    serviceClient.getUser.mockResolvedValue({ id: 'u1' });
    serviceClient.getProduct.mockResolvedValue({ id: 'p1', price: 10 });
    serviceClient.reserveStock.mockResolvedValue(null);

    const res = await request(app).post('/').send({ userId: 'u1', productId: 'p1', quantity: 100 });
    expect(res.statusCode).toBe(409);
  });

  it('PATCH /:id/status updates order status', async () => {
    serviceClient.getUser.mockResolvedValue({ id: 'u1' });
    serviceClient.getProduct.mockResolvedValue({ id: 'p1', price: 10 });
    serviceClient.reserveStock.mockResolvedValue({ id: 'p1', stock: 5 });

    const create = await request(app).post('/').send({ userId: 'u1', productId: 'p1', quantity: 1 });
    const id = create.body.data.id;

    const res = await request(app).patch(`/${id}/status`).send({ status: 'confirmed' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('confirmed');
  });
});
