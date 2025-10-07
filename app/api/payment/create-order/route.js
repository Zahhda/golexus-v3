import connectDB from '@/config/db';
import Razorpay from 'razorpay';
import { NextResponse } from 'next/server';

// Initialize Razorpay with test credentials
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret_key'
});

export async function POST(request) {
  try {
    const { amount, currency = 'INR', hotelId, bookingData } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ 
        success: false, 
        message: 'Invalid amount' 
      });
    }

    if (!hotelId || !bookingData) {
      return NextResponse.json({ 
        success: false, 
        message: 'Missing booking information' 
      });
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: amount, // Amount in paise
      currency: currency,
      receipt: `booking_${Date.now()}`,
      notes: {
        hotelId: hotelId,
        bookingData: JSON.stringify(bookingData)
      }
    });

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      },
      message: 'Order created successfully'
    });

  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to create payment order' 
    });
  }
}
