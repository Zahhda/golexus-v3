import connectDB from '@/config/db'
import Hotel from '@/models/Product'
import { NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'

export async function POST(request) {
    try {

        await connectDB()

        const { userId } = getAuth(request)
        
        if (!userId) {
            return NextResponse.json({ success: false, message: 'User not authenticated' })
        }

        const hotelData = await request.json()

        // Validate required fields
        if (!hotelData.name || !hotelData.location) {
            return NextResponse.json({ success: false, message: 'Missing required fields' })
        }

        const hotel = new Hotel({
            ...hotelData,
            userId: userId, // Use authenticated user ID
            images: hotelData.images && hotelData.images.length > 0 ? hotelData.images : ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop']
        })

        await hotel.save()

        console.log('Hotel created with userId:', userId)
        return NextResponse.json({ success: true, hotel })

    } catch (error) {
        console.error('Hotel creation error:', error)
        return NextResponse.json({ success: false, message: error.message })
    }
}
