const jwt = require('jsonwebtoken');

// Decodes a bearer token when present, but never blocks public routes.
const optionalAuthMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
            req.user = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        } catch (error) {
            req.user = null;
        }
    }

    next();
};

module.exports = optionalAuthMiddleware;
