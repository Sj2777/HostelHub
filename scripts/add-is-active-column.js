const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function addIsActiveColumn() {
    try {
        console.log('Adding is_active column to users table...\n');

        // Add is_active column if it doesn't exist
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
        `);

        console.log('✅ Successfully added is_active column');

        // Verify the column was added
        const result = await pool.query(`
            SELECT column_name, data_type, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'users' AND column_name = 'is_active';
        `);

        if (result.rows.length > 0) {
            console.log('\nColumn details:');
            console.log(result.rows[0]);
        }

    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await pool.end();
    }
}

addIsActiveColumn();
