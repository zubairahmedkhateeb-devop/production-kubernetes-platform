const logger = require('../config/logger');

function notFound(req, res, next) {
  res.status(404).json({ error: 'NotFound', message: `Route ${req.originalUrl} not found` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  logger.error(err.message, { stack: err.stack });
  const status = err.status || 500;
  res.status(status).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'Something went wrong'
  });
}

module.exports = { notFound, errorHandler };
