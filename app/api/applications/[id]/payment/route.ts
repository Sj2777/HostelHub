import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// PATCH /api/applications/[id]/payment - Mark application payment as completed
export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const client = await pool.connect();
    try {
        const { id } = await context.params;
        const body = await request.json();
        const { transactionId, amount } = body;

        if (!transactionId || !amount) {
            return NextResponse.json(
                { error: 'Transaction ID and amount are required' },
                { status: 400 }
            );
        }

        await client.query('BEGIN');

        // Update payment status
        const result = await client.query(
            `UPDATE hostel_applications 
             SET payment_status = 'Paid', 
                 payment_date = NOW(), 
                 payment_amount = $1, 
                 transaction_id = $2
             WHERE id = $3 AND status = 'Accepted'
             RETURNING *`,
            [amount, transactionId, id]
        );

        if (result.rowCount === 0) {
            await client.query('ROLLBACK');
            return NextResponse.json(
                { error: 'Application not found or not in accepted status' },
                { status: 404 }
            );
        }

        const application = result.rows[0];

        // Update student enrollment status to 'Enrolled' once payment is done
        await client.query(
            `UPDATE students 
             SET enrollment_status = 'Enrolled', updated_at = NOW()
             WHERE id = $1`,
            [application.student_id]
        );

        await client.query('COMMIT');

        return NextResponse.json({
            success: true,
            message: 'Payment confirmed successfully',
            data: {
                ...application,
                _id: application.id,
                paymentStatus: application.payment_status,
                paymentDate: application.payment_date,
                paymentAmount: application.payment_amount,
                transactionId: application.transaction_id
            }
        });

    } catch (error: any) {
        await client.query('ROLLBACK');
        console.error('Error confirming payment:', error);
        return NextResponse.json(
            { error: 'Failed to confirm payment', details: error.message },
            { status: 500 }
        );
    } finally {
        client.release();
    }
}
