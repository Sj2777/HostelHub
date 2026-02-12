const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function checkUsers() {
    try {
        console.log("Checking users table...");
        const res = await pool.query('SELECT id, email, role, phone, can_access_dashboard FROM users');
        console.log("Total users:", res.rowCount);
        console.table(res.rows);
    } catch (error) {
        console.error("❌ Failed to query users!");
        console.error("Error message:", error.message);
    } finally {
        await pool.end();
    }
}

checkUsers();
