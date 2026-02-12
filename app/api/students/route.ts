import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const course = searchParams.get('course');
        const year = searchParams.get('year');
        const blockId = searchParams.get('blockId');

        let query = `
            SELECT s.*, u.name, u.email, u.phone 
            FROM students s 
            JOIN users u ON s.user_id = u.id 
            WHERE 1=1
        `;
        const params: any[] = [];

        if (course) {
            params.push(course);
            query += ` AND s.course = $${params.length}`;
        }
        if (year) {
            params.push(parseInt(year));
            query += ` AND s.year = $${params.length}`;
        }
        if (blockId) {
            params.push(blockId);
            query += ` AND s.hostel_block_id = $${params.length}`;
        }

        query += ' ORDER BY s.created_at DESC';

        const result = await pool.query(query, params);

        // Map to expected frontend format
        const students = result.rows.map(s => ({
            ...s,
            _id: s.id,
            roomNumber: s.room_number,
            hostelBlockId: s.hostel_block_id
        }));

        return NextResponse.json(students);
    } catch (error: any) {
        console.error('Error fetching students:', error);
        return NextResponse.json(
            { error: 'Failed to fetch students', details: error.message },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    // Basic implementation for Postgres student creation
    try {
        const body = await request.json();
        const { user_id, roll_number, course, year, department, hostel_block_id, room_number } = body;

        const result = await pool.query(
            `INSERT INTO students (user_id, roll_number, course, year, department, hostel_block_id, room_number)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [user_id, roll_number, course, year, department, hostel_block_id, room_number]
        );

        return NextResponse.json(result.rows[0], { status: 201 });
    } catch (error: any) {
        console.error('Error creating student:', error);
        return NextResponse.json(
            { error: 'Failed to create student', details: error.message },
            { status: 500 }
        );
    }
}
