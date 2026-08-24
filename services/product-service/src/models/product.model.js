const { v4: uuidv4 } = require('uuid');

class ProductModel {
  constructor() {
    this.products = new Map();
    this.seed();
  }

  seed() {
    const seedProducts = [
      { name: 'Mechanical Keyboard', description: 'RGB backlit mechanical keyboard', price: 79.99, stock: 25, category: 'electronics' },
      { name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 29.99, stock: 50, category: 'electronics' },
      { name: '27" Monitor', description: '4K UHD monitor', price: 249.99, stock: 15, category: 'electronics' }
    ];
    seedProducts.forEach((p) => this.create(p));
  }

  findAll() {
    return Array.from(this.products.values());
  }

  findById(id) {
    return this.products.get(id) || null;
  }

  create(data) {
    const id = uuidv4();
    const product = {
      id,
      name: data.name,
      description: data.description || '',
      price: data.price,
      stock: data.stock,
      category: data.category || 'general',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.products.set(id, product);
    return product;
  }

  update(id, data) {
    const existing = this.products.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
    this.products.set(id, updated);
    return updated;
  }

  delete(id) {
    return this.products.delete(id);
  }

  decrementStock(id, qty) {
    const product = this.products.get(id);
    if (!product || product.stock < qty) return null;
    product.stock -= qty;
    product.updatedAt = new Date().toISOString();
    this.products.set(id, product);
    return product;
  }
}

module.exports = new ProductModel();
