const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function createRoomTestDataForAllHostels() {
    try {
        console.log('Creating test data for ALL hostels...\n');

        // Get all hostel blocks
        const hostelsRes = await pool.query('SELECT id, block_name FROM hostel_blocks');

        if (hostelsRes.rows.length === 0) {
            console.log('❌ No hostel blocks found. Please seed the database first.');
            return;
        }

        console.log(`Found ${hostelsRes.rows.length} hostels\n`);

        // Get all students
        const studentsRes = await pool.query('SELECT id FROM students');

        if (studentsRes.rows.length < 5) {
            console.log('❌ Need at least 5 students in the database.');
            return;
        }

        const students = studentsRes.rows;
        let studentIndex = 0;

        // For each hostel, create test applications
        for (const hostel of hostelsRes.rows) {
            console.log(`Processing: ${hostel.block_name}`);

            // Create 2 applications: Accepted + Payment Paid (RED rooms)
            for (let i = 0; i < 2; i++) {
                const student = students[studentIndex % students.length];
                await pool.query(`
                    INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, payment_date, payment_amount, transaction_id, application_data)
                    VALUES ($1, $2, 'Accepted', 'Paid', NOW(), 5000.00, $3, '{"reason": "Test - Paid"}')
                    ON CONFLICT DO NOTHING
                `, [student.id, hostel.id, `TXN-${hostel.id}-${i}`]);
                studentIndex++;
            }

            // Create 3 applications: Accepted + Payment Pending (YELLOW rooms)
            for (let i = 0; i < 3; i++) {
                const student = students[studentIndex % students.length];
                await pool.query(`
                    INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, application_data)
                    VALUES ($1, $2, 'Accepted', 'Pending', '{"reason": "Test - Payment Pending"}')
                    ON CONFLICT DO NOTHING
                `, [student.id, hostel.id]);
                studentIndex++;
            }

            console.log(`  ✅ Added 2 RED + 3 YELLOW rooms`);
        }

        console.log('\n📊 Summary:');
        console.log('All hostels now have:');
        console.log('  🔴 2 RED rooms (Full - Payment completed)');
        console.log('  🟡 3 YELLOW rooms (Booked - Payment pending)');
        console.log('  🟢 Remaining GREEN rooms (Available)');
        console.log('\n💡 Visit any hostel details page to see the colored rooms!');

    } catch (err) {
        console.error('❌ Error creating test data:', err);
    } finally {
        await pool.end();
    }
}

createRoomTestDataForAllHostels();
