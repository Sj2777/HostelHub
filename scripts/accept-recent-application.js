const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function acceptRecentApplication() {
    try {
        console.log('Auto-accepting the most recent pending application...\n');

        // Get the most recent pending application
        const result = await pool.query(`
            SELECT 
                ha.id,
                u.name as student_name,
                hb.block_name
            FROM hostel_applications ha
            JOIN students s ON ha.student_id = s.id
            JOIN users u ON s.user_id = u.id
            JOIN hostel_blocks hb ON ha.hostel_block_id = hb.id
            WHERE ha.status = 'Pending'
            ORDER BY ha.created_at DESC
            LIMIT 1
        `);

        if (result.rows.length === 0) {
            console.log('❌ No pending applications found');
            return;
        }

        const app = result.rows[0];
        console.log(`Found application:`);
        console.log(`  Student: ${app.student_name}`);
        console.log(`  Hostel: ${app.block_name}`);
        console.log(`  Application ID: ${app.id}\n`);

        // Accept the application (this sets payment_status to 'Pending')
        await pool.query(`
            UPDATE hostel_applications
            SET status = 'Accepted', payment_status = 'Pending'
            WHERE id = $1
        `, [app.id]);

        console.log('✅ Application accepted!');
        console.log('\n🟡 This application will now show as a YELLOW card:');
        console.log('   - On the Warden dashboard (Accepted + Payment Pending)');
        console.log('   - As a yellow room on the hostel details page');
        console.log('\n💡 Refresh the warden dashboard and hostel details page to see the changes!');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await pool.end();
    }
}

acceptRecentApplication();
