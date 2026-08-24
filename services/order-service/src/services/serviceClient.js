const axios = require('axios');
const logger = require('../config/logger');

// Defaults match the Kubernetes Service DNS names created by k8s/helm manifests.
// Override via env vars for docker-compose / local runs.
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:3001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://product-service:3002';

const client = axios.create({ timeout: 3000 });

async function getUser(userId) {
  try {
    const res = await client.get(`${USER_SERVICE_URL}/${userId}`);
    return res.data.data;
  } catch (err) {
    logger.warn('Failed to fetch user', { userId, error: err.message });
    return null;
  }
}

async function getProduct(productId) {
  try {
    const res = await client.get(`${PRODUCT_SERVICE_URL}/${productId}`);
    return res.data.data;
  } catch (err) {
    logger.warn('Failed to fetch product', { productId, error: err.message });
    return null;
  }
}

async function reserveStock(productId, quantity) {
  try {
    const res = await client.post(`${PRODUCT_SERVICE_URL}/${productId}/reserve`, { quantity });
    return res.data.data;
  } catch (err) {
    logger.warn('Failed to reserve stock', { productId, quantity, error: err.message });
    return null;
  }
}

module.exports = { getUser, getProduct, reserveStock };
