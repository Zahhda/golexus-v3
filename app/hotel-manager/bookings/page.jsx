'use client'
import React, { useState, useEffect } from 'react'
import { useAppContext } from '@/context/AppContext'
import Navbar from '@/components/hotel-manager/Navbar'
import Sidebar from '@/components/hotel-manager/Sidebar'
import Footer from '@/components/hotel-manager/Footer'
import Image from 'next/image'
import axios from 'axios'

const Bookings = () => {

    const { user, getToken } = useAppContext()
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('all')

    useEffect(() => {
        if (user) {
            fetchBookings()
        }
    }, [user])

    const fetchBookings = async () => {
        try {
            const token = await getToken()
            const { data } = await axios.get('/api/booking/list', {
                headers: { Authorization: `Bearer ${token}` }
            })
            
            if (data.success) {
                setBookings(data.bookings)
            }
        } catch (error) {
            console.error('Error fetching bookings:', error)
        } finally {
            setLoading(false)
        }
    }

    const updateBookingStatus = async (bookingId, newStatus) => {
        try {
            const token = await getToken()
            const { data } = await axios.post('/api/booking/update', {
                bookingId,
                status: newStatus
            }, {
                headers: { Authorization: `Bearer ${token}` }
            })
            
            if (data.success) {
                setBookings(bookings.map(booking => 
                    booking._id === bookingId 
                        ? { ...booking, status: newStatus }
                        : booking
                ))
            }
        } catch (error) {
            console.error('Error updating booking:', error)
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Confirmed':
                return 'bg-green-100 text-green-800'
            case 'Checked-in':
                return 'bg-blue-100 text-blue-800'
            case 'Checked-out':
                return 'bg-gray-100 text-gray-800'
            case 'Cancelled':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const filteredBookings = filter === 'all' 
        ? bookings 
        : bookings.filter(booking => booking.status === filter)

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h2>
                    <p className="text-gray-600">You need to be signed in to view bookings.</p>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex">
                    <Sidebar />
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                            <p className="text-gray-600">Loading bookings...</p>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="flex">
                <Sidebar />
                <div className="flex-1 p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Bookings Management</h1>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                        >
                            <option value="all">All Bookings</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Checked-in">Checked-in</option>
                            <option value="Checked-out">Checked-out</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                    
                    {filteredBookings.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="text-6xl mb-4">📋</div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Bookings Found</h3>
                            <p className="text-gray-600">
                                {filter === 'all' 
                                    ? "No bookings have been made yet." 
                                    : `No bookings with status "${filter}" found.`
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredBookings.map((booking) => (
                                <div key={booking._id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-start gap-6">
                                                <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                                    <Image
                                                        src={booking.hotelDetails?.images?.[0] || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&h=300&fit=crop'}
                                                        alt={booking.hotelDetails?.name}
                                                        width={96}
                                                        height={96}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{booking.hotelDetails?.name}</h3>
                                                    <p className="text-gray-600 mb-2">{booking.hotelDetails?.location}</p>
                                                    
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                        <div>
                                                            <p className="text-sm text-gray-500">Room Type</p>
                                                            <p className="font-medium text-gray-900">{booking.roomType}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500">Guests & Rooms</p>
                                                            <p className="font-medium text-gray-900">{booking.guests} guests, {booking.rooms} room{booking.rooms > 1 ? 's' : ''}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500">Check-in</p>
                                                            <p className="font-medium text-gray-900">{new Date(booking.checkInDate).toLocaleDateString()}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-gray-500">Check-out</p>
                                                            <p className="font-medium text-gray-900">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>

                                                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                                                        <h4 className="font-semibold text-gray-900 mb-2">Guest Information</h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                                            <p><span className="text-gray-600">Name:</span> {booking.guestInfo.firstName} {booking.guestInfo.lastName}</p>
                                                            <p><span className="text-gray-600">Email:</span> {booking.guestInfo.email}</p>
                                                            <p><span className="text-gray-600">Phone:</span> {booking.guestInfo.phone}</p>
                                                            <p><span className="text-gray-600">Nights:</span> {booking.totalNights}</p>
                                                        </div>
                                                        {booking.specialRequests && (
                                                            <div className="mt-2">
                                                                <p className="text-sm text-gray-600"><span className="font-medium">Special Requests:</span> {booking.specialRequests}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-6 lg:mt-0 lg:ml-6 text-right">
                                            <div className={`inline-flex px-4 py-2 rounded-full text-sm font-medium mb-4 ${getStatusColor(booking.status)}`}>
                                                {booking.status}
                                            </div>
                                            <div className="mb-4">
                                                <p className="text-3xl font-bold text-gray-900">${booking.amount}</p>
                                                <p className="text-sm text-gray-500">Total for {booking.totalNights} nights</p>
                                            </div>
                                            
                                            <div className="space-y-2">
                                                {booking.status === 'Confirmed' && (
                                                    <button 
                                                        onClick={() => updateBookingStatus(booking._id, 'Checked-in')}
                                                        className="w-full px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                                                    >
                                                        Check In Guest
                                                    </button>
                                                )}
                                                {booking.status === 'Checked-in' && (
                                                    <button 
                                                        onClick={() => updateBookingStatus(booking._id, 'Checked-out')}
                                                        className="w-full px-4 py-2 text-sm bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                                    >
                                                        Check Out Guest
                                                    </button>
                                                )}
                                                {booking.status === 'Confirmed' && (
                                                    <button 
                                                        onClick={() => updateBookingStatus(booking._id, 'Cancelled')}
                                                        className="w-full px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                                    >
                                                        Cancel Booking
                                                    </button>
                                                )}
                                                <button className="w-full px-4 py-2 text-sm bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors">
                                                    View Details
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <Footer />
        </div>
    )
}

export default Bookings