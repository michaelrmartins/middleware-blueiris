const Redis = require('ioredis');
const config = require('./env');

let redisClient = null;

const createRedisClient = () => {
    if (redisClient) {
        return redisClient;
    }

    redisClient = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        retryStrategy: (times) => {
            const delay = Math.min(times * 50, 2000);
            return delay;
        },
        maxRetriesPerRequest: 3,
        enableOfflineQueue: false,
    });

    redisClient.on('connect', () => {
        console.log('Redis client connected');
    });

    redisClient.on('error', (err) => {
        console.error('Redis client error:', err);
    });

    redisClient.on('ready', () => {
        console.log('Redis client ready');
    });

    return redisClient;
};

const getRedisClient = () => {
    if (!redisClient) {
        return createRedisClient();
    }
    return redisClient;
};

module.exports = {
    createRedisClient,
    getRedisClient,
};
