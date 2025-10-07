'use client'
import { useParams, useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { useState, useEffect } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DatePicker from "@/components/DatePicker";
import ReviewSection from "@/components/ReviewSection";
import { assets } from "@/assets/assets";
import axios from "axios";
import toast from "react-hot-toast";

// Ensure proper rendering
export const dynamic = 'auto';

const HotelDetail = () => {
    const params = useParams();
    const router = useRouter();
    const { user, createBooking, toggleWishlist, isInWishlist } = useAppContext();
    const [hotel, setHotel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedRoomType, setSelectedRoomType] = useState('');
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [bookedDates, setBookedDates] = useState([]);
    const [bookingData, setBookingData] = useState({
        checkInDate: '',
        checkOutDate: '',
        guests: 2,
        rooms: 1,
        guestInfo: {
            firstName: '',
            lastName: '',
            email: '',
            phone: ''
        },
        specialRequests: ''
    });

    useEffect(() => {
        if (params.slug) {
            fetchHotel();
        }
    }, [params.slug]);

    const fetchHotel = async () => {
        try {
            // Use the unified API endpoint that handles both ID and slug
            const { data } = await axios.get(`/api/hotel/${params.slug}`);
            if (data.success) {
                setHotel(data.hotel);
                // Fetch booked dates for this hotel
                fetchBookedDates(data.hotel._id);
            }
        } catch (error) {
            console.error('Error fetching hotel:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBookedDates = async (hotelId) => {
        try {
            const { data } = await axios.get(`/api/hotel/booked-dates?hotelId=${hotelId}`);
            if (data.success) {
                setBookedDates(data.bookedDates);
            }
        } catch (error) {
            console.error('Error fetching booked dates:', error);
        }
    };

    const handleBooking = () => {
        if (!user) {
            toast.error('Please sign in to make a booking');
            return;
        }

        // Enhanced validation
        if (!selectedRoomType) {
            toast.error('Please select a room type');
            return;
        }

        if (!bookingData.checkInDate) {
            toast.error('Please select a check-in date');
            return;
        }

        if (!bookingData.checkOutDate) {
            toast.error('Please select a check-out date');
            return;
        }

        // Validate guest information
        if (!bookingData.guestInfo.firstName.trim()) {
            toast.error('Please enter your first name');
            return;
        }

        if (!bookingData.guestInfo.lastName.trim()) {
            toast.error('Please enter your last name');
            return;
        }

        if (!bookingData.guestInfo.email.trim()) {
            toast.error('Please enter your email address');
            return;
        }

        if (!bookingData.guestInfo.phone.trim()) {
            toast.error('Please enter your phone number');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(bookingData.guestInfo.email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        // Validate dates
        const checkIn = new Date(bookingData.checkInDate);
        const checkOut = new Date(bookingData.checkOutDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (checkIn < today) {
            toast.error('Check-in date cannot be in the past');
            return;
        }

        if (checkOut <= checkIn) {
            toast.error('Check-out date must be after check-in date');
            return;
        }

        // Redirect to checkout page with booking data
        const params = new URLSearchParams({
            hotelId: hotel._id,
            roomType: selectedRoomType,
            checkIn: bookingData.checkInDate,
            checkOut: bookingData.checkOutDate,
            guests: bookingData.guests,
            rooms: bookingData.rooms,
            firstName: bookingData.guestInfo.firstName,
            lastName: bookingData.guestInfo.lastName,
            email: bookingData.guestInfo.email,
            phone: bookingData.guestInfo.phone,
            specialRequests: bookingData.specialRequests
        });

        router.push(`/checkout?${params.toString()}`);
    };


    if (loading) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading hotel details...</p>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    if (!hotel) {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Hotel Not Found</h2>
                        <p className="text-gray-600 mb-6">The hotel you're looking for doesn't exist.</p>
                        <a
                            href="/all-hotels"
                            className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                        >
                            Browse All Hotels
                        </a>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gray-50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Hotel Header */}
                    <div className="mb-8">
                        <div className="flex justify-between items-start">
                            <div className="flex-1">
                                <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">{hotel.name}</h1>
                                <div className="flex items-center gap-4 text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                        <span className="font-semibold">{hotel.rating}</span>
                                    </div>
                                    <span>•</span>
                                    <span>{hotel.location}</span>
                                    <span>•</span>
                                    <span className="capitalize">{hotel.category}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => toggleWishlist(hotel._id)}
                                className={`p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 ${
                                    isInWishlist(hotel._id) 
                                        ? 'bg-red-500 text-white shadow-red-500/25' 
                                        : 'bg-white text-gray-600 hover:text-red-500'
                                }`}
                            >
                                <Image
                                    className="h-6 w-6"
                                    src={assets.heart_icon}
                                    alt="wishlist"
                                    width={24}
                                    height={24}
                                />
                            </button>
                        </div>
                    </div>

                    {/* Image Gallery */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        {/* Main Image */}
                        <div className="lg:col-span-2">
                            <div className="relative h-96 lg:h-[500px] rounded-2xl overflow-hidden shadow-lg">
                                <Image
                                    src={hotel.images?.[selectedImageIndex] || hotel.images?.[0] || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop'}
                                    alt={hotel.name}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </div>

                        {/* Thumbnail Images */}
                        <div className="space-y-4">
                            {(hotel.images || []).slice(0, 4).map((image, index) => (
                                <div
                                    key={index}
                                    className={`relative h-24 lg:h-32 rounded-xl overflow-hidden shadow-lg cursor-pointer transition-all duration-300 ${
                                        selectedImageIndex === index ? 'ring-4 ring-yellow-500' : 'hover:scale-105'
                                    }`}
                                    onClick={() => setSelectedImageIndex(index)}
                                >
                                    <Image
                                        src={image || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop'}
                                        alt={`${hotel.name} ${index + 1}`}
                                        fill
                                        className="object-cover"
                                    />
                                    {selectedImageIndex === index && (
                                        <div className="absolute inset-0 bg-yellow-500/20 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Hotel Information */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Description */}
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Hotel</h2>
                                <p className="text-gray-700 leading-relaxed">{hotel.description}</p>
                            </div>

                            {/* Amenities */}
                            <div className="mb-8">
                                <h3 className="text-xl font-semibold mb-4">Amenities</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {hotel.amenities?.map((amenity, index) => {
                                        const getAmenityIcon = (amenityName) => {
                                            const iconClass = "w-6 h-6 text-yellow-600";
                                            switch(amenityName.toLowerCase()) {
                                                case 'free wifi':
                                                case 'wifi':
                                                case 'internet':
                                                case 'free internet':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg>;
                                                case 'pool':
                                                case 'swimming pool':
                                                case 'outdoor pool':
                                                case 'indoor pool':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
                                                case 'spa':
                                                case 'wellness':
                                                case 'spa services':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
                                                case 'gym':
                                                case 'fitness':
                                                case 'fitness center':
                                                case 'fitness room':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
                                                case 'restaurant':
                                                case 'dining':
                                                case 'fine dining':
                                                case 'on-site restaurant':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" /></svg>;
                                                case 'bar':
                                                case 'lounge':
                                                case 'cocktail bar':
                                                case 'rooftop bar':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
                                                case 'room service':
                                                case 'service':
                                                case '24/7 room service':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>;
                                                case 'concierge':
                                                case 'reception':
                                                case 'front desk':
                                                case '24/7 reception':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
                                                case 'valet parking':
                                                case 'parking':
                                                case 'free parking':
                                                case 'self parking':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>;
                                                case 'air conditioning':
                                                case 'ac':
                                                case 'climate control':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>;
                                                case 'breakfast':
                                                case 'free breakfast':
                                                case 'continental breakfast':
                                                case 'buffet breakfast':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" /></svg>;
                                                case 'business center':
                                                case 'business':
                                                case 'meeting rooms':
                                                case 'conference facilities':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
                                                case 'laundry':
                                                case 'laundry service':
                                                case 'dry cleaning':
                                                case 'self-service laundry':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
                                                case 'pet friendly':
                                                case 'pets allowed':
                                                case 'pet-friendly':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
                                                case 'airport shuttle':
                                                case 'shuttle':
                                                case 'airport transfer':
                                                case 'free shuttle':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>;
                                                case 'balcony':
                                                case 'terrace':
                                                case 'private balcony':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" /></svg>;
                                                case 'ocean view':
                                                case 'sea view':
                                                case 'mountain view':
                                                case 'city view':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
                                                case 'minibar':
                                                case 'mini bar':
                                                case 'refrigerator':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
                                                case 'safe':
                                                case 'in-room safe':
                                                case 'safety deposit box':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
                                                case 'tv':
                                                case 'flat screen tv':
                                                case 'cable tv':
                                                case 'smart tv':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
                                                case 'kitchenette':
                                                case 'kitchen':
                                                case 'full kitchen':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" /></svg>;
                                                case 'jacuzzi':
                                                case 'hot tub':
                                                case 'whirlpool':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
                                                case 'beach access':
                                                case 'beachfront':
                                                case 'private beach':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
                                                case 'golf course':
                                                case 'golf':
                                                case 'golf facilities':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
                                                case 'tennis court':
                                                case 'tennis':
                                                case 'sports facilities':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
                                                case 'kids club':
                                                case 'children\'s activities':
                                                case 'family friendly':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
                                                case 'smoking allowed':
                                                case 'non-smoking':
                                                case 'smoke-free':
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" /></svg>;
                                                default:
                                                    return <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
                                            }
                                        };
                                        return (
                                            <div key={index} className="flex items-center gap-3 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200 hover:shadow-md transition-all duration-200">
                                                <div className="flex-shrink-0">
                                                {getAmenityIcon(amenity)}
                                                </div>
                                                <span className="text-gray-800 font-medium text-sm">{amenity}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Room Types */}
                            <div>
                                <h3 className="text-xl font-semibold mb-4">Room Types</h3>
                                <div className="space-y-4">
                                    {hotel.roomTypes?.map((room, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-semibold text-gray-900">{room.type}</h4>
                                                    <p className="text-sm text-gray-600">Max {room.maxGuests} guests</p>
                                                    <p className="text-sm text-gray-600">{room.available} rooms available</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-2xl font-bold text-yellow-600">₹{room.price}</p>
                                                    <p className="text-sm text-gray-600">per night</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Reviews Section */}
                            <div className="mt-8">
                                <ReviewSection hotelId={hotel._id} />
                            </div>
                        </div>

                        {/* Booking Form */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-8 border border-gray-100">
                                <div className="text-center mb-6">
                                    <div className="text-3xl font-bold text-yellow-600 mb-2">
                                        ₹{selectedRoomType ? 
                                            hotel.roomTypes?.find(room => room.type === selectedRoomType)?.price || hotel.offerPrice || hotel.pricePerNight
                                            : hotel.offerPrice || hotel.pricePerNight
                                        }
                                    </div>
                                    <div className="text-gray-600">per night</div>
                                    {hotel.offerPrice && !selectedRoomType && (
                                        <div className="text-sm text-gray-500 line-through">
                                            ₹{hotel.pricePerNight}
                                        </div>
                                    )}
                                </div>

                                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                                    {/* Room Type Selection */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
                                        <select
                                            value={selectedRoomType}
                                            onChange={(e) => setSelectedRoomType(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                                        >
                                            <option value="">Select Room Type</option>
                                            {hotel.roomTypes?.map((room, index) => (
                                                <option key={index} value={room.type}>
                                                    {room.type} - ₹{room.price}/night
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Check-in Date */}
                                    <DatePicker
                                        label="Check-in Date"
                                        value={bookingData.checkInDate}
                                        onChange={(date) => setBookingData({...bookingData, checkInDate: date})}
                                        minDate={new Date().toISOString().split('T')[0]}
                                        unavailableDates={[]}
                                        bookedDates={bookedDates}
                                        placeholder="check-in date"
                                    />

                                    {/* Check-out Date */}
                                    <DatePicker
                                        label="Check-out Date"
                                        value={bookingData.checkOutDate}
                                        onChange={(date) => setBookingData({...bookingData, checkOutDate: date})}
                                        minDate={bookingData.checkInDate || new Date().toISOString().split('T')[0]}
                                        unavailableDates={[]}
                                        bookedDates={bookedDates}
                                        placeholder="check-out date"
                                    />

                                    {/* Guests */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
                                        <div className="flex items-center border border-gray-300 rounded-lg">
                                            <button
                                                type="button"
                                                onClick={() => setBookingData({...bookingData, guests: Math.max(1, bookingData.guests - 1)})}
                                                className="px-3 py-3 text-gray-600 hover:text-yellow-600 transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                                </svg>
                                            </button>
                                            <span className="flex-1 text-center font-medium">{bookingData.guests}</span>
                                            <button
                                                type="button"
                                                onClick={() => setBookingData({...bookingData, guests: Math.min(8, bookingData.guests + 1)})}
                                                className="px-3 py-3 text-gray-600 hover:text-yellow-600 transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Rooms */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Rooms</label>
                                        <div className="flex items-center border border-gray-300 rounded-lg">
                                            <button
                                                type="button"
                                                onClick={() => setBookingData({...bookingData, rooms: Math.max(1, bookingData.rooms - 1)})}
                                                className="px-3 py-3 text-gray-600 hover:text-yellow-600 transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                                </svg>
                                            </button>
                                            <span className="flex-1 text-center font-medium">{bookingData.rooms}</span>
                                            <button
                                                type="button"
                                                onClick={() => setBookingData({...bookingData, rooms: Math.min(5, bookingData.rooms + 1)})}
                                                className="px-3 py-3 text-gray-600 hover:text-yellow-600 transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Guest Information */}
                                    <div className="space-y-3">
                                        <h4 className="font-medium text-gray-900">Guest Information</h4>
                                        <input
                                            type="text"
                                            placeholder="First Name"
                                            value={bookingData.guestInfo.firstName}
                                            onChange={(e) => setBookingData({
                                                ...bookingData,
                                                guestInfo: {...bookingData.guestInfo, firstName: e.target.value}
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Last Name"
                                            value={bookingData.guestInfo.lastName}
                                            onChange={(e) => setBookingData({
                                                ...bookingData,
                                                guestInfo: {...bookingData.guestInfo, lastName: e.target.value}
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                                        />
                                        <input
                                            type="email"
                                            placeholder="Email"
                                            value={bookingData.guestInfo.email}
                                            onChange={(e) => setBookingData({
                                                ...bookingData,
                                                guestInfo: {...bookingData.guestInfo, email: e.target.value}
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                                        />
                                        <input
                                            type="tel"
                                            placeholder="Phone"
                                            value={bookingData.guestInfo.phone}
                                            onChange={(e) => setBookingData({
                                                ...bookingData,
                                                guestInfo: {...bookingData.guestInfo, phone: e.target.value}
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                                        />
                                    </div>

                                    {/* Special Requests */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Special Requests</label>
                                        <textarea
                                            placeholder="Any special requests?"
                                            value={bookingData.specialRequests}
                                            onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                                        />
                                    </div>

                                    {/* Booking Button */}
                                    <button 
                                        type="button"
                                        onClick={handleBooking}
                                        className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                                    >
                                        <span className="flex items-center justify-center gap-2">
                                            {user ? 'Book Now' : 'Sign In to Book'}
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                            </svg>
                                        </span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            <Footer />
        </>
    );
};

export default HotelDetail;
