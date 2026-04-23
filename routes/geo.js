import express from 'express';
import pool from '../db.js';
import redis, { checkRedis } from '../lib/redis.js';
import { authenticateApiKey } from '../middleware/auth.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// 🔹 Standard Response Utility (Spec 6.3)
const sendResponse = (req, res, data, status = 200, startTime = Date.now(), metaExtra = {}) => {
    const responseTime = Date.now() - startTime;
    const response = {
        success: status >= 200 && status < 300,
        count: Array.isArray(data) ? data.length : (data ? 1 : 0),
        data: data,
        meta: {
            requestId: uuidv4(),
            responseTime,
            rateLimit: {
                remaining: Math.max(0, (req.limit || 0) - (req.usage || 0)),
                limit: req.limit || 0,
                reset: new Date(new Date().setHours(24,0,0,0)).toISOString() // Reset at midnight
            },
            ...metaExtra
        }
    };
    return res.status(status).json(response);
};

// 🔹 SEARCH (Spec 6.4)
router.get("/search", authenticateApiKey, rateLimiter, async (req, res) => {
    const startTime = Date.now();
    const { q, state, limit = 10 } = req.query;
    
    if (!q || q.length < 2) {
        return res.status(400).json({ 
            success: false, 
            error_code: "INVALID_QUERY", 
            message: "Search query too short" 
        });
    }

    const cacheKey = `geo:search:${q}:${state || 'all'}:${limit}`;
    const userId = req.user.id;
    const apiKeyId = req.apiKeyId;

    try {
        // Try Cache
        const cached = await redis.get(cacheKey);
        if (cached) {
            await redis.incr(`stats:hits:${userId}`);
            await redis.incr(`stats:hits:${userId}:${apiKeyId}`);
            return sendResponse(req, res, JSON.parse(cached), 200, startTime, { cache: 'HIT' });
        }

        await redis.incr(`stats:misses:${userId}`);
        await redis.incr(`stats:misses:${userId}:${apiKeyId}`);

        let query = `
            SELECT v.id, v.name, v.village_code, 
                   v.sub_district_name as sub_district, 
                   v.district_name as district, 
                   v.state_name as state
            FROM villages v
            WHERE v.name ILIKE $1
        `;
        const params = [`%${q}%`];
        let paramIndex = 2;

        if (state) {
            query += ` AND v.state_name = $${paramIndex++}`;
            params.push(state);
        }

        query += ` LIMIT $${paramIndex}`;
        params.push(parseInt(limit));

        const result = await pool.query(query, params);
        
        // Cache for 1 hour
        await redis.setex(cacheKey, 3600, JSON.stringify(result.rows));

        return sendResponse(req, res, result.rows, 200, startTime, { cache: 'MISS' });
    } catch (err) {
        return res.status(500).json({ success: false, error_code: "INTERNAL_ERROR", error: err.message });
    }
});

// 🔹 GET STATES (Spec 6.4)
router.get("/states", authenticateApiKey, rateLimiter, async (req, res) => {
    const startTime = Date.now();
    const cacheKey = `geo:states`;
    const userId = req.user.id;
    const apiKeyId = req.apiKeyId;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            await redis.incr(`stats:hits:${userId}`);
            await redis.incr(`stats:hits:${userId}:${apiKeyId}`);
            return sendResponse(req, res, JSON.parse(cached), 200, startTime, { cache: 'HIT' });
        }

        await redis.incr(`stats:misses:${userId}`);
        await redis.incr(`stats:misses:${userId}:${apiKeyId}`);
        const result = await pool.query("SELECT id, name FROM states ORDER BY name");
        await redis.setex(cacheKey, 86400, JSON.stringify(result.rows)); // 24h

        return sendResponse(req, res, result.rows, 200, startTime, { cache: 'MISS' });
    } catch (err) {
        return res.status(500).json({ success: false, error_code: "INTERNAL_ERROR", error: err.message });
    }
});

// 🔹 GET DISTRICTS BY STATE (Spec 6.4)
router.get("/states/:id/districts", authenticateApiKey, rateLimiter, async (req, res) => {
    const startTime = Date.now();
    const cacheKey = `geo:districts:${req.params.id}`;
    const userId = req.user.id;
    const apiKeyId = req.apiKeyId;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            await redis.incr(`stats:hits:${userId}`);
            await redis.incr(`stats:hits:${userId}:${apiKeyId}`);
            return sendResponse(req, res, JSON.parse(cached), 200, startTime, { cache: 'HIT' });
        }

        await redis.incr(`stats:misses:${userId}`);
        await redis.incr(`stats:misses:${userId}:${apiKeyId}`);
        const result = await pool.query(
            "SELECT id, name FROM districts WHERE state_id = $1 ORDER BY name",
            [req.params.id]
        );
        await redis.setex(cacheKey, 86400, JSON.stringify(result.rows));

        return sendResponse(req, res, result.rows, 200, startTime, { cache: 'MISS' });
    } catch (err) {
        return res.status(500).json({ success: false, error_code: "INTERNAL_ERROR", error: err.message });
    }
});

// 🔹 GET SUB-DISTRICTS BY DISTRICT (Spec 6.4)
router.get("/districts/:id/subdistricts", authenticateApiKey, rateLimiter, async (req, res) => {
    const startTime = Date.now();
    const cacheKey = `geo:subdistricts:${req.params.id}`;
    const userId = req.user.id;
    const apiKeyId = req.apiKeyId;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            await redis.incr(`stats:hits:${userId}`);
            await redis.incr(`stats:hits:${userId}:${apiKeyId}`);
            return sendResponse(req, res, JSON.parse(cached), 200, startTime, { cache: 'HIT' });
        }

        await redis.incr(`stats:misses:${userId}`);
        await redis.incr(`stats:misses:${userId}:${apiKeyId}`);
        const result = await pool.query(
            "SELECT id, name FROM sub_districts WHERE district_id = $1 ORDER BY name",
            [req.params.id]
        );
        await redis.setex(cacheKey, 86400, JSON.stringify(result.rows));

        return sendResponse(req, res, result.rows, 200, startTime, { cache: 'MISS' });
    } catch (err) {
        return res.status(500).json({ success: false, error_code: "INTERNAL_ERROR", error: err.message });
    }
});

// 🔹 AUTOCOMPLETE / DROPDOWN FORMAT (Spec 6.5)
router.get("/autocomplete", authenticateApiKey, rateLimiter, async (req, res) => {
    const startTime = Date.now();
    const { q, limit = 5 } = req.query;
    if (!q) return res.status(400).json({ success: false, error_code: "INVALID_QUERY" });

    const cacheKey = `geo:autocomplete:${q}:${limit}`;
    const userId = req.user.id;
    const apiKeyId = req.apiKeyId;

    try {
        const cached = await redis.get(cacheKey);
        if (cached) {
            await redis.incr(`stats:hits:${userId}`);
            await redis.incr(`stats:hits:${userId}:${apiKeyId}`);
            return sendResponse(req, res, JSON.parse(cached), 200, startTime, { cache: 'HIT' });
        }

        await redis.incr(`stats:misses:${userId}`);
        await redis.incr(`stats:misses:${userId}:${apiKeyId}`);

        const query = `
            SELECT id, name, sub_district_name, district_name, state_name 
            FROM villages 
            WHERE name ILIKE $1 
            LIMIT $2
        `;
        const result = await pool.query(query, [`%${q}%`, parseInt(limit)]);
        
        const formatted = result.rows.map(v => ({
            value: `village_id_${v.id}`,
            label: v.name,
            fullAddress: `${v.name}, ${v.sub_district_name}, ${v.district_name}, ${v.state_name}, India`,
            hierarchy: {
                village: v.name,
                subDistrict: v.sub_district_name,
                district: v.district_name,
                state: v.state_name,
                country: "India"
            }
        }));

        await redis.setex(cacheKey, 3600, JSON.stringify(formatted));
        return sendResponse(req, res, formatted, 200, startTime, { cache: 'MISS' });
    } catch (err) {
        return res.status(500).json({ success: false, error_code: "INTERNAL_ERROR" });
    }
});

export default router;
