const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function testRegistration() {
    try {
        console.log('Testing registration endpoint...\n');

        const testUser = {
            name: 'Test User',
            email: 'testuser@example.com',
            password: 'password123',
            phone: '+91 9876543210',
            role: 'Student'
        };

        console.log('Sending registration request with:', {
            ...testUser,
            password: '***hidden***'
        });

        const response = await fetch('http://localhost:3000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testUser)
        });

        const data = await response.json();

        console.log('\nResponse status:', response.status);
        console.log('Response data:', JSON.stringify(data, null, 2));

        if (response.ok) {
            console.log('\n✅ Registration successful!');
            console.log('User ID:', data.user?._id);
            console.log('Token received:', data.token ? 'Yes' : 'No');
        } else {
            console.log('\n❌ Registration failed!');
            console.log('Error:', data.error);
            console.log('Details:', data.details);
        }

    } catch (err) {
        console.error('❌ Test error:', err.message);
    } finally {
        await pool.end();
    }
}

testRegistration();
