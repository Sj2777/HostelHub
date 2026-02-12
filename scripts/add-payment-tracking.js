const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function addPaymentTracking() {
    try {
        console.log('Adding payment tracking columns to hostel_applications table...');

        await pool.query(`
            ALTER TABLE hostel_applications 
            ADD COLUMN IF NOT EXISTS payment_status TEXT CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')) DEFAULT 'Pending',
            ADD COLUMN IF NOT EXISTS payment_date TIMESTAMP,
            ADD COLUMN IF NOT EXISTS payment_amount DECIMAL(10,2),
            ADD COLUMN IF NOT EXISTS transaction_id TEXT;
        `);

        console.log('✅ Payment tracking columns added successfully!');

        // Verify the columns were added
        const result = await pool.query(`
            SELECT column_name, data_type, column_default
            FROM information_schema.columns
            WHERE table_name = 'hostel_applications'
            AND column_name IN ('payment_status', 'payment_date', 'payment_amount', 'transaction_id')
            ORDER BY column_name;
        `);

        console.log('\nVerification - New columns:');
        result.rows.forEach(row => {
            console.log(`  - ${row.column_name} (${row.data_type})`);
        });

    } catch (err) {
        console.error('❌ Error adding payment tracking:', err);
    } finally {
        await pool.end();
    }
}

addPaymentTracking();
