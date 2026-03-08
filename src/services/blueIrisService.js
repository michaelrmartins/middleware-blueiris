const BlueIrisClient = require('./blueIrisClient');
const cacheService = require('./cacheService');

class BlueIrisService {
    /**
     * Get cameras with caching
     */
    async getCameras(serverIp, username, password, port) {
        const cacheKey = cacheService.generateCacheKey('cameras', { serverIp, username, port });

        // Try to get from cache first
        const cachedData = await cacheService.get(cacheKey);
        if (cachedData) {
            return { ...cachedData, cached: true };
        }

        // Fetch from Blue Iris
        const client = new BlueIrisClient(serverIp, username, password, port);
        const data = await client.getCameraList();

        // Cache the result
        await cacheService.set(cacheKey, data);

        return { ...data, cached: false };
    }

    /**
     * Get status with caching
     */
    async getStatus(serverIp, username, password, port) {
        const cacheKey = cacheService.generateCacheKey('status', { serverIp, username, port });

        const cachedData = await cacheService.get(cacheKey);
        if (cachedData) {
            return { ...cachedData, cached: true };
        }

        const client = new BlueIrisClient(serverIp, username, password, port);
        const data = await client.getStatus();

        await cacheService.set(cacheKey, data);

        return { ...data, cached: false };
    }

    /**
     * Get config with caching
     */
    async getConfig(serverIp, username, password, port) {
        const cacheKey = cacheService.generateCacheKey('config', { serverIp, username, port });

        const cachedData = await cacheService.get(cacheKey);
        if (cachedData) {
            return { ...cachedData, cached: true };
        }

        const client = new BlueIrisClient(serverIp, username, password, port);
        const data = await client.getConfig();

        await cacheService.set(cacheKey, data);

        return { ...data, cached: false };
    }

    /**
     * Get camera details with caching
     */
    async getCameraDetails(serverIp, username, password, port, cameraName) {
        const cacheKey = cacheService.generateCacheKey('camera-details', { serverIp, username, port, cameraName });

        const cachedData = await cacheService.get(cacheKey);
        if (cachedData) {
            return { ...cachedData, cached: true };
        }

        const client = new BlueIrisClient(serverIp, username, password, port);
        const data = await client.getCameraDetails(cameraName);

        await cacheService.set(cacheKey, data);

        return { ...data, cached: false };
    }

    /**
     * Trigger camera - no caching for actions
     */
    async triggerCamera(serverIp, username, password, port, cameraName) {
        const client = new BlueIrisClient(serverIp, username, password, port);
        return client.triggerCamera(cameraName);
    }

    /**
     * Clear all cache
     */
    async clearCache() {
        return cacheService.clear('*');
    }
}

module.exports = new BlueIrisService();
