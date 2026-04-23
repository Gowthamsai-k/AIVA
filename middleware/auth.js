import jwt from 'jsonwebtoken';
import pool from '../db.js';
import redis from '../lib/redis.js';

export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Authentication token required" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Invalid or expired token" });
        }
        req.user = user;
        next();
    });
};

export const authenticateApiKey = async (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
        return res.status(401).json({ message: "API Key required" });
    }

    try {
        // 1. Try Redis Cache first
        const cacheKey = `cache:apikey:${apiKey}`;
        const cachedKey = await redis.get(cacheKey);
        let data;

        if (cachedKey) {
            data = JSON.parse(cachedKey);
        } else {
            // 2. Fallback to DB
            const result = await pool.query(
                `SELECT ak.id, ak.user_id, u.email, ak.plan 
                 FROM api_keys ak
                 JOIN users u ON ak.user_id = u.id
                 WHERE ak.api_key = $1 AND ak.is_active = true`,
                [apiKey]
            );

            if (result.rows.length === 0) {
                return res.status(403).json({ message: "Invalid or inactive API Key" });
            }

            data = result.rows[0];
            // Cache for 10 minutes
            await redis.setex(cacheKey, 600, JSON.stringify(data));
        }

        const plan = data.plan || 'free';
        const limit = plan === 'pro' ? 1000 : 100;

        req.user = { id: data.user_id, email: data.email, plan: plan };
        req.apiKeyId = data.id;
        req.limit = limit;
        next();
    } catch (err) {
        res.status(500).json({ error: "Internal server error" });
    }
};
