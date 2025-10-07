'use client'
import React from 'react';
import { useAppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HotelCard from '@/components/HotelCard';
import Image from 'next/image';

const Wishlist = () => {
  const { wishlist, hotels, getWishlistCount } = useAppContext();

  // Filter hotels that are in wishlist
  const wishlistHotels = hotels.filter(hotel => wishlist.includes(hotel._id));

  return (
    <>
      <Navbar />
      
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              My Wishlist
            </h1>
            <p className="text-xl text-gray-600">
              {getWishlistCount()} {getWishlistCount() === 1 ? 'hotel' : 'hotels'} saved
            </p>
          </div>

          {/* Wishlist Content */}
          {wishlistHotels.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-6">💔</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Your wishlist is empty</h2>
              <p className="text-gray-600 mb-8 text-lg">
                Start exploring hotels and add them to your wishlist
              </p>
              <button
                onClick={() => window.location.href = '/all-hotels'}
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-8 rounded-xl transition-colors"
              >
                Browse Hotels
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-8">
              {wishlistHotels.map((hotel, index) => (
                <div 
                  key={hotel._id} 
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

      <Footer />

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
    </>
  );
};

export default Wishlist;
