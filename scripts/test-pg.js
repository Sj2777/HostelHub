const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
    try {
        console.log("Attempting to connect to PostgreSQL...");
        const res = await pool.query('SELECT NOW()');
        console.log("✅ Successfully connected to PostgreSQL!");
        console.log("Time from DB:", res.rows[0].now);
    } catch (error) {
        console.error("❌ Connection failed!");
        console.error("Error message:", error.message);
    } finally {
        await pool.end();
    }
}

testConnection();
