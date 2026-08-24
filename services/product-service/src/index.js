const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const logger = require('./config/logger');
const swaggerSpec = require('./config/swagger');
const { register, metricsMiddleware } = require('./config/metrics');
const productRoutes = require('./routes/product.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3002;
const SERVICE_NAME = 'product-service';
const VERSION = process.env.APP_VERSION || '1.0.0';

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(metricsMiddleware);

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// Liveness: is the process alive?
app.get('/health/live', (req, res) => {
  res.status(200).json({ status: 'UP', service: SERVICE_NAME });
});

// Readiness: is the service ready to accept traffic?
app.get('/health/ready', (req, res) => {
  res.status(200).json({ status: 'READY', service: SERVICE_NAME, version: VERSION });
});

// Generic health endpoint (used by Docker Compose healthcheck too)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: SERVICE_NAME,
    version: VERSION,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/', productRoutes);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  logger.info(`${SERVICE_NAME} listening on port ${PORT}`);
  logger.info(`Swagger docs available at http://localhost:${PORT}/api-docs`);
});

// Graceful shutdown for clean pod termination in Kubernetes
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

module.exports = app;
