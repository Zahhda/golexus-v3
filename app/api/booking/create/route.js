import connectDB from '@/config/db'
import Booking from '@/models/Booking'
import Hotel from '@/models/Product'
import { NextResponse } from 'next/server'

export async function POST(request) {
    try {
        await connectDB()

        const { 
            userId, 
            hotelId, 
            roomType, 
            checkIn, 
            checkOut, 
            guests, 
            rooms, 
            guestInfo, 
            specialRequests 
        } = await request.json()

        // Validate required fields
        if (!userId || !hotelId || !checkIn || !checkOut || !guests || !rooms) {
            return NextResponse.json({ 
                success: false, 
                message: 'Missing required booking information' 
            })
        }

        // Validate guest information
        if (!guestInfo?.firstName || !guestInfo?.lastName || !guestInfo?.email || !guestInfo?.phone) {
            return NextResponse.json({ 
                success: false, 
                message: 'Please provide complete guest information' 
            })
        }

        // Validate dates
        const checkInDate = new Date(checkIn)
        const checkOutDate = new Date(checkOut)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        if (checkInDate < today) {
            return NextResponse.json({ 
                success: false, 
                message: 'Check-in date cannot be in the past' 
            })
        }

        if (checkOutDate <= checkInDate) {
            return NextResponse.json({ 
                success: false, 
                message: 'Check-out date must be after check-in date' 
            })
        }

        // Get hotel details
        const hotel = await Hotel.findById(hotelId)
        if (!hotel) {
            return NextResponse.json({ 
                success: false, 
                message: 'Hotel not found' 
            })
        }

        // Calculate total amount with validation
        const totalNights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))
        if (totalNights <= 0) {
            return NextResponse.json({ 
                success: false, 
                message: 'Invalid date range' 
            })
        }

        const baseAmount = hotel.offerPrice * totalNights * rooms
        const totalAmount = Math.round(baseAmount)

        // Create booking with enhanced data
        const booking = new Booking({
            userId,
            hotelId,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            guests,
            rooms,
            roomType: roomType || 'Standard',
            guestInfo: {
                firstName: guestInfo.firstName.trim(),
                lastName: guestInfo.lastName.trim(),
                email: guestInfo.email.trim().toLowerCase(),
                phone: guestInfo.phone.trim()
            },
            specialRequests: specialRequests?.trim() || '',
            status: 'confirmed',
            paymentStatus: 'paid',
            amount: totalAmount
        })

        await booking.save()

        // Return enhanced booking response
        return NextResponse.json({ 
            success: true, 
            booking: {
                _id: booking._id,
                bookingReference: booking.bookingReference,
                hotel: {
                    _id: hotel._id,
                    name: hotel.name,
                    location: hotel.location
                },
                roomType: booking.roomType,
                checkIn: booking.checkIn,
                checkOut: booking.checkOut,
                guests,
                rooms,
                amount: totalAmount,
                status: booking.status,
                paymentStatus: booking.paymentStatus,
                guestInfo: booking.guestInfo,
                specialRequests: booking.specialRequests,
                createdAt: booking.createdAt
            },
            bookingId: booking._id,
            message: 'Booking confirmed successfully!'
        })

    } catch (error) {
        console.error('Booking creation error:', error)
        return NextResponse.json({ 
            success: false, 
            message: 'Failed to create booking. Please try again.' 
        })
    }
}
