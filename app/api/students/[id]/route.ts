import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Query PostgreSQL for student data joined with user data
        const result = await pool.query(
            `SELECT s.*, u.name, u.email, u.phone, u.can_access_dashboard 
             FROM students s 
             JOIN users u ON s.user_id = u.id 
             WHERE s.id = $1`,
            [id]
        );

        const student = result.rows[0];

        if (!student) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            );
        }

        // Map snake_case to camelCase for frontend compatibility
        const formattedStudent = {
            ...student,
            _id: student.id,
            roomNumber: student.room_number,
            hostelBlockId: student.hostel_block_id,
            canAccessDashboard: student.can_access_dashboard,
            enrollmentStatus: student.enrollment_status,
            // Add a mock feeStatus since it's used in the dashboard
            feeStatus: {
                isPaid: student.enrollment_status === 'Active' || student.enrollment_status === 'Enrolled',
                amount: 45000,
                dueDate: '2026-03-01'
            },
            // Mock roommates for now as we don't have a roommates table/link yet
            roommateIds: []
        };

        return NextResponse.json(formattedStudent);
    } catch (error: any) {
        console.error('Error fetching student:', error);
        return NextResponse.json(
            { error: 'Failed to fetch student', details: error.message },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    // Implement PUT similarly with pool.query if needed, 
    // but focusing on GET first to solve the display issue.
    return NextResponse.json({ message: 'Update not yet implemented for Postgres' }, { status: 501 });
}
