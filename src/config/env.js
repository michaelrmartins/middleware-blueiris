require('dotenv').config();

module.exports = {
    app: {
        nodeEnv: process.env.NODE_ENV || 'development',
        port: parseInt(process.env.PORT, 10) || 3000,
    },
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT, 10) || 6379,
        cacheTTL: parseInt(process.env.REDIS_CACHE_TTL, 10) || 180, // 3 minutes default
    },
    blueIris: {
        defaultPort: parseInt(process.env.BLUEIRIS_DEFAULT_PORT, 10) || 5082,
    }
};
