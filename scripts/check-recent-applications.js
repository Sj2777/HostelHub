const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function checkRecentApplication() {
    try {
        console.log('Checking recent applications...\n');

        // Get the most recent application
        const result = await pool.query(`
            SELECT 
                ha.id,
                ha.status,
                ha.payment_status,
                ha.created_at,
                s.roll_number,
                u.name as student_name,
                hb.block_name
            FROM hostel_applications ha
            JOIN students s ON ha.student_id = s.id
            JOIN users u ON s.user_id = u.id
            JOIN hostel_blocks hb ON ha.hostel_block_id = hb.id
            ORDER BY ha.created_at DESC
            LIMIT 5
        `);

        if (result.rows.length === 0) {
            console.log('No applications found');
            return;
        }

        console.log('Recent applications:');
        result.rows.forEach((app, idx) => {
            console.log(`\n${idx + 1}. ${app.student_name}`);
            console.log(`   Hostel: ${app.block_name}`);
            console.log(`   Status: ${app.status}`);
            console.log(`   Payment Status: ${app.payment_status || 'NULL'}`);
            console.log(`   Created: ${app.created_at}`);
            console.log(`   Application ID: ${app.id}`);
        });

        console.log('\n📌 Note:');
        console.log('   - New applications start with status = "Pending"');
        console.log('   - Yellow cards appear when status = "Accepted" AND payment_status = "Pending"');
        console.log('   - The warden must ACCEPT the application first!');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await pool.end();
    }
}

checkRecentApplication();
