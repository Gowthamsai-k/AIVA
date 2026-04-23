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