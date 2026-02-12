const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function createTestData() {
    try {
        console.log('Creating test applications with different payment statuses...\n');

        // Get a student and hostel block to use
        const studentRes = await pool.query('SELECT id FROM students LIMIT 1');
        const hostelRes = await pool.query('SELECT id FROM hostel_blocks LIMIT 1');

        if (studentRes.rows.length === 0 || hostelRes.rows.length === 0) {
            console.log('❌ No students or hostel blocks found. Please seed the database first.');
            return;
        }

        const studentId = studentRes.rows[0].id;
        const hostelBlockId = hostelRes.rows[0].id;

        // Create 3 test applications with different statuses

        // 1. Accepted + Payment Pending (YELLOW)
        await pool.query(`
            INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, application_data)
            VALUES ($1, $2, 'Accepted', 'Pending', '{"reason": "Test application - Payment Pending"}')
            ON CONFLICT DO NOTHING
        `, [studentId, hostelBlockId]);
        console.log('✅ Created: Accepted + Payment Pending (YELLOW card)');

        // 2. Accepted + Payment Paid (GREEN)
        await pool.query(`
            INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, payment_date, payment_amount, transaction_id, application_data)
            VALUES ($1, $2, 'Accepted', 'Paid', NOW(), 5000.00, 'TXN123456', '{"reason": "Test application - Payment Completed"}')
            ON CONFLICT DO NOTHING
        `, [studentId, hostelBlockId]);
        console.log('✅ Created: Accepted + Payment Paid (GREEN card)');

        // 3. Pending Review (WHITE)
        await pool.query(`
            INSERT INTO hostel_applications (student_id, hostel_block_id, status, application_data)
            VALUES ($1, $2, 'Pending', '{"reason": "Test application - Pending Review"}')
            ON CONFLICT DO NOTHING
        `, [studentId, hostelBlockId]);
        console.log('✅ Created: Pending Review (WHITE card)');

        console.log('\n📊 Summary:');
        console.log('You should now see:');
        console.log('  🟡 Yellow cards for "Accepted + Payment Pending"');
        console.log('  🟢 Green cards for "Accepted + Payment Paid"');
        console.log('  ⚪ White cards for "Pending Review"');
        console.log('\nRefresh the Warden dashboard to see the changes!');

    } catch (err) {
        console.error('❌ Error creating test data:', err);
    } finally {
        await pool.end();
    }
}

createTestData();
