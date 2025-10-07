import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
    userId: { type: String, required: true }, // Clerk user ID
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
    paymentId: { type: String }, // Razorpay payment ID
    bookingReference: { type: String, unique: true }, // Unique booking reference
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Generate unique booking reference before saving
bookingSchema.pre('save', async function(next) {
    if (!this.bookingReference) {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        this.bookingReference = `BL${timestamp}${random}`.toUpperCase();
    }
    this.updatedAt = new Date();
    next();
});

// Index for efficient queries
bookingSchema.index({ userId: 1 });
bookingSchema.index({ hotelId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ checkIn: 1, checkOut: 1 });

const Booking = mongoose.models.booking || mongoose.model('booking', bookingSchema);

export default Booking;
