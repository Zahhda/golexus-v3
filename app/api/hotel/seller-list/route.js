import connectDB from '@/config/db'
import Hotel from '@/models/Product'
import { NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'

export async function GET(request) {
    try {
        await connectDB()
        
        const { userId } = getAuth(request)
        
        if (!userId) {
            return NextResponse.json({ success: false, message: 'User not authenticated' })
        }
        
        // Find hotels managed by this user
        const hotels = await Hotel.find({ userId: userId })
        
        // Debug logging
        console.log('Seller List API - User ID:', userId)
        console.log('Seller List API - Hotels found:', hotels.length)
        console.log('Seller List API - First hotel:', hotels[0])
        
        // If no hotels found for this user, let's check if there are any hotels at all
        if (hotels.length === 0) {
            const allHotels = await Hotel.find({})
            console.log('Seller List API - Total hotels in DB:', allHotels.length)
            console.log('Seller List API - Sample hotel userId:', allHotels[0]?.userId)
        }
        
        return NextResponse.json({ success: true, hotels })

    } catch (error) {
        console.error('Seller List API Error:', error)
        return NextResponse.json({ success: false, message: error.message })
    }
}
