const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Product Service API',
      version: '1.0.0',
      description: 'REST API for managing products in the Production Kubernetes Microservices Platform'
    },
    servers: [
      { url: '/api/products', description: 'Via Ingress' },
      { url: 'http://localhost:3002', description: 'Local development' }
    ]
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);
