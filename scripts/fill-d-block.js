const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function fillDBlockHostel() {
    try {
        console.log('Making D Block hostel completely full...\n');

        // Get D Block hostel
        const hostelRes = await pool.query(`
            SELECT id, block_name, total_rooms 
            FROM hostel_blocks 
            WHERE block_name LIKE '%D Block%' OR block_name LIKE '%Budget%'
            LIMIT 1
        `);

        if (hostelRes.rows.length === 0) {
            console.log('❌ D Block hostel not found');
            return;
        }

        const hostel = hostelRes.rows[0];
        console.log(`Hostel: ${hostel.block_name}`);
        console.log(`Total rooms: ${hostel.total_rooms}`);

        // Get students
        const studentsRes = await pool.query('SELECT id FROM students');

        if (studentsRes.rows.length === 0) {
            console.log('❌ No students found');
            return;
        }

        const students = studentsRes.rows;

        // Delete existing applications for this hostel first
        await pool.query('DELETE FROM hostel_applications WHERE hostel_block_id = $1', [hostel.id]);
        console.log('✅ Cleared existing applications');

        // Create applications for ALL rooms with Paid status (RED)
        console.log(`\nCreating ${hostel.total_rooms} paid applications...`);

        for (let i = 0; i < hostel.total_rooms; i++) {
            const student = students[i % students.length];
            await pool.query(`
                INSERT INTO hostel_applications (student_id, hostel_block_id, status, payment_status, payment_date, payment_amount, transaction_id, application_data)
                VALUES ($1, $2, 'Accepted', 'Paid', NOW(), 5000.00, $3, '{"reason": "Full hostel test"}')
            `, [student.id, hostel.id, `TXN-FULL-${i}`]);

            if ((i + 1) % 50 === 0) {
                console.log(`  Created ${i + 1}/${hostel.total_rooms} applications...`);
            }
        }

        console.log(`\n✅ Created ${hostel.total_rooms} paid applications`);
        console.log('\n📊 Result:');
        console.log(`  🔴 ${hostel.total_rooms} RED rooms (All Full)`);
        console.log('  🟡 0 YELLOW rooms');
        console.log('  🟢 0 GREEN rooms');
        console.log('\n💡 D Block hostel is now completely full!');

    } catch (err) {
        console.error('❌ Error:', err);
    } finally {
        await pool.end();
    }
}

fillDBlockHostel();
