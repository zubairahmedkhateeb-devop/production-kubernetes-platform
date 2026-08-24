const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'User Service API',
      version: '1.0.0',
      description: 'REST API for managing users in the Production Kubernetes Microservices Platform'
    },
    servers: [
      { url: '/api/users', description: 'Via Ingress' },
      { url: 'http://localhost:3001', description: 'Local development' }
    ]
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);
