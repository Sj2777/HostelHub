const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function createRoomTestData() {
    try {
        console.log('Creating test data for room visualization...\n');

        // Get a hostel block
        const hostelRes = await pool.query('SELECT id, block_name FROM hostel_blocks LIMIT 1');

        if (hostelRes.rows.length === 0) {
            console.log('❌ No hostel blocks found. Please seed the database first.');
            return;
        }

        const hostelBlockId = hostelRes.rows[0].id;
        const hostelName = hostelRes.rows[0].block_name;

        console.log(`Using hostel: ${hostelName} (ID: ${hostelBlockId})\n`);

        // Get multiple students to create diverse test data
        const studentsRes = await pool.query('SELECT id FROM students LIMIT 5');

        if (studentsRes.rows.length < 3) {
            console.log('❌ Need at least 3 students in the database.');
            return;
        }

        const students = studentsRes.rows;

        // Create applications with different payment statuses

        // 1. Create 2 applications: Accepted + Payment Paid (will show as RED/Full rooms)
        for (let i = 0; i < 2; i++) {
            await pool.query(`
                INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, payment_date, payment_amount, transaction_id, application_data)
                VALUES ($1, $2, 'Accepted', 'Paid', NOW(), 5000.00, $3, '{"reason": "Test - Paid"}')
                ON CONFLICT DO NOTHING
            `, [students[i].id, hostelBlockId, `TXN-PAID-${i}`]);
        }
        console.log('✅ Created 2 applications: Accepted + Payment Paid (RED rooms)');

        // 2. Create 3 applications: Accepted + Payment Pending (will show as YELLOW/Booked rooms)
        for (let i = 2; i < 5; i++) {
            await pool.query(`
                INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, application_data)
                VALUES ($1, $2, 'Accepted', 'Pending', '{"reason": "Test - Payment Pending"}')
                ON CONFLICT DO NOTHING
            `, [students[i % students.length].id, hostelBlockId]);
        }
        console.log('✅ Created 3 applications: Accepted + Payment Pending (YELLOW rooms)');

        console.log('\n📊 Summary:');
        console.log(`Go to: http://localhost:3000/hostels/${hostelBlockId}`);
        console.log('\nYou should see in the Occupancy Map:');
        console.log('  🔴 2 RED rooms (Full - Payment completed)');
        console.log('  🟡 3 YELLOW rooms (Booked - Payment pending)');
        console.log('  🟢 Remaining GREEN rooms (Available)');

    } catch (err) {
        console.error('❌ Error creating test data:', err);
    } finally {
        await pool.end();
    }
}

createRoomTestData();
