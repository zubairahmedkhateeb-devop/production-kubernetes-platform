const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Order Service API',
      version: '1.0.0',
      description: 'REST API for managing orders. Orchestrates calls to user-service and product-service.'
    },
    servers: [
      { url: '/api/orders', description: 'Via Ingress' },
      { url: 'http://localhost:3003', description: 'Local development' }
    ]
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);
