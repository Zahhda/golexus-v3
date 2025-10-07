import connectDB from '@/config/db'
import mongoose from 'mongoose'
import { NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'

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

export async function POST(request) {
    try {
        await connectDB()
        
        const { userId } = getAuth(request)
        
        if (!userId) {
            return NextResponse.json({ success: false, message: 'User not authenticated' })
        }

        const reviewData = await request.json()

        // Validate required fields
        if (!reviewData.hotelId || !reviewData.rating || !reviewData.title || !reviewData.comment) {
            return NextResponse.json({ success: false, message: 'Missing required fields' })
        }

        // Check if user already reviewed this hotel
        const existingReview = await Review.findOne({ 
            hotelId: reviewData.hotelId, 
            userId: userId 
        })

        if (existingReview) {
            return NextResponse.json({ 
                success: false, 
                message: 'You have already reviewed this hotel' 
            })
        }

        const review = new Review({
            ...reviewData,
            userId: userId,
            verified: true // Auto-verify for now
        })

        await review.save()

        console.log('Review created:', review._id)
        return NextResponse.json({ success: true, review })

    } catch (error) {
        console.error('Review creation error:', error)
        return NextResponse.json({ success: false, message: error.message })
    }
}
