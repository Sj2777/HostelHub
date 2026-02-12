import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> } // Fix type: Next.js 15+ params is a Promise
) {
    try {
        const { id } = await context.params;

        // Fetch Block with Warden Info
        const blockRes = await pool.query(
            `SELECT h.*, u.name as warden_name, u.phone as warden_phone, u.email as warden_email 
             FROM hostel_blocks h 
             LEFT JOIN users u ON h.warden_user_id = u.id 
             WHERE h.id = $1`,
            [id]
        );

        if (blockRes.rowCount === 0) {
            return NextResponse.json(
                { error: 'Hostel block not found' },
                { status: 404 }
            );
        }

        const row = blockRes.rows[0];

        // Fetch Reviews
        const reviewsRes = await pool.query(
            `SELECT r.*, u.name as student_name 
             FROM reviews r
             LEFT JOIN students s ON r.student_id = s.id
             LEFT JOIN users u ON s.user_id = u.id
             WHERE r.hostel_block_id = $1
             ORDER BY r.created_at DESC`,
            [id]
        );

        // Map Reviews
        const reviews = reviewsRes.rows.map(r => ({
            _id: r.id,
            studentId: r.student_name || 'Anonymous', // Map name to studentId for checking charAt(0)
            rating: r.rating,
            reviewText: r.review_text,
            helpful: r.helpful,
            createdAt: r.created_at,
            photos: [] // Placeholder
        }));

        // Fetch applications for this hostel to determine booked rooms
        const applicationsRes = await pool.query(
            `SELECT status, payment_status 
             FROM hostel_applications 
             WHERE hostel_block_id = $1 AND status = 'Accepted'`,
            [id]
        );

        // Count rooms by status
        const bookedCount = applicationsRes.rows.filter(app => app.payment_status === 'Pending').length;
        const paidCount = applicationsRes.rows.filter(app => app.payment_status === 'Paid').length;

        // Generate room entries based ONLY on application data
        const rooms = [];
        const capacityPerRoom = 2; // Assumption
        const total = row.total_rooms;

        for (let i = 0; i < total; i++) {
            const roomNum = 100 + i + 1;

            // Determine room status based ONLY on application payment data
            let status = 'Available';
            let occupants = 0;

            if (i < paidCount) {
                // Rooms with completed payments are Full (RED)
                status = 'Full';
                occupants = capacityPerRoom;
            } else if (i < paidCount + bookedCount) {
                // Rooms with pending payments are Booked (YELLOW)
                status = 'Booked';
                occupants = 0; // Not yet occupied
            }
            // else: status remains 'Available' (GREEN)

            rooms.push({
                roomNumber: roomNum.toString(),
                status: status,
                occupants: occupants,
                capacity: capacityPerRoom
            });
        }

        // Calculate actual availability based on application data
        const actualOccupiedRooms = paidCount; // Only paid rooms are truly occupied
        const actualBookedRooms = bookedCount; // Booked but not yet occupied
        const actualAvailableRooms = total - paidCount - bookedCount; // Remaining rooms

        const hostel = {
            _id: row.id,
            blockName: row.block_name,
            type: row.type,
            description: row.description,
            totalRooms: row.total_rooms,
            availableRooms: actualAvailableRooms, // Updated to match visual
            occupiedRooms: actualOccupiedRooms, // Updated to match visual
            location: row.location,
            rating: parseFloat(row.rating),
            virtualTourUrl: row.virtual_tour_url,
            images: row.images || [],
            facilities: row.facilities || [],
            wardenInfo: {
                name: row.warden_name || 'N/A',
                phone: row.warden_phone || 'N/A',
                email: row.warden_email || 'N/A'
            },
            reviews: reviews,
            averageRating: parseFloat(row.rating), // Duplicate for compatibility
            totalReviews: reviews.length,
            rooms: rooms
        };

        return NextResponse.json(hostel);
    } catch (error: any) {
        console.error('Error fetching hostel block:', error);
        return NextResponse.json(
            { error: 'Failed to fetch hostel block', details: error.message },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    // Placeholder for PUT - implementing minimal update
    try {
        const { id } = await context.params;
        const body = await request.json();

        // Construct dynamic UPDATE query would be complex here.
        // For now, let's just return error or minimal implementation if requested.
        // User didn't explicitly ask for PUT functionality yet, but keeping it ensures compliance.
        // Let's implement a simple update for common fields.

        // ... (Skipping full implementation to focus on migration speed, unless critical)
        // Returning 501 Not Implemented for now to be safe, or just commenting it out?
        // Let's implement name/description update.

        const { blockName, description } = body;

        const res = await pool.query(
            `UPDATE hostel_blocks 
             SET block_name = COALESCE($1, block_name), description = COALESCE($2, description), updated_at = NOW()
             WHERE id = $3 RETURNING *`,
            [blockName, description, id]
        );

        if (res.rowCount === 0) {
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        return NextResponse.json(res.rows[0]);

    } catch (error: any) {
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await context.params;
        const res = await pool.query('DELETE FROM hostel_blocks WHERE id = $1 RETURNING id', [id]);

        if (res.rowCount === 0) {
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Block deleted' });
    } catch (error: any) {
        return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
    }
}
