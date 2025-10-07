import connectDB from '@/config/db'
import Hotel from '@/models/Product'
import { NextResponse } from 'next/server'

export async function GET(request) {
    try {
        console.log('Hotel list API called');
        await connectDB()
        console.log('Database connected successfully');

        const hotels = await Hotel.find({})
        console.log(`Found ${hotels.length} hotels`);
        
        return NextResponse.json({ 
            success: true, 
            hotels: hotels || [],
            count: hotels.length 
        })

    } catch (error) {
        console.error('Hotel list API error:', error);
        return NextResponse.json({ 
            success: false, 
            message: error.message,
            error: error.toString()
        }, { status: 500 })
    }
}
