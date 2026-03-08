const blueIrisService = require('../services/blueIrisService');
const config = require('../config/env');

class BlueIrisController {
    /**
     * Get all cameras
     */
    async getCameras(req, res) {
        try {
            const { serverIp, username, password, port = config.blueIris.defaultPort } = req.body;

            const data = await blueIrisService.getCameras(serverIp, username, password, port);

            res.json({
                success: true,
                server: serverIp,
                cached: data.cached || false,
                data: data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Get system status
     */
    async getStatus(req, res) {
        try {
            const { serverIp, username, password, port = config.blueIris.defaultPort } = req.body;

            const data = await blueIrisService.getStatus(serverIp, username, password, port);

            res.json({
                success: true,
                server: serverIp,
                cached: data.cached || false,
                data: data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Get configuration
     */
    async getConfig(req, res) {
        try {
            const { serverIp, username, password, port = config.blueIris.defaultPort } = req.body;

            const data = await blueIrisService.getConfig(serverIp, username, password, port);

            res.json({
                success: true,
                server: serverIp,
                cached: data.cached || false,
                data: data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Get camera details
     */
    async getCameraDetails(req, res) {
        try {
            const { serverIp, username, password, port = config.blueIris.defaultPort } = req.body;
            const { name } = req.params;

            const data = await blueIrisService.getCameraDetails(serverIp, username, password, port, name);

            res.json({
                success: true,
                server: serverIp,
                camera: name,
                cached: data.cached || false,
                data: data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Trigger camera
     */
    async triggerCamera(req, res) {
        try {
            const { serverIp, username, password, port = config.blueIris.defaultPort } = req.body;
            const { name } = req.params;

            const data = await blueIrisService.triggerCamera(serverIp, username, password, port, name);

            res.json({
                success: true,
                server: serverIp,
                camera: name,
                action: 'trigger',
                data: data
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Clear cache
     */
    async clearCache(req, res) {
        try {
            await blueIrisService.clearCache();

            res.json({
                success: true,
                message: 'Cache cleared successfully'
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    /**
     * Health check
     */
    async healthCheck(req, res) {
        const cacheService = require('../services/cacheService');

        res.json({
            success: true,
            service: 'Blue Iris Middleware API',
            version: '2.0.0',
            status: 'healthy',
            redis: {
                connected: cacheService.isAvailable()
            },
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = new BlueIrisController();
