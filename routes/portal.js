import express from 'express';
import pool from '../db.js';
import redis from '../lib/redis.js';
import { authenticateToken } from '../middleware/auth.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// 🔹 GET USAGE STATS
router.get("/usage", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const { apiKeyId } = req.query;
        
        let whereClause = "WHERE user_id = $1";
        const params = [userId];
        
        if (apiKeyId && apiKeyId !== 'all') {
            whereClause += " AND api_key_id = $2";
            params.push(apiKeyId);
        }
        
        // Today's requests
        const todayResult = await pool.query(
            `SELECT count(*) FROM usage_logs ${whereClause} AND timestamp > CURRENT_DATE`,
            params
        );
        
        // This month's requests
        const monthResult = await pool.query(
            `SELECT count(*) FROM usage_logs ${whereClause} AND timestamp > date_trunc('month', CURRENT_DATE)`,
            params
        );
        
        // Calculate Average Latency (last 24 hours)
        const latencyResult = await pool.query(
            `SELECT AVG(response_time) as avg_latency 
             FROM usage_logs 
             ${whereClause} AND timestamp > NOW() - INTERVAL '24 hours'`,
            params
        );
        const avgLatency = Math.round(latencyResult.rows[0]?.avg_latency || 0);
        
        // Request & Latency trend (last 24 hours, hourly granularity)
        const trendResult = await pool.query(
            `SELECT date_trunc('hour', timestamp) as hr, count(*), avg(response_time) as latency
             FROM usage_logs 
             ${whereClause} AND timestamp > NOW() - INTERVAL '24 hours'
             GROUP BY hr ORDER BY hr`,
            params
        );
        const trend = trendResult.rows.map(r => ({ 
            date: r.hr, 
            count: parseInt(r.count),
            latency: Math.round(r.latency)
        }));

        // Fetch user plan and keys
        const keysResult = await pool.query(
            "SELECT id, plan FROM api_keys WHERE user_id = $1 AND is_active = true", [userId]
        );
        
        let totalRedisUsage = 0;
        let maxLimit = 100;
        let currentPlan = 'free';

        try {
            if (apiKeyId && apiKeyId !== 'all') {
                const redisKey = `usage:apikey:${apiKeyId}`;
                const keyUsage = await redis.get(redisKey);
                totalRedisUsage = keyUsage || 0;
                const keyRow = keysResult.rows.find(k => k.id == apiKeyId);
                if (keyRow?.plan === 'pro') {
                    maxLimit = 1000;
                    currentPlan = 'pro';
                }
            } else {
                for (const keyRow of keysResult.rows) {
                    const redisKey = `usage:apikey:${keyRow.id}`;
                    const keyUsage = await redis.get(redisKey);
                    totalRedisUsage += parseInt(keyUsage || 0);
                    if (keyRow.plan === 'pro') {
                        maxLimit = 1000;
                        currentPlan = 'pro';
                    }
                }
            }
        } catch (e) {
            console.warn("Redis usage fetch failed, falling back to DB stats");
        }

        let cacheHitRate = 0;
        try {
            const hitsKey = apiKeyId && apiKeyId !== 'all' ? `stats:hits:${userId}:${apiKeyId}` : `stats:hits:${userId}`;
            const missesKey = apiKeyId && apiKeyId !== 'all' ? `stats:misses:${userId}:${apiKeyId}` : `stats:misses:${userId}`;
            
            const hits = await redis.get(hitsKey) || 0;
            const misses = await redis.get(missesKey) || 0;
            const total = parseInt(hits) + parseInt(misses);
            cacheHitRate = total > 0 ? Math.round((parseInt(hits) / total) * 100) : 0;
        } catch (e) {
            console.warn("Redis stats fetch failed");
        }

        res.json({
            plan: currentPlan,
            today: totalRedisUsage || parseInt(todayResult.rows[0].count),
            thisMonth: parseInt(monthResult.rows[0].count),
            avgLatency: avgLatency, // Now sending Average instead of Mode
            cacheHitRate: cacheHitRate,
            trend: trend,
            limits: {
                daily: maxLimit,
                monthly: maxLimit * 30
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🔹 GET API KEYS
router.get("/api-keys", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, api_key, is_active, created_at, plan, name 
             FROM api_keys 
             WHERE user_id = $1`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🔹 CREATE API KEY
router.post("/api-keys", authenticateToken, async (req, res) => {
    try {
        const { targetPlan, name } = req.body;
        
        // Fetch user plan and current keys count
        const planResult = await pool.query(
            `SELECT p.name as plan_name 
             FROM users u
             LEFT JOIN user_plans up ON u.id = up.user_id
             LEFT JOIN plans p ON up.plan_id = p.id
             WHERE u.id = $1`, [req.user.id]
        );
        const plan = planResult.rows[0]?.plan_name || 'free';
        
        const keysResult = await pool.query(
            "SELECT count(*) FROM api_keys WHERE user_id = $1 AND is_active = true", [req.user.id]
        );
        const activeKeysCount = parseInt(keysResult.rows[0].count);

        if (plan === 'free' && activeKeysCount >= 1) {
            return res.status(403).json({ error: "Free plan is limited to 1 active API key. Upgrade to Pro for more." });
        }

        const finalPlan = targetPlan === 'pro' ? 'pro' : 'free';
        const newKey = uuidv4();
        const keyName = name || `Key ${activeKeysCount + 1}`;

        const result = await pool.query(
            `INSERT INTO api_keys (user_id, api_key, is_active, plan, name) 
             VALUES ($1, $2, true, $3, $4) RETURNING *`,
            [req.user.id, newKey, finalPlan, keyName]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🔹 REVOKE API KEY
router.delete("/api-keys/:id", authenticateToken, async (req, res) => {
    try {
        // First, delete related usage logs to satisfy foreign key constraints
        await pool.query("DELETE FROM usage_logs WHERE api_key_id = $1", [req.params.id]);
        await pool.query("DELETE FROM usage_hourly WHERE api_key_id = $1", [req.params.id]);
        
        // Clear Redis tracking
        const redisKey = `usage:apikey:${req.params.id}`;
        await redis.del(redisKey);

        await pool.query(
            "DELETE FROM api_keys WHERE id = $1 AND user_id = $2",
            [req.params.id, req.user.id]
        );
        res.json({ message: "API key and associated usage data deleted permanently" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
