export const responseWrapper = (req, res, next) => {
    const originalJson = res.json;

    res.json = function (data) {
        // Only wrap if it's a successful response and data is an object
        if (res.statusCode >= 200 && res.statusCode < 300 && typeof data === 'object' && data !== null) {
            const limit = res.getHeader('X-RateLimit-Limit');
            const remaining = res.getHeader('X-RateLimit-Remaining');
            const requestId = req.requestId;

            // Inject meta into the response body
            data.meta = {
                ...(data.meta || {}),
                requestId: requestId,
                rateLimit: {
                    limit: parseInt(limit) || 100,
                    remaining: parseInt(remaining) || 0,
                    reset: new Date(new Date().setHours(24,0,0,0)).toISOString()
                }
            };
        }
        return originalJson.call(this, data);
    };

    next();
};
