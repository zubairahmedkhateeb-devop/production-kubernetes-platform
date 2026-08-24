const express = require('express');
const router = express.Router();
const userModel = require('../models/user.model');
const { validateCreate, validateUpdate } = require('../middleware/validate');
const logger = require('../config/logger');

/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         email:
 *           type: string
 *         role:
 *           type: string
 *           enum: [admin, customer]
 *         createdAt:
 *           type: string
 *         updatedAt:
 *           type: string
 */

/**
 * @openapi
 * /:
 *   get:
 *     summary: List all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of users
 */
router.get('/', (req, res) => {
  res.json({ data: userModel.findAll(), count: userModel.findAll().length });
});

/**
 * @openapi
 * /{id}:
 *   get:
 *     summary: Get a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
router.get('/:id', (req, res) => {
  const user = userModel.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'NotFound', message: 'User not found' });
  res.json({ data: user });
});

/**
 * @openapi
 * /:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User created
 *       400:
 *         description: Validation error
 */
router.post('/', validateCreate, (req, res) => {
  if (userModel.findByEmail(req.body.email)) {
    return res.status(409).json({ error: 'Conflict', message: 'Email already registered' });
  }
  const user = userModel.create(req.body);
  logger.info('User created', { id: user.id });
  res.status(201).json({ data: user });
});

/**
 * @openapi
 * /{id}:
 *   put:
 *     summary: Update a user
 *     tags: [Users]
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
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: User updated
 *       404:
 *         description: User not found
 */
router.put('/:id', validateUpdate, (req, res) => {
  const updated = userModel.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'NotFound', message: 'User not found' });
  logger.info('User updated', { id: updated.id });
  res.json({ data: updated });
});

/**
 * @openapi
 * /{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: User deleted
 *       404:
 *         description: User not found
 */
router.delete('/:id', (req, res) => {
  const deleted = userModel.delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'NotFound', message: 'User not found' });
  logger.info('User deleted', { id: req.params.id });
  res.status(204).send();
});

module.exports = router;
