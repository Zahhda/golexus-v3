'use client'
import HotelCard from "@/components/HotelCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SidebarFilter from "@/components/SidebarFilter";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useAppContext } from "@/context/AppContext";
import { useState, useEffect, useMemo, useCallback } from "react";

// Ensure proper rendering
export const dynamic = 'auto';

const AllHotels = () => {
  const { hotels } = useAppContext();
  const [filters, setFilters] = useState({
    category: '',
    priceRange: [0, 50000],
    rating: '',
    location: '',
    amenities: [],
    roomTypes: []
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [filteredHotels, setFilteredHotels] = useState([]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const location = urlParams.get('location');
    const checkIn = urlParams.get('checkIn');
    const checkOut = urlParams.get('checkOut');
    const guests = urlParams.get('guests');
    const rooms = urlParams.get('rooms');

    if (location) {
      setFilters(prev => ({ ...prev, location }));
    }
  }, []);

  // Real-time filtering with debouncing
  const filterHotels = useCallback(() => {
    setIsFiltering(true);
    
    // Simulate a small delay for smooth UX
    setTimeout(() => {
      const filtered = hotels.filter(hotel => {
        // Category filter
        if (filters.category && !hotel.category.toLowerCase().includes(filters.category.toLowerCase())) {
          return false;
        }

        // Location filter
        if (filters.location && 
            !hotel.location.toLowerCase().includes(filters.location.toLowerCase()) && 
            !hotel.city.toLowerCase().includes(filters.location.toLowerCase()) &&
            !hotel.country.toLowerCase().includes(filters.location.toLowerCase())) {
          return false;
        }

        // Rating filter
        if (filters.rating && hotel.rating < parseFloat(filters.rating)) {
          return false;
        }

        // Price range filter
        if (filters.priceRange && filters.priceRange.length === 2) {
          const [minPrice, maxPrice] = filters.priceRange;
          const hotelPrice = hotel.offerPrice || hotel.pricePerNight;
          if (hotelPrice < minPrice || hotelPrice > maxPrice) {
            return false;
          }
        }

        // Amenities filter
        if (filters.amenities && filters.amenities.length > 0) {
          const hasAllAmenities = filters.amenities.every(amenity => 
            hotel.amenities && hotel.amenities.some(hotelAmenity => 
              hotelAmenity.toLowerCase().includes(amenity.toLowerCase())
            )
          );
          if (!hasAllAmenities) {
            return false;
          }
        }

        // Room types filter
        if (filters.roomTypes && filters.roomTypes.length > 0) {
          const hasMatchingRoomType = hotel.roomTypes && hotel.roomTypes.some(room => 
            filters.roomTypes.some(filterRoomType => 
              room.type.toLowerCase().includes(filterRoomType.toLowerCase())
            )
          );
          if (!hasMatchingRoomType) {
            return false;
          }
        }

        return true;
      });
      
      setFilteredHotels(filtered);
      setIsFiltering(false);
    }, 300); // 300ms delay for smooth UX
  }, [hotels, filters]);

  // Apply filtering whenever filters change
  useEffect(() => {
    filterHotels();
  }, [filterHotels]);

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  return (
    <>
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-2">All Hotels</h1>
                <p className="text-lg text-gray-600">
                  {isFiltering ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-500"></div>
                      Filtering hotels...
                    </span>
                  ) : (
                    `${filteredHotels.length} hotels found`
                  )}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-xl transition-all duration-300"
                >
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </button>
                <button
                  onClick={() => handleApplyFilters(filters)}
                  className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Sidebar Filter */}
          {showFilters && (
            <div className="lg:hidden mb-6">
              <SidebarFilter 
                filters={filters}
                setFilters={setFilters}
                onApplyFilters={handleApplyFilters}
              />
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filter - Desktop */}
            <div className="hidden lg:block">
              <SidebarFilter 
                filters={filters}
                setFilters={setFilters}
                onApplyFilters={handleApplyFilters}
              />
            </div>

            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-6">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 bg-white px-4 py-3 rounded-xl shadow-md border border-gray-200"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span className="font-medium">Filters</span>
              </button>
            </div>

            {/* Mobile Sidebar Filter */}
            {showFilters && (
              <div className="lg:hidden mb-6">
                <SidebarFilter 
                  filters={filters}
                  setFilters={setFilters}
                  onApplyFilters={handleApplyFilters}
                />
              </div>
            )}

            {/* Hotel Grid */}
            <div className="flex-1">
              {isFiltering ? (
                <div className="text-center py-20">
                  <LoadingSpinner size="large" text="Filtering hotels..." />
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                    <span>Price: ₹{filters.priceRange[0]} - ₹{filters.priceRange[1]}</span>
                    {filters.rating && <span>• Rating: {filters.rating}+ stars</span>}
                    {filters.location && <span>• Location: {filters.location}</span>}
                  </div>
                </div>
              ) : filteredHotels.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">🏨</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No hotels found</h3>
                  <p className="text-gray-600 mb-6">Try adjusting your filters or search criteria</p>
                  <button
                    onClick={() => setFilters({ 
                      category: '', 
                      priceRange: [0, 50000], 
                      rating: '', 
                      location: '',
                      amenities: [],
                      roomTypes: []
                    })}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
                  {filteredHotels.map((hotel, index) => (
                    <div 
                      key={index} 
                      className="transform transition-all duration-300 ease-in-out hover:scale-105 h-full"
                      style={{
                        animationDelay: `${index * 0.1}s`,
                        animation: 'fadeInUp 0.6s ease-out forwards'
                      }}
                    >
                      <HotelCard hotel={hotel} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default AllHotels;