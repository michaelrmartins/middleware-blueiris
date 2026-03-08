const { getRedisClient } = require('../config/redis');
const config = require('../config/env');
const crypto = require('crypto');

class CacheService {
    constructor() {
        this.redis = null;
        this.enabled = true;
    }

    initialize() {
        try {
            this.redis = getRedisClient();
        } catch (error) {
            console.error('Redis initialization failed, caching disabled:', error.message);
            this.enabled = false;
        }
    }

    /**
     * Generate cache key from request parameters
     */
    generateCacheKey(prefix, params) {
        const paramsString = JSON.stringify(params);
        const hash = crypto.createHash('md5').update(paramsString).digest('hex');
        return `${prefix}:${hash}`;
    }

    /**
     * Get cached data
     */
    async get(key) {
        if (!this.enabled || !this.redis) {
            return null;
        }

        try {
            const data = await this.redis.get(key);
            if (data) {
                return JSON.parse(data);
            }
            return null;
        } catch (error) {
            console.error('Cache get error:', error.message);
            return null;
        }
    }

    /**
     * Set cached data with TTL
     */
    async set(key, value, ttl = config.redis.cacheTTL) {
        if (!this.enabled || !this.redis) {
            return false;
        }

        try {
            await this.redis.setex(key, ttl, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Cache set error:', error.message);
            return false;
        }
    }

    /**
     * Delete cached data
     */
    async delete(key) {
        if (!this.enabled || !this.redis) {
            return false;
        }

        try {
            await this.redis.del(key);
            return true;
        } catch (error) {
            console.error('Cache delete error:', error.message);
            return false;
        }
    }

    /**
     * Clear all cached data matching pattern
     */
    async clear(pattern = '*') {
        if (!this.enabled || !this.redis) {
            return false;
        }

        try {
            const keys = await this.redis.keys(pattern);
            if (keys.length > 0) {
                await this.redis.del(...keys);
            }
            return true;
        } catch (error) {
            console.error('Cache clear error:', error.message);
            return false;
        }
    }

    /**
     * Check if cache is available
     */
    isAvailable() {
        return this.enabled && this.redis && this.redis.status === 'ready';
    }
}

module.exports = new CacheService();
