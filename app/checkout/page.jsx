'use client'
import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Image from 'next/image';
import axios from 'axios';
import toast from 'react-hot-toast';

const CheckoutContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, createBooking } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [hotel, setHotel] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  useEffect(() => {
    // Get booking data from URL params
    const hotelId = searchParams.get('hotelId');
    const roomType = searchParams.get('roomType');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const guests = searchParams.get('guests');
    const rooms = searchParams.get('rooms');
    const firstName = searchParams.get('firstName');
    const lastName = searchParams.get('lastName');
    const email = searchParams.get('email');
    const phone = searchParams.get('phone');
    const specialRequests = searchParams.get('specialRequests');

    if (!hotelId || !roomType || !checkIn || !checkOut) {
      toast.error('Invalid booking data. Please try again.');
      router.push('/');
      return;
    }

    // Fetch hotel details
    fetchHotel(hotelId);

    // Set booking data
    setBookingData({
      hotelId,
      roomType,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guests: parseInt(guests) || 2,
      rooms: parseInt(rooms) || 1,
      guestInfo: {
        firstName: firstName || '',
        lastName: lastName || '',
        email: email || '',
        phone: phone || ''
      },
      specialRequests: specialRequests || ''
    });
  }, [searchParams, router]);

  const fetchHotel = async (hotelId) => {
    try {
      const { data } = await axios.get(`/api/hotel/${hotelId}`);
      if (data.success) {
        setHotel(data.hotel);
      }
    } catch (error) {
      console.error('Error fetching hotel:', error);
      toast.error('Failed to load hotel details');
    }
  };

  const calculateTotal = () => {
    if (!hotel || !bookingData) return { baseAmount: 0, tax: 0, total: 0, nights: 0 };

    const selectedRoom = hotel.roomTypes.find(room => room.type === bookingData.roomType);
    if (!selectedRoom) return { baseAmount: 0, tax: 0, total: 0, nights: 0 };

    const checkIn = new Date(bookingData.checkInDate);
    const checkOut = new Date(bookingData.checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    const baseAmount = selectedRoom.price * nights * bookingData.rooms;
    const tax = Math.round(baseAmount * 0.1); // 10% tax
    const total = baseAmount + tax;

    return { baseAmount, tax, total, nights };
  };

  const handleRazorpayPayment = async () => {
    if (!user) {
      toast.error('Please sign in to make a payment');
      return;
    }

    if (!hotel || !bookingData) {
      toast.error('Booking data not available');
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

    const { total } = calculateTotal();
    if (total <= 0) {
      toast.error('Invalid booking amount');
      return;
    }

    setLoading(true);

    try {
      // Create order on server
      const { data: orderData } = await axios.post('/api/payment/create-order', {
        amount: total * 100, // Razorpay expects amount in paise
        currency: 'INR',
        hotelId: bookingData.hotelId,
        bookingData: {
          ...bookingData,
          totalNights: calculateTotal().nights,
          amount: total,
          baseAmount: calculateTotal().baseAmount,
          tax: calculateTotal().tax,
          hotelName: hotel.name,
          roomType: bookingData.roomType
        }
      });

      if (!orderData.success) {
        throw new Error(orderData.message || 'Failed to create payment order');
      }

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_1234567890', // Test key
          amount: orderData.order.amount,
          currency: orderData.order.currency,
          name: 'Go Luxus',
          description: `Hotel Booking - ${hotel.name}`,
          order_id: orderData.order.id,
          prefill: {
            name: `${bookingData.guestInfo.firstName} ${bookingData.guestInfo.lastName}`,
            email: bookingData.guestInfo.email,
            contact: bookingData.guestInfo.phone
          },
          theme: {
            color: '#F59E0B'
          },
          handler: async (response) => {
            try {
              // Verify payment
              const { data: verifyData } = await axios.post('/api/payment/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: orderData.order.id
              });

              if (verifyData.success) {
                toast.success('Payment successful! Booking confirmed.');
                // Redirect to bookings page
                setTimeout(() => {
                  router.push('/my-bookings');
                }, 2000);
              } else {
                throw new Error('Payment verification failed');
              }
            } catch (error) {
              console.error('Payment verification error:', error);
              toast.error('Payment verification failed. Please contact support.');
            }
          },
          modal: {
            ondismiss: () => {
              setLoading(false);
              toast.error('Payment cancelled');
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      };
      script.onerror = () => {
        setLoading(false);
        toast.error('Failed to load payment gateway');
      };
      document.body.appendChild(script);

    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const handleTestPayment = async () => {
    if (!user) {
      toast.error('Please sign in to make a payment');
      return;
    }

    if (!hotel || !bookingData) {
      toast.error('Booking data not available');
      return;
    }

    setLoading(true);

    try {
      const { total, nights } = calculateTotal();
      
      const finalBookingData = {
        ...bookingData,
        totalNights: nights,
        amount: total,
        baseAmount: calculateTotal().baseAmount,
        tax: calculateTotal().tax,
        hotelName: hotel.name,
        roomType: bookingData.roomType
      };

      // Create booking directly (test mode)
      const result = await createBooking(bookingData.hotelId, {
        checkIn: bookingData.checkInDate,
        checkOut: bookingData.checkOutDate,
        guests: bookingData.guests,
        rooms: bookingData.rooms,
        roomType: bookingData.roomType,
        guestInfo: bookingData.guestInfo,
        specialRequests: bookingData.specialRequests
      });
      
      if (result && result.bookingId) {
        toast.success('Test payment successful! Booking confirmed.');
        setTimeout(() => {
          router.push('/my-bookings');
        }, 2000);
      } else {
        throw new Error('Failed to create booking');
      }
    } catch (error) {
      console.error('Test payment error:', error);
      toast.error(error.message || 'Test payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!hotel || !bookingData) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading checkout...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const { baseAmount, tax, total, nights } = calculateTotal();
  const selectedRoom = hotel.roomTypes.find(room => room.type === bookingData.roomType);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Booking</h1>
              <p className="text-gray-600">Review your booking details and proceed to payment</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Booking Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Hotel Information */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Hotel Details</h2>
                    <div className="flex gap-6">
                      <div className="w-32 h-24 relative rounded-lg overflow-hidden">
                        <Image
                          src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&h=300&fit=crop'}
                          alt={hotel.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{hotel.name}</h3>
                        <p className="text-gray-600 mb-2">{hotel.location}</p>
                        <p className="text-sm text-gray-500">Room Type: {bookingData.roomType}</p>
                        <p className="text-sm text-gray-500">₹{selectedRoom?.price}/night</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Booking Information */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Check-in Date</label>
                        <p className="text-gray-900 font-medium">{new Date(bookingData.checkInDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Check-out Date</label>
                        <p className="text-gray-900 font-medium">{new Date(bookingData.checkOutDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Number of Nights</label>
                        <p className="text-gray-900 font-medium">{nights} nights</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
                        <p className="text-gray-900 font-medium">{bookingData.guests} guests</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Rooms</label>
                        <p className="text-gray-900 font-medium">{bookingData.rooms} room{bookingData.rooms > 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Guest Information */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Guest Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                        <input
                          type="text"
                          value={bookingData.guestInfo.firstName}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, firstName: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                          placeholder="Enter first name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                        <input
                          type="text"
                          value={bookingData.guestInfo.lastName}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, lastName: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                          placeholder="Enter last name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          value={bookingData.guestInfo.email}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, email: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                          placeholder="Enter email address"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                        <input
                          type="tel"
                          value={bookingData.guestInfo.phone}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, phone: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                          placeholder="Enter phone number"
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests (Optional)</label>
                      <textarea
                        value={bookingData.specialRequests}
                        onChange={(e) => setBookingData({
                          ...bookingData,
                          specialRequests: e.target.value
                        })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                        placeholder="Any special requests or notes..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden sticky top-8">
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Payment Summary</h2>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Base Amount</span>
                        <span className="font-medium">₹{baseAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax (10%)</span>
                        <span className="font-medium">₹{tax.toLocaleString()}</span>
                      </div>
                      <hr className="border-gray-200" />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total Amount</span>
                        <span className="text-yellow-600">₹{total.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Payment Method Selection */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Method</h3>
                      <div className="space-y-2">
                        <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="razorpay"
                            checked={paymentMethod === 'razorpay'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="mr-3"
                          />
                          <div>
                            <div className="font-medium text-gray-900">Razorpay Gateway</div>
                            <div className="text-sm text-gray-500">Credit/Debit Card, UPI, Net Banking</div>
                          </div>
                        </label>
                        <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="test"
                            checked={paymentMethod === 'test'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="mr-3"
                          />
                          <div>
                            <div className="font-medium text-gray-900">Test Payment</div>
                            <div className="text-sm text-gray-500">For testing purposes only</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Payment Buttons */}
                    <div className="space-y-3">
                      {paymentMethod === 'razorpay' ? (
                        <button
                          onClick={handleRazorpayPayment}
                          disabled={loading}
                          className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                          {loading ? 'Processing...' : 'Pay with Razorpay'}
                        </button>
                      ) : (
                        <button
                          onClick={handleTestPayment}
                          disabled={loading}
                          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                          {loading ? 'Processing...' : 'Complete Test Payment'}
                        </button>
                      )}
                      
                      <button
                        onClick={() => router.back()}
                        className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors"
                      >
                        Back to Hotel
                      </button>
                    </div>

                    {/* Security Notice */}
                    <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <p className="text-sm text-green-800 font-medium">Secure Payment</p>
                      </div>
                      <p className="text-xs text-green-600 mt-1">
                        Your payment information is encrypted and secure
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

const CheckoutPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
};

export default CheckoutPage;
