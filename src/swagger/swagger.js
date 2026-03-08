const swaggerJsdoc = require('swagger-jsdoc');
const config = require('../config/env');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Blue Iris Middleware API',
            version: '2.0.0',
            description: 'A simplified RESTful API middleware for Blue Iris surveillance software. This API abstracts the complex Blue Iris JSON authentication process and provides Redis caching for improved performance.',
            contact: {
                name: 'Mike',
            },
            license: {
                name: 'ISC',
            },
        },
        servers: [
            {
                url: `http://localhost:${config.app.port}`,
                description: 'Development server',
            },
            {
                url: 'http://localhost',
                description: 'Production server (via Nginx)',
            },
        ],
        components: {
            schemas: {
                BlueIrisCredentials: {
                    type: 'object',
                    required: ['serverIp', 'username', 'password'],
                    properties: {
                        serverIp: {
                            type: 'string',
                            description: 'Blue Iris server IP address',
                            example: '192.168.1.100',
                        },
                        username: {
                            type: 'string',
                            description: 'Blue Iris username',
                            example: 'admin',
                        },
                        password: {
                            type: 'string',
                            description: 'Blue Iris password',
                            example: 'password123',
                        },
                        port: {
                            type: 'integer',
                            description: 'Blue Iris server port (optional, default 5082)',
                            example: 5082,
                        },
                    },
                },
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: true,
                        },
                        server: {
                            type: 'string',
                            example: '192.168.1.100',
                        },
                        cached: {
                            type: 'boolean',
                            description: 'Indicates if data was served from cache',
                            example: false,
                        },
                        data: {
                            type: 'object',
                            description: 'Response data from Blue Iris',
                        },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false,
                        },
                        error: {
                            type: 'string',
                            example: 'Error message',
                        },
                    },
                },
            },
        },
        tags: [
            {
                name: 'Cameras',
                description: 'Camera management endpoints',
            },
            {
                name: 'System',
                description: 'System information endpoints',
            },
            {
                name: 'Configuration',
                description: 'Configuration management endpoints',
            },
            {
                name: 'Actions',
                description: 'Camera action endpoints',
            },
            {
                name: 'Cache',
                description: 'Cache management endpoints',
            },
        ],
    },
    apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
