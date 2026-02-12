import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';
import { generateToken, generateRefreshToken } from '@/lib/jwt';

export async function POST(request: NextRequest) {
    const client = await pool.connect();
    try {
        const body = await request.json();
        const { email, password, name, phone, role = 'Student', studentData } = body;

        // Validation
        if (!email || !password || !name || !phone) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        await client.query('BEGIN');

        // Check if user already exists
        const existingUserRes = await client.query(
            'SELECT 1 FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        if ((existingUserRes.rowCount ?? 0) > 0) {
            await client.query('ROLLBACK');
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 409 }
            );
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const insertUserRes = await client.query(
            `INSERT INTO users (email, password, name, phone, role, can_access_dashboard, is_active) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) 
             RETURNING *`,
            [email.toLowerCase(), hashedPassword, name, phone, role, false, true]
        );
        const user = insertUserRes.rows[0];

        // If student, create student profile
        let student = null;
        if (role === 'Student') {
            // Check for roll number uniqueness if provided
            if (studentData?.rollNumber) {
                const existingRollRes = await client.query(
                    'SELECT 1 FROM students WHERE roll_number = $1',
                    [studentData.rollNumber]
                );
                if ((existingRollRes.rowCount ?? 0) > 0) {
                    await client.query('ROLLBACK');
                    return NextResponse.json(
                        { error: 'Roll number already registered' },
                        { status: 409 }
                    );
                }
            }

            // Insert Student
            const insertStudentRes = await client.query(
                `INSERT INTO students (user_id, roll_number, department, course, year, enrollment_status)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING *`,
                [
                    user.id,
                    studentData?.rollNumber || `TEMP-${Date.now()}`,
                    studentData?.department || 'General',
                    studentData?.course || 'Basic',
                    studentData?.year || 1,
                    'Prospective'
                ]
            );
            student = insertStudentRes.rows[0];
        }

        await client.query('COMMIT');

        // Generate tokens
        const userForToken = {
            _id: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
            canAccessDashboard: user.can_access_dashboard
        };

        const token = generateToken(userForToken);
        const refreshToken = generateRefreshToken(userForToken);

        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json({
            success: true,
            user: {
                ...userWithoutPassword,
                _id: user.id,
                canAccessDashboard: user.can_access_dashboard
            },
            student,
            token,
            refreshToken
        }, { status: 201 });

    } catch (error: any) {
        await client.query('ROLLBACK');
        console.error('Registration error:', error);

        return NextResponse.json(
            { error: 'Registration failed', details: error.message },
            { status: 500 }
        );
    } finally {
        client.release();
    }
}
