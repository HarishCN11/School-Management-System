const jwt = require('jsonwebtoken');
function getJwtSecret() {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET environment variable is required.');
    }
    return process.env.JWT_SECRET;
}

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(403).json({ message: 'No token provided' });
    }

    const tokenParts = authHeader.split(' ');
    const bearerToken = tokenParts.length === 2 ? tokenParts[1] : tokenParts[0];

    let jwtSecret;
    try {
        jwtSecret = getJwtSecret();
    } catch (error) {
        return res.status(500).json({ message: 'Server authentication configuration error' });
    }

    jwt.verify(bearerToken, jwtSecret, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Unauthorized / Invalid Token' });
        }

        // Attach user info to request object
        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();
    });
};

module.exports = verifyToken;
