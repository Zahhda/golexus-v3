'use client'
import React, { useState } from 'react';

const SidebarFilter = ({ filters, setFilters, onApplyFilters }) => {
  const [priceRange, setPriceRange] = useState(filters.priceRange || [0, 50000]);
  const [amenities, setAmenities] = useState(filters.amenities || []);
  const [roomTypes, setRoomTypes] = useState(filters.roomTypes || []);

  const amenityOptions = [
    'Free WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Room Service',
    'Concierge', 'Valet Parking', 'Business Center', 'Pet Friendly', 'Airport Shuttle'
  ];

  const roomTypeOptions = [
    'Standard Room', 'Deluxe Room', 'Suite', 'Presidential Suite', 'Family Room'
  ];

  const handleAmenityToggle = (amenity) => {
    const newAmenities = amenities.includes(amenity) 
      ? amenities.filter(a => a !== amenity)
      : [...amenities, amenity];
    setAmenities(newAmenities);
    
    // Real-time filter update
    const newFilters = {
      ...filters,
      amenities: newAmenities
    };
    setFilters(newFilters);
  };

  const handleRoomTypeToggle = (roomType) => {
    const newRoomTypes = roomTypes.includes(roomType) 
      ? roomTypes.filter(r => r !== roomType)
      : [...roomTypes, roomType];
    setRoomTypes(newRoomTypes);
    
    // Real-time filter update
    const newFilters = {
      ...filters,
      roomTypes: newRoomTypes
    };
    setFilters(newFilters);
  };

  const handlePriceRangeChange = (newPriceRange) => {
    setPriceRange(newPriceRange);
    
    // Real-time filter update
    const newFilters = {
      ...filters,
      priceRange: newPriceRange
    };
    setFilters(newFilters);
  };

  const handleRatingChange = (rating) => {
    const newFilters = {
      ...filters,
      rating: rating
    };
    setFilters(newFilters);
  };

  const handleApplyFilters = () => {
    const newFilters = {
      ...filters,
      priceRange: priceRange,
      amenities: amenities,
      roomTypes: roomTypes
    };
    onApplyFilters(newFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      category: '',
      priceRange: [0, 50000],
      rating: '',
      location: '',
      amenities: [],
      roomTypes: []
    };
    setFilters(clearedFilters);
    setPriceRange([0, 50000]);
    setAmenities([]);
    setRoomTypes([]);
  };

  return (
    <div className="w-full lg:w-80 bg-white rounded-2xl shadow-lg p-6 h-fit sticky top-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Filters</h3>
        <button
          onClick={handleClearFilters}
          className="text-sm text-yellow-600 hover:text-yellow-700 font-medium"
        >
          Clear All
        </button>
      </div>

      {/* Price Range */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Price Range</h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span className="bg-yellow-100 px-2 py-1 rounded">₹{priceRange[0]}</span>
            <span className="text-gray-400">to</span>
            <span className="bg-yellow-100 px-2 py-1 rounded">₹{priceRange[1]}</span>
          </div>
          <input
            type="range"
            min="0"
            max="50000"
            value={priceRange[1]}
            onChange={(e) => handlePriceRangeChange([priceRange[0], parseInt(e.target.value)])}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #fbbf24 0%, #fbbf24 ${(priceRange[0] / 50000) * 100}%, #e5e7eb ${(priceRange[0] / 50000) * 100}%, #e5e7eb ${(priceRange[1] / 50000) * 100}%, #fbbf24 ${(priceRange[1] / 50000) * 100}%, #fbbf24 100%)`
            }}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>₹0</span>
            <span>₹50,000</span>
          </div>
        </div>
      </div>

      {/* Star Rating */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Star Rating</h4>
        <div className="space-y-3">
          {[5, 4, 3, 2, 1].map(rating => (
            <label key={rating} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={rating}
                checked={filters.rating === rating.toString()}
                onChange={(e) => handleRatingChange(e.target.value)}
                className="w-4 h-4 text-yellow-500 border-gray-300 focus:ring-yellow-500"
              />
              <div className="flex items-center ml-3">
                {[...Array(rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="ml-2 text-sm text-gray-700">{rating} stars</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Amenities</h4>
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {amenityOptions.map(amenity => (
            <label key={amenity} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={amenities.includes(amenity)}
                onChange={() => handleAmenityToggle(amenity)}
                className="w-4 h-4 text-yellow-500 border-gray-300 rounded focus:ring-yellow-500"
              />
              <span className="ml-3 text-sm text-gray-700">{amenity}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Room Types */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-gray-800 mb-4">Room Types</h4>
        <div className="space-y-3">
          {roomTypeOptions.map(roomType => (
            <label key={roomType} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={roomTypes.includes(roomType)}
                onChange={() => handleRoomTypeToggle(roomType)}
                className="w-4 h-4 text-yellow-500 border-gray-300 rounded focus:ring-yellow-500"
              />
              <span className="ml-3 text-sm text-gray-700">{roomType}</span>
            </label>
          ))}
        </div>
      </div>

    </div>
  );
};

export default SidebarFilter;
