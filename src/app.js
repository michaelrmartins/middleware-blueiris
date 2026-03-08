const express = require('express');
const swaggerUi = require('swagger-ui-express');
const config = require('./config/env');
const swaggerSpec = require('./swagger/swagger');
const blueIrisRoutes = require('./routes/blueIrisRoutes');
const cacheService = require('./services/cacheService');
const { createRedisClient } = require('./config/redis');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Redis
try {
    createRedisClient();
    cacheService.initialize();
} catch (error) {
    console.warn('Redis connection failed, running without cache:', error.message);
}

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Blue Iris API Docs',
}));

// Root endpoint - API info
app.get('/', (req, res) => {
    res.json({
        name: 'Blue Iris Middleware API',
        version: '2.0.0',
        description: 'Simplified RESTful API for Blue Iris surveillance software with Redis caching',
        features: [
            'MVC Architecture',
            'Redis Caching (3 minutes TTL)',
            'Swagger API Documentation',
            'Docker Support',
            'Nginx Reverse Proxy Ready'
        ],
        documentation: '/api-docs',
        endpoints: {
            'GET /': 'API information',
            'GET /api-docs': 'Swagger API documentation',
            'GET /api/health': 'Health check endpoint',
            'POST /api/cameras': 'Get all cameras',
            'POST /api/status': 'Get system status',
            'POST /api/config': 'Get configuration',
            'POST /api/camera/:name': 'Get camera details',
            'POST /api/trigger/:name': 'Trigger camera recording',
            'POST /api/cache/clear': 'Clear all cached data'
        },
        example: {
            url: '/api/cameras',
            method: 'POST',
            body: {
                serverIp: '192.168.1.100',
                username: 'admin',
                password: 'password123',
                port: 5082
            }
        }
    });
});

// API routes
app.use('/api', blueIrisRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        message: `Cannot ${req.method} ${req.url}`,
        documentation: '/api-docs'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: config.app.nodeEnv === 'development' ? err.message : 'An error occurred'
    });
});

// Start server
const PORT = config.app.port;

app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                 Blue Iris Middleware API v2.0                 ║
╠═══════════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT.toString().padEnd(29)}║
║  Environment: ${config.app.nodeEnv.padEnd(45)}║
║  API Documentation: http://localhost:${PORT}/api-docs${' '.repeat(12)}║
║  Redis: ${(cacheService.isAvailable() ? 'Connected' : 'Disconnected').padEnd(50)}║
╚═══════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
