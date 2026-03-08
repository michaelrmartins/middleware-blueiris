const validateCredentials = (req, res, next) => {
    const { serverIp, username, password } = req.body;

    if (!serverIp || !username || !password) {
        return res.status(400).json({
            success: false,
            error: 'Missing required parameters',
            message: 'Please provide serverIp, username, and password in the request body',
            required: ['serverIp', 'username', 'password'],
            optional: ['port (default: 5082)']
        });
    }

    next();
};

module.exports = validateCredentials;
