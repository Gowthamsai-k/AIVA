import pool from './db.js';

async function checkData() {
    console.log("📊 Running Data Validation...");
    try {
        const result = await pool.query('SELECT count(*) FROM villages');
        console.log(`✅ Total Villages in Database: ${result.rows[0].count}`);
        
        const sample = await pool.query('SELECT name, district_name, state_name FROM villages LIMIT 5');
        console.table(sample.rows);
    } catch (err) {
        console.error("❌ Data check failed:", err.message);
    } finally {
        await pool.end();
    }
}

checkData();
