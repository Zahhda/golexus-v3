import connectDB from '@/config/db'
import mongoose from 'mongoose'
import { NextResponse } from 'next/server'

// Define the Review schema inline to avoid import issues
const reviewSchema = new mongoose.Schema({
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'hotel', required: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    userImage: { type: String },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    comment: { type: String, trim: true, maxlength: 500 },
    date: { type: Date, default: Date.now },
    isVerifiedStay: { type: Boolean, default: false }
});

const Review = mongoose.models.review || mongoose.model('review', reviewSchema);

export async function GET(request) {
    try {
        await connectDB()
        
        const { searchParams } = new URL(request.url)
        const hotelId = searchParams.get('hotelId')
        const limit = parseInt(searchParams.get('limit')) || 10
        const page = parseInt(searchParams.get('page')) || 1
        const skip = (page - 1) * limit

        if (!hotelId) {
            return NextResponse.json({ success: false, message: 'Hotel ID is required' })
        }

        const reviews = await Review.find({ hotelId })
            .sort({ date: -1 })
            .skip(skip)
            .limit(limit)

        const totalReviews = await Review.countDocuments({ hotelId })
        const averageRating = await Review.aggregate([
            { $match: { hotelId } },
            { $group: { _id: null, avgRating: { $avg: '$rating' } } }
        ])

        return NextResponse.json({ 
            success: true, 
            reviews,
            totalReviews,
            averageRating: averageRating[0]?.avgRating || 0,
            currentPage: page,
            totalPages: Math.ceil(totalReviews / limit)
        })

    } catch (error) {
        console.error('Review fetch error:', error)
        return NextResponse.json({ success: false, message: error.message })
    }
}
