const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function debugRoomData() {
    try {
        console.log('🔍 Debugging room data...\n');

        // Get first hostel
        const hostelRes = await pool.query(`
            SELECT id, block_name, total_rooms, available_rooms, occupied_rooms 
            FROM hostel_blocks 
            LIMIT 1
        `);

        if (hostelRes.rows.length === 0) {
            console.log('❌ No hostels found');
            return;
        }

        const hostel = hostelRes.rows[0];
        console.log('Hostel:', hostel.block_name);
        console.log('Total rooms:', hostel.total_rooms);
        console.log('Available rooms:', hostel.available_rooms);
        console.log('Occupied rooms:', hostel.occupied_rooms);

        // Check applications
        const appsRes = await pool.query(`
            SELECT status, payment_status, COUNT(*) as count
            FROM hostel_applications
            WHERE hostel_block_id = $1
            GROUP BY status, payment_status
        `, [hostel.id]);

        console.log('\nApplications:');
        appsRes.rows.forEach(row => {
            console.log(`  ${row.status} + ${row.payment_status}: ${row.count}`);
        });

        // What the API will calculate
        const acceptedApps = await pool.query(`
            SELECT status, payment_status 
            FROM hostel_applications 
            WHERE hostel_block_id = $1 AND status = 'Accepted'
        `, [hostel.id]);

        const bookedCount = acceptedApps.rows.filter(app => app.payment_status === 'Pending').length;
        const paidCount = acceptedApps.rows.filter(app => app.payment_status === 'Paid').length;

        console.log('\nAPI will show:');
        console.log(`  Paid (RED): ${paidCount} rooms`);
        console.log(`  Booked (YELLOW): ${bookedCount} rooms`);
        console.log(`  Available (GREEN): ${hostel.total_rooms - paidCount - bookedCount} rooms`);

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await pool.end();
    }
}

debugRoomData();
