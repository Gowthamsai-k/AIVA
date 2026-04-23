import cron from 'node-cron';
import pool from '../db.js';
import redis from './redis.js';

export const initJobs = () => {
    console.log('Initializing background jobs...');

    // Run every hour
    cron.schedule('0 * * * *', async () => {
        console.log('Running hourly usage aggregation job...');
        try {
            // Get all users who have had activity in the last 30 days
            const usersRes = await pool.query("SELECT DISTINCT user_id FROM usage_logs WHERE timestamp > CURRENT_DATE - INTERVAL '30 days'");
            
            for (const row of usersRes.rows) {
                const userId = row.user_id;

                // Today
                const todayRes = await pool.query("SELECT count(*) FROM usage_logs WHERE user_id = $1 AND timestamp > CURRENT_DATE", [userId]);
                const todayCount = parseInt(todayRes.rows[0].count);

                // Month
                const monthRes = await pool.query("SELECT count(*) FROM usage_logs WHERE user_id = $1 AND timestamp > date_trunc('month', CURRENT_DATE)", [userId]);
                const monthCount = parseInt(monthRes.rows[0].count);

                // Cache Hit Rate (from Redis stats)
                const hits = await redis.get(`stats:hits:${userId}`) || 0;
                const misses = await redis.get(`stats:misses:${userId}`) || 0;
                const total = parseInt(hits) + parseInt(misses);
                const hitRate = total > 0 ? Math.round((parseInt(hits) / total) * 100) : 0;

                const result = await pool.query(`
            SELECT 
                user_id, 
                api_key_id,
                date_trunc('hour', timestamp) as hr,
                count(*) as count,
                avg(response_time) as latency
            FROM usage_logs
            WHERE timestamp > NOW() - INTERVAL '1 hour'
            GROUP BY user_id, api_key_id, hr
        `);

                for (const row of result.rows) {
                    await pool.query(`
                INSERT INTO usage_hourly (user_id, api_key_id, hour, request_count, avg_latency)
                VALUES ($1, $2, $3, $4, $5)
            `, [row.user_id, row.api_key_id, row.hr, row.count, Math.round(row.latency)]);
                }

                // Update summaries
                const metrics = [
                    { name: 'today_usage', value: todayCount },
                    { name: 'month_usage', value: monthCount },
                    { name: 'cache_hit_rate', value: hitRate }
                ];

                for (const m of metrics) {
                    await pool.query(
                        `INSERT INTO usage_summaries (user_id, metric_name, metric_value, updated_at)
                         VALUES ($1, $2, $3, NOW())
                         ON CONFLICT (user_id, metric_name) DO UPDATE SET 
                         metric_value = EXCLUDED.metric_value, 
                         updated_at = EXCLUDED.updated_at`,
                        [userId, m.name, m.value]
                    );
                }
            }
            console.log('Hourly aggregation complete.');
        } catch (err) {
            console.error('Error in hourly job:', err.message);
        }
    });

    // Reset Redis usage counters at midnight (00:00)
    cron.schedule('0 0 * * *', async () => {
        console.log('Running midnight Redis cleanup...');
        try {
            // Find all usage keys
            const keys = await redis.keys('usage:apikey:*');
            if (keys.length > 0) {
                await redis.del(...keys);
                console.log(`Cleared ${keys.length} usage counters.`);
            }
            
            // Also reset hit/miss stats for the new day
            const statsKeys = await redis.keys('stats:*');
            if (statsKeys.length > 0) {
                await redis.del(...statsKeys);
            }
        } catch (err) {
            console.error('Error in midnight job:', err.message);
        }
    });
};
