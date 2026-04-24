import redis, { checkRedis } from '../lib/redis.js';

export const rateLimiter = async (req, res, next) => {

    if (!checkRedis()) {
        return next(); // Skip rate limiting if Redis is down
    }
    const apiKeyId = req.apiKeyId;
    const plan = req.user.plan || 'free';
    
    const limit = plan === 'pro' ? 1000 : 100;
    const key = `ratelimit:key:${apiKeyId}:${new Date().toISOString().split('T')[0]}`;

    try {
        const hits = await redis.incr(key);
        
        // Also update the general usage key for the dashboard
        const usageKey = `usage:apikey:${apiKeyId}`;
        await redis.incr(usageKey);

        if (hits === 1) {
            await redis.expire(key, 86400); // 24 hours
            await redis.expire(usageKey, 86400); // 24 hours
        }

        res.setHeader('X-RateLimit-Limit', limit);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - hits));

        if (hits > limit) {
            return res.status(429).json({
                message: "Rate limit exceeded",
                plan: plan,
                limit: limit
            });
        }

        next();
    } catch (err) {
        console.error("Rate Limiter Error:", err);
        // Fallback: allow request if Redis fails (fail-open)
        next();
    }
};
