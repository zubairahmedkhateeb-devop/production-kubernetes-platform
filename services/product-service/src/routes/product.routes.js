const express = require('express');
const router = express.Router();
const productModel = require('../models/product.model');
const { validateCreate, validateUpdate } = require('../middleware/validate');
const logger = require('../config/logger');

/**
 * @openapi
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         price:
 *           type: number
 *         stock:
 *           type: integer
 *         category:
 *           type: string
 */

/**
 * @openapi
 * /:
 *   get:
 *     summary: List all products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of products
 */
router.get('/', (req, res) => {
  res.json({ data: productModel.findAll(), count: productModel.findAll().length });
});

/**
 * @openapi
 * /{id}:
 *   get:
 *     summary: Get a product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product found
 *       404:
 *         description: Product not found
 */
router.get('/:id', (req, res) => {
  const product = productModel.findById(req.params.id);
  if (!product) return res.status(404).json({ error: 'NotFound', message: 'Product not found' });
  res.json({ data: product });
});

/**
 * @openapi
 * /:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Product created
 */
router.post('/', validateCreate, (req, res) => {
  const product = productModel.create(req.body);
  logger.info('Product created', { id: product.id });
  res.status(201).json({ data: product });
});

/**
 * @openapi
 * /{id}:
 *   put:
 *     summary: Update a product
 *     tags: [Products]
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
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       200:
 *         description: Product updated
 *       404:
 *         description: Product not found
 */
router.put('/:id', validateUpdate, (req, res) => {
  const updated = productModel.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'NotFound', message: 'Product not found' });
  logger.info('Product updated', { id: updated.id });
  res.json({ data: updated });
});

/**
 * @openapi
 * /{id}:
 *   delete:
 *     summary: Delete a product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Product deleted
 *       404:
 *         description: Product not found
 */
router.delete('/:id', (req, res) => {
  const deleted = productModel.delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'NotFound', message: 'Product not found' });
  logger.info('Product deleted', { id: req.params.id });
  res.status(204).send();
});

/**
 * @openapi
 * /{id}/reserve:
 *   post:
 *     summary: Reserve stock for a product (used internally by the order service)
 *     tags: [Products]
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
 *               quantity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Stock reserved
 *       409:
 *         description: Insufficient stock
 */
router.post('/:id/reserve', (req, res) => {
  const qty = Number(req.body.quantity || 0);
  const updated = productModel.decrementStock(req.params.id, qty);
  if (!updated) {
    return res.status(409).json({ error: 'Conflict', message: 'Insufficient stock or product not found' });
  }
  res.json({ data: updated });
});

module.exports = router;
