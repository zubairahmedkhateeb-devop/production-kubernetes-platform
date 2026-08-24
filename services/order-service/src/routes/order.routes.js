const express = require('express');
const router = express.Router();
const orderModel = require('../models/order.model');
const { validateCreate, validateStatus } = require('../middleware/validate');
const { getUser, getProduct, reserveStock } = require('../services/serviceClient');
const logger = require('../config/logger');

/**
 * @openapi
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         productId:
 *           type: string
 *         quantity:
 *           type: integer
 *         unitPrice:
 *           type: number
 *         totalPrice:
 *           type: number
 *         status:
 *           type: string
 *           enum: [pending, confirmed, shipped, delivered, cancelled]
 */

/**
 * @openapi
 * /:
 *   get:
 *     summary: List all orders (optionally filter by userId)
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of orders
 */
router.get('/', (req, res) => {
  const { userId } = req.query;
  const orders = userId ? orderModel.findByUserId(userId) : orderModel.findAll();
  res.json({ data: orders, count: orders.length });
});

/**
 * @openapi
 * /{id}:
 *   get:
 *     summary: Get an order by ID
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order found
 *       404:
 *         description: Order not found
 */
router.get('/:id', (req, res) => {
  const order = orderModel.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'NotFound', message: 'Order not found' });
  res.json({ data: order });
});

/**
 * @openapi
 * /:
 *   post:
 *     summary: Create a new order (validates user + product via inter-service calls, then reserves stock)
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Order created
 *       404:
 *         description: User or product not found
 *       409:
 *         description: Insufficient stock
 */
router.post('/', validateCreate, async (req, res) => {
  const { userId, productId, quantity } = req.body;

  const user = await getUser(userId);
  if (!user) return res.status(404).json({ error: 'NotFound', message: 'User not found' });

  const product = await getProduct(productId);
  if (!product) return res.status(404).json({ error: 'NotFound', message: 'Product not found' });

  const reserved = await reserveStock(productId, quantity);
  if (!reserved) {
    return res.status(409).json({ error: 'Conflict', message: 'Insufficient stock for this product' });
  }

  const order = orderModel.create({ userId, productId, quantity, unitPrice: product.price });
  logger.info('Order created', { id: order.id, userId, productId });
  res.status(201).json({ data: order });
});

/**
 * @openapi
 * /{id}/status:
 *   patch:
 *     summary: Update order status
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated
 *       404:
 *         description: Order not found
 */
router.patch('/:id/status', validateStatus, (req, res) => {
  const updated = orderModel.updateStatus(req.params.id, req.body.status);
  if (!updated) return res.status(404).json({ error: 'NotFound', message: 'Order not found' });
  logger.info('Order status updated', { id: updated.id, status: updated.status });
  res.json({ data: updated });
});

/**
 * @openapi
 * /{id}:
 *   delete:
 *     summary: Cancel/delete an order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Order deleted
 *       404:
 *         description: Order not found
 */
router.delete('/:id', (req, res) => {
  const deleted = orderModel.delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'NotFound', message: 'Order not found' });
  logger.info('Order deleted', { id: req.params.id });
  res.status(204).send();
});

module.exports = router;
