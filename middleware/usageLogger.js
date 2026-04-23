import pool from '../db.js';
import { v4 as uuidv4 } from 'uuid';

export const usageLogger = async (req, res, next) => {
    const requestId = uuidv4();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    const startTime = Date.now();
    
    // Capture the original res.end to calculate response time and log to DB
    const originalEnd = res.end;
    
    res.end = function (chunk, encoding) {
        res.end = originalEnd;
        res.end(chunk, encoding);
        
        const responseTime = Date.now() - startTime;
        const user = req.user; // Set by authenticateToken
        const apiKeyId = req.apiKeyId; // We should probably set this in authenticateToken
        
        if (user) {
            // 1. Insert into detailed logs
            pool.query(
                "INSERT INTO usage_logs (user_id, api_key_id, endpoint, method, status_code, response_time, timestamp) VALUES ($1, $2, $3, $4, $5, $6, NOW())",
                [user.id, apiKeyId || null, req.originalUrl, req.method, res.statusCode, responseTime]
            ).then(() => {
                // 2. Increment total_hits on the API key itself for quick lookup
                if (apiKeyId && res.statusCode >= 200 && res.statusCode < 400) {
                    return pool.query(
                        "UPDATE api_keys SET total_hits = total_hits + 1 WHERE id = $1",
                        [apiKeyId]
                    );
                }
            }).catch(err => console.error("Error logging usage:", err.message));
        }
    };
    
    next();
};
