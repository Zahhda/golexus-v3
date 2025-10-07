import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    hotelId: { type: String, required: true, ref: "hotel" },
    userId: { type: String, required: true, ref: "user" },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    comment: { type: String, required: true },
    verified: { type: Boolean, default: false },
    helpful: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
    images: { type: Array, default: [] }
});

const Review = mongoose.models.review || mongoose.model('review', reviewSchema);

export default Review;
