import connectDB from '@/config/db';
import Razorpay from 'razorpay';
import Booking from '@/models/Booking';
import Hotel from '@/models/Product';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

// Initialize Razorpay with test credentials
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret_key'
});

export async function POST(request) {
  try {
    await connectDB();

    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature, 
      orderId 
    } = await request.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ 
        success: false, 
        message: 'Missing payment verification data' 
      });
    }

    // Verify the payment signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret_key')
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return NextResponse.json({ 
        success: false, 
        message: 'Payment verification failed' 
      });
    }

    // Get order details from Razorpay
    const order = await razorpay.orders.fetch(orderId);
    const bookingData = JSON.parse(order.notes.bookingData);
    const hotelId = order.notes.hotelId;

    // Get hotel details
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return NextResponse.json({ 
        success: false, 
        message: 'Hotel not found' 
      });
    }

    // Create booking
    const booking = new Booking({
      userId: bookingData.guestInfo.email, // Using email as userId for now
      hotelId: hotelId,
      checkIn: new Date(bookingData.checkInDate),
      checkOut: new Date(bookingData.checkOutDate),
      guests: bookingData.guests,
      rooms: bookingData.rooms,
      roomType: bookingData.roomType,
      guestInfo: {
        firstName: bookingData.guestInfo.firstName.trim(),
        lastName: bookingData.guestInfo.lastName.trim(),
        email: bookingData.guestInfo.email.trim().toLowerCase(),
        phone: bookingData.guestInfo.phone.trim()
      },
      specialRequests: bookingData.specialRequests?.trim() || '',
      status: 'confirmed',
      paymentStatus: 'paid',
      amount: bookingData.amount,
      paymentId: razorpay_payment_id
    });

    await booking.save();

    // Update room availability
    const selectedRoom = hotel.roomTypes.find(room => room.type === bookingData.roomType);
    if (selectedRoom) {
      selectedRoom.available -= bookingData.rooms;
      await hotel.save();
    }

    return NextResponse.json({
      success: true,
      booking: {
        _id: booking._id,
        bookingReference: booking.bookingReference,
        paymentId: razorpay_payment_id,
        amount: booking.amount,
        status: booking.status,
        paymentStatus: booking.paymentStatus
      },
      message: 'Payment verified and booking confirmed successfully!'
    });

  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Payment verification failed' 
    });
  }
}
