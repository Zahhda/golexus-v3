import React, { memo, useCallback } from 'react'
import { assets } from '@/assets/assets'
import Image from 'next/image';
import { useAppContext } from '@/context/AppContext';

const HotelCard = memo(({ hotel }) => {
    const { currency, router, toggleWishlist, isInWishlist } = useAppContext()

    const scrollTo = useCallback((x, y) => {
        window.scrollTo(x, y);
    }, []);

    const createSlug = useCallback((name) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
            .replace(/\s+/g, '-') // Replace spaces with hyphens
            .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
            .trim();
    }, []);

    const handleCardClick = useCallback(() => {
        router.push('/hotel/' + createSlug(hotel.name));
        scrollTo(0, 0);
    }, [router, hotel.name, createSlug, scrollTo]);

    const handleWishlistClick = useCallback((e) => {
        e.stopPropagation();
        toggleWishlist(hotel._id);
    }, [toggleWishlist, hotel._id]);

    // Calculate discount percentage
    const discountPercentage = hotel.offerPrice && hotel.pricePerNight 
        ? Math.round(((hotel.pricePerNight - hotel.offerPrice) / hotel.pricePerNight) * 100)
        : 0;

    return (
        <div
            onClick={handleCardClick}
            className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer overflow-hidden h-full flex flex-col border border-gray-100"
        >
            {/* Image Container */}
            <div className="relative h-64 overflow-hidden">
                <Image
                    src={hotel.images?.[0] || hotel.imgSrc || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop&q=80&auto=format'}
                    alt={hotel.name}
                    className="group-hover:scale-105 transition-transform duration-500 object-cover w-full h-full"
                    width={400}
                    height={256}
                    quality={85}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                />
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                
                {/* Rating Badge - Top Right */}
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-xl flex items-center gap-1 shadow-lg">
                    <div className="flex">
                        {[...Array(5)].map((_, i) => (
                            <Image
                                key={i}
                                className="h-3 w-3"
                                src={i < Math.floor(hotel.rating) ? assets.star_icon : assets.star_dull_icon}
                                alt="star"
                                width={12}
                                height={12}
                            />
                        ))}
                    </div>
                    <span className="text-sm font-bold text-gray-800 ml-1">{hotel.rating}</span>
                </div>

                {/* Wishlist Button - Top Left */}
                <button 
                    className={`absolute top-4 left-4 p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110 backdrop-blur-sm ${
                        isInWishlist(hotel._id) 
                            ? 'bg-red-500/90 text-white shadow-red-500/25' 
                            : 'bg-white/90 hover:bg-white text-gray-600 hover:text-red-500'
                    }`}
                    onClick={handleWishlistClick}
                >
                    <Image
                        className="h-4 w-4"
                        src={assets.heart_icon}
                        alt="wishlist"
                        width={16}
                        height={16}
                    />
                </button>
            </div>

            {/* Content Section */}
            <div className="p-6 flex-1 flex flex-col">
                {/* Hotel Name */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors">
                    {hotel.name}
                </h3>
                
                {/* Location */}
                <div className="flex items-center mb-4 text-gray-600">
                    <div className="flex-shrink-0 w-4 h-4 mr-2 text-amber-500">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <span className="line-clamp-1 text-sm font-medium">{hotel.location}</span>
                </div>
                
                {/* Rating Section */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <Image
                                    key={i}
                                    className="h-4 w-4"
                                    src={i < Math.floor(hotel.rating) ? assets.star_icon : assets.star_dull_icon}
                                    alt="star"
                                    width={16}
                                    height={16}
                                />
                            ))}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-lg font-bold text-gray-800">{hotel.rating}</span>
                            <span className="text-xs text-gray-500">
                                {hotel.rating >= 4.5 ? 'Excellent' : 
                                 hotel.rating >= 4 ? 'Very Good' : 
                                 hotel.rating >= 3.5 ? 'Good' : 
                                 hotel.rating >= 3 ? 'Average' : 'Below Average'}
                            </span>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-xs text-gray-400">No reviews yet</span>
                    </div>
                </div>
                
                {/* Price Section */}
                <div className="flex items-center justify-between mb-6 mt-auto">
                    <div className="flex flex-col">
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-gray-900">{currency}{hotel.offerPrice || hotel.pricePerNight}</span>
                            {hotel.offerPrice && hotel.pricePerNight && (
                                <span className="text-lg text-gray-400 line-through">{currency}{hotel.pricePerNight}</span>
                            )}
                        </div>
                        <span className="text-sm text-gray-500 font-medium">per night</span>
                    </div>
                    {discountPercentage > 0 && (
                        <div className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                            Save {discountPercentage}%
                        </div>
                    )}
                </div>
                
                {/* Book Now Button */}
                <button className="w-full bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-600 hover:via-yellow-600 hover:to-orange-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl group-hover:shadow-2xl">
                    <span className="flex items-center justify-center gap-2">
                        Book Now
                        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                    </span>
                </button>
            </div>
        </div>
    )
});

HotelCard.displayName = 'HotelCard';

export default HotelCard;