const { v4: uuidv4 } = require('uuid');

/**
 * Simple in-memory data store to keep this portfolio project
 * dependency-free (no external DB required to run locally).
 * In production this would be replaced by Postgres/Mongo with
 * a proper repository layer.
 */
class UserModel {
  constructor() {
    this.users = new Map();
    this.seed();
  }

  seed() {
    const seedUsers = [
      { name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
      { name: 'Bob Smith', email: 'bob@example.com', role: 'customer' }
    ];
    seedUsers.forEach((u) => this.create(u));
  }

  findAll() {
    return Array.from(this.users.values());
  }

  findById(id) {
    return this.users.get(id) || null;
  }

  findByEmail(email) {
    return this.findAll().find((u) => u.email === email) || null;
  }

  create(data) {
    const id = uuidv4();
    const user = {
      id,
      name: data.name,
      email: data.email,
      role: data.role || 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.users.set(id, user);
    return user;
  }

  update(id, data) {
    const existing = this.users.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
    this.users.set(id, updated);
    return updated;
  }

  delete(id) {
    return this.users.delete(id);
  }
}

module.exports = new UserModel();
