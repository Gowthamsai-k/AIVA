import express from 'express';
import cors from 'cors';
import pool from './db.js';
import authRoutes from './routes/auth.js';
import geoRoutes from './routes/geo.js';
import portalRoutes from './routes/portal.js';
import { usageLogger } from './middleware/usageLogger.js';
import { responseWrapper } from './middleware/responseWrapper.js';
import { initJobs } from './lib/jobs.js';
import { configDotenv } from 'dotenv';

configDotenv();

const app = express();
export default app; // Required for Vercel

// Asynchronous initialization so it doesn't block the server start
const startBackgroundServices = async () => {
    try {
        // 1. Initialize ALL Tables
        console.log('Checking database schema...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS plans (
                id SERIAL PRIMARY KEY,
                name TEXT UNIQUE NOT NULL,
                daily_limit INTEGER DEFAULT 100
            );
            INSERT INTO plans (name, daily_limit) VALUES ('free', 100), ('pro', 1000) ON CONFLICT DO NOTHING;
            CREATE TABLE IF NOT EXISTS user_plans (
                user_id INTEGER REFERENCES users(id),
                plan_id INTEGER REFERENCES plans(id),
                PRIMARY KEY (user_id)
            );
            CREATE TABLE IF NOT EXISTS api_keys (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                api_key TEXT UNIQUE NOT NULL,
                name TEXT,
                plan TEXT DEFAULT 'free',
                total_hits INTEGER DEFAULT 0,
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS usage_logs (
                id SERIAL PRIMARY KEY,
                user_id INTEGER,
                api_key_id INTEGER,
                endpoint TEXT,
                method TEXT,
                status_code INTEGER,
                response_time INTEGER,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                request_id UUID
            );
            CREATE TABLE IF NOT EXISTS usage_hourly (
                id SERIAL PRIMARY KEY,
                user_id INTEGER,
                api_key_id INTEGER,
                hour TIMESTAMP,
                request_count INTEGER,
                avg_latency INTEGER
            );
        `);
        console.log('✅ All Tables verified.');

        if (!process.env.VERCEL) {
            initJobs();
        }
    } catch (err) {
        console.error("Failed to start background services:", err.message);
    }
};


app.use(cors());
app.use(express.json());
app.use(usageLogger); // Log all requests
app.use(responseWrapper); // Wrap JSON responses to inject meta

const PORT = process.env.PORT || 3000;

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/v1", authRoutes);
app.use("/v1/portal", portalRoutes);
app.use("/v1/search", geoRoutes);
app.use("/v1", geoRoutes); // Alias for convenience

// Serve static files from the React app
const frontendPath = path.join(__dirname, 'frontend/dist');
app.use(express.static(frontendPath));

app.get("/", (req, res) => {
  res.json({ success: true, message: "AIVA API v1" });
});

// Handle React routing - catch-all must be at the very end
app.use((req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  startBackgroundServices();
});