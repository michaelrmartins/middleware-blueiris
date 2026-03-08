const express = require('express');
const router = express.Router();
const blueIrisController = require('../controllers/blueIrisController');
const validateCredentials = require('../middleware/validateCredentials');

/**
 * @swagger
 * /api/cameras:
 *   post:
 *     summary: Get all cameras from Blue Iris server
 *     tags: [Cameras]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - serverIp
 *               - username
 *               - password
 *             properties:
 *               serverIp:
 *                 type: string
 *                 description: Blue Iris server IP address
 *                 example: "192.168.1.100"
 *               username:
 *                 type: string
 *                 description: Blue Iris username
 *                 example: "admin"
 *               password:
 *                 type: string
 *                 description: Blue Iris password
 *                 example: "password123"
 *               port:
 *                 type: integer
 *                 description: Blue Iris server port (optional, default 5082)
 *                 example: 5082
 *     responses:
 *       200:
 *         description: Successful response with camera list
 *       400:
 *         description: Missing required parameters
 *       500:
 *         description: Server error
 */
router.post('/cameras', validateCredentials, blueIrisController.getCameras);

/**
 * @swagger
 * /api/status:
 *   post:
 *     summary: Get Blue Iris system status
 *     tags: [System]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BlueIrisCredentials'
 *     responses:
 *       200:
 *         description: Successful response with system status
 *       400:
 *         description: Missing required parameters
 *       500:
 *         description: Server error
 */
router.post('/status', validateCredentials, blueIrisController.getStatus);

/**
 * @swagger
 * /api/config:
 *   post:
 *     summary: Get Blue Iris configuration
 *     tags: [Configuration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BlueIrisCredentials'
 *     responses:
 *       200:
 *         description: Successful response with configuration
 *       400:
 *         description: Missing required parameters
 *       500:
 *         description: Server error
 */
router.post('/config', validateCredentials, blueIrisController.getConfig);

/**
 * @swagger
 * /api/camera/{name}:
 *   post:
 *     summary: Get specific camera details
 *     tags: [Cameras]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Camera name
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BlueIrisCredentials'
 *     responses:
 *       200:
 *         description: Successful response with camera details
 *       400:
 *         description: Missing required parameters
 *       500:
 *         description: Server error
 */
router.post('/camera/:name', validateCredentials, blueIrisController.getCameraDetails);

/**
 * @swagger
 * /api/trigger/{name}:
 *   post:
 *     summary: Trigger manual recording for a camera
 *     tags: [Actions]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         description: Camera name
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BlueIrisCredentials'
 *     responses:
 *       200:
 *         description: Successful response
 *       400:
 *         description: Missing required parameters
 *       500:
 *         description: Server error
 */
router.post('/trigger/:name', validateCredentials, blueIrisController.triggerCamera);

/**
 * @swagger
 * /api/cache/clear:
 *   post:
 *     summary: Clear all cached data
 *     tags: [Cache]
 *     responses:
 *       200:
 *         description: Cache cleared successfully
 *       500:
 *         description: Server error
 */
router.post('/cache/clear', blueIrisController.clearCache);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/health', blueIrisController.healthCheck);

module.exports = router;
