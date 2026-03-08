const axios = require('axios');
const crypto = require('crypto');

class BlueIrisClient {
    constructor(serverIp, username, password, port = 5082) {
        this.serverIp = serverIp;
        this.username = username;
        this.password = password;
        this.port = port;
        this.url = `http://${serverIp}:${port}/json`;
        this.session = null;
        this.authenticated = false;
    }

    /**
     * Authenticate with Blue Iris server
     * Implements 2-step authentication process
     */
    async authenticate() {
        try {
            // Step 1: Get session ID
            const initialLogin = await axios.post(this.url, {
                cmd: 'login'
            }, {
                headers: { 'Content-Type': 'application/json' }
            });

            const { session } = initialLogin.data;

            if (!session) {
                throw new Error('Failed to receive session ID from server');
            }

            this.session = session;

            // Step 2: Create MD5 hash: "username:session:password"
            const hashString = `${this.username}:${session}:${this.password}`;
            const md5Hash = crypto.createHash('md5').update(hashString).digest('hex');

            // Step 3: Authenticate with session and hash
            const authResponse = await axios.post(this.url, {
                cmd: 'login',
                session: session,
                response: md5Hash
            }, {
                headers: { 'Content-Type': 'application/json' }
            });

            if (authResponse.data.result === 'success') {
                this.authenticated = true;
                return { success: true, data: authResponse.data };
            } else {
                throw new Error('Authentication failed: Invalid credentials');
            }

        } catch (error) {
            this.authenticated = false;
            throw new Error(`Blue Iris authentication error: ${error.message}`);
        }
    }

    /**
     * Execute a command on Blue Iris server
     * Automatically authenticates if not already authenticated
     */
    async executeCommand(command, additionalParams = {}) {
        // Authenticate if not already authenticated
        if (!this.authenticated) {
            await this.authenticate();
        }

        try {
            const hashString = `${this.username}:${this.session}:${this.password}`;
            const md5Hash = crypto.createHash('md5').update(hashString).digest('hex');

            const response = await axios.post(this.url, {
                cmd: command,
                session: this.session,
                response: md5Hash,
                ...additionalParams
            }, {
                headers: { 'Content-Type': 'application/json' }
            });

            return response.data;
        } catch (error) {
            // If session expired, try re-authenticating once
            if (error.response?.data?.result === 'fail') {
                this.authenticated = false;
                await this.authenticate();
                return this.executeCommand(command, additionalParams);
            }
            throw new Error(`Command execution failed: ${error.message}`);
        }
    }

    /**
     * Get list of all cameras
     */
    async getCameraList() {
        return this.executeCommand('camlist');
    }

    /**
     * Get system status/info
     */
    async getStatus() {
        return this.executeCommand('status');
    }

    /**
     * Get configuration data
     */
    async getConfig() {
        return this.executeCommand('camconfig');
    }

    /**
     * Trigger camera action (manual record, snapshot, etc.)
     */
    async triggerCamera(cameraName, action = 'trigger') {
        return this.executeCommand(action, { camera: cameraName });
    }

    /**
     * Get camera details by name
     */
    async getCameraDetails(cameraName) {
        return this.executeCommand('camconfig', { camera: cameraName });
    }
}

module.exports = BlueIrisClient;
