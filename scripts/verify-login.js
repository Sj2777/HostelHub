// Native fetch available in Node 18+

async function verifyLogin() {
    const users = [
        { role: 'Admin', email: 'admin@hostelhub.com', password: 'password123' },
        { role: 'Warden', email: 'warden.a@example.com', password: 'password123' },
        { role: 'Student', email: 'student1@example.com', password: 'password123' }
    ];

    console.log("Starting Login Verification...");

    for (const user of users) {
        try {
            const res = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, password: user.password })
            });

            const data = await res.json();
            if (res.ok && data.success) {
                console.log(`✅ Login successful for ${user.role} (${user.email})`);
            } else {
                console.log(`❌ Login FAILED for ${user.role} (${user.email})`);
                console.log("Error:", data.error);
            }
        } catch (error) {
            console.error(`❌ Error connecting to server for ${user.role}:`, error.message);
        }
    }
}

verifyLogin();
