const { v4: uuidv4 } = require('uuid');

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

class OrderModel {
  constructor() {
    this.orders = new Map();
  }

  findAll() {
    return Array.from(this.orders.values());
  }

  findById(id) {
    return this.orders.get(id) || null;
  }

  findByUserId(userId) {
    return this.findAll().filter((o) => o.userId === userId);
  }

  create(data) {
    const id = uuidv4();
    const order = {
      id,
      userId: data.userId,
      productId: data.productId,
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      totalPrice: Number((data.unitPrice * data.quantity).toFixed(2)),
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.orders.set(id, order);
    return order;
  }

  updateStatus(id, status) {
    const existing = this.orders.get(id);
    if (!existing) return null;
    if (!STATUSES.includes(status)) return null;
    existing.status = status;
    existing.updatedAt = new Date().toISOString();
    this.orders.set(id, existing);
    return existing;
  }

  delete(id) {
    return this.orders.delete(id);
  }
}

module.exports = new OrderModel();
module.exports.STATUSES = STATUSES;
