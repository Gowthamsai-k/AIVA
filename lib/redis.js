import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

let redis;
let isRedisAvailable = false;

try {
    const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
    console.log(`🔌 Attempting to connect to Redis at: ${redisUrl}`);

    redis = new Redis(redisUrl, {
        maxRetriesPerRequest: null, // Allow ioredis to handle retries for rate limiting
        enableReadyCheck: true,
        connectTimeout: 5000,    // Increased timeout to 5s
        retryStrategy: (times) => {
            const delay = Math.min(times * 500, 5000);
            if (times > 10) {
                console.warn('⚠️ Redis connection failing repeatedly. Check if Redis server is running.');
                isRedisAvailable = false;
                return null; // Stop after 10 attempts
            }
            console.log(`🔄 Redis connection attempt ${times}, retrying in ${delay}ms...`);
            return delay;
        }
    });

    redis.on('connect', () => {
        console.log('✅ Connected to Redis');
        isRedisAvailable = true;
    });

    redis.on('ready', () => {
        console.log('🚀 Redis is ready to accept commands');
        isRedisAvailable = true;
    });

    redis.on('error', (err) => {
        if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
            if (isRedisAvailable) {
                console.warn('❌ Redis connection lost:', err.message);
                isRedisAvailable = false;
            }
        } else {
            console.warn('Redis Error:', err.message);
        }
    });
} catch (err) {
    console.error('💥 Failed to initialize Redis client:', err.message);
}

// Helper to check availability
export const checkRedis = () => isRedisAvailable;

export default redis;
