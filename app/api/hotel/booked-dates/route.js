import connectDB from '@/config/db';
import mongoose from 'mongoose';
import { NextResponse } from 'next/server';

// Define the Booking schema inline to avoid import issues
const bookingSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'hotel', required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    rooms: { type: Number, required: true, min: 1 },
    roomType: { type: String },
    guestInfo: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true }
    },
    specialRequests: { type: String },
    status: { 
        type: String, 
        enum: ['pending', 'confirmed', 'cancelled', 'completed'], 
        default: 'pending' 
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    paymentStatus: { 
        type: String, 
        enum: ['pending', 'paid', 'failed', 'refunded'], 
        default: 'pending' 
    },
    paymentId: { type: String },
    bookingReference: { type: String, unique: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const Booking = mongoose.models.booking || mongoose.model('booking', bookingSchema);

export async function GET(request) {
    try {
        console.log('Booked dates API called');
        await connectDB();
        console.log('Database connected for booked dates');
        
        const { searchParams } = new URL(request.url);
        const hotelId = searchParams.get('hotelId');

        if (!hotelId) {
            return NextResponse.json({ success: false, message: 'Hotel ID is required' }, { status: 400 });
        }

        console.log('Fetching bookings for hotel:', hotelId);

        // Find all confirmed bookings for this hotel
        const bookings = await Booking.find({
            hotelId: hotelId,
            status: 'confirmed'
        }).select('checkIn checkOut');

        console.log(`Found ${bookings.length} bookings for hotel ${hotelId}`);

        // Generate array of booked dates
        const bookedDates = [];
        
        bookings.forEach(booking => {
            const checkIn = new Date(booking.checkIn);
            const checkOut = new Date(booking.checkOut);
            
            // Add all dates between check-in and check-out (excluding check-out date)
            const currentDate = new Date(checkIn);
            while (currentDate < checkOut) {
                bookedDates.push(currentDate.toISOString().split('T')[0]);
                currentDate.setDate(currentDate.getDate() + 1);
            }
        });

        // Remove duplicates
        const uniqueBookedDates = [...new Set(bookedDates)];

        console.log(`Generated ${uniqueBookedDates.length} booked dates`);

        return NextResponse.json({
            success: true,
            bookedDates: uniqueBookedDates
        });

    } catch (error) {
        console.error('Error fetching booked dates:', error);
        return NextResponse.json({ 
            success: false, 
            message: error.message,
            error: error.toString()
        }, { status: 500 });
    }
}
