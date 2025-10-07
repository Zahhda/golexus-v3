'use client'
import React, { useState, useEffect } from 'react'
import { useAppContext } from '@/context/AppContext'
import Navbar from '@/components/hotel-manager/Navbar'
import Sidebar from '@/components/hotel-manager/Sidebar'
import Footer from '@/components/hotel-manager/Footer'
import Image from 'next/image'
import Link from 'next/link'
import axios from 'axios'

const HotelList = () => {

    const { user, getToken } = useAppContext()
    const [hotels, setHotels] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (user) {
            fetchHotels()
        }
    }, [user])

    const fetchHotels = async () => {
        try {
            const token = await getToken()
            const { data } = await axios.get('/api/hotel/list', {
                headers: { Authorization: `Bearer ${token}` }
            })
            
            if (data.success) {
                setHotels(data.hotels)
            }
        } catch (error) {
            console.error('Error fetching hotels:', error)
        } finally {
            setLoading(false)
        }
    }

    const deleteHotel = async (hotelId) => {
        if (!confirm('Are you sure you want to delete this hotel?')) return

        try {
            const token = await getToken()
            const { data } = await axios.delete(`/api/hotel/${hotelId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            
            if (data.success) {
                setHotels(hotels.filter(hotel => hotel._id !== hotelId))
            }
        } catch (error) {
            console.error('Error deleting hotel:', error)
        }
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Sign In</h2>
                    <p className="text-gray-600">You need to be signed in to manage hotels.</p>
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
                            <p className="text-gray-600">Loading hotels...</p>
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
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Hotel List</h1>
                        <Link 
                            href="/hotel-manager/add-hotel"
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
                        >
                            Add New Hotel
                        </Link>
                    </div>
                    
                    {hotels.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="text-6xl mb-4">🏨</div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Hotels Yet</h3>
                            <p className="text-gray-600 mb-6">Start by adding your first hotel to the platform.</p>
                            <Link
                                href="/hotel-manager/add-hotel"
                                className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                            >
                                Add Your First Hotel
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {hotels.map((hotel) => (
                                <div key={hotel._id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                                    <div className="relative h-48">
                                        <Image
                                            src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&h=300&fit=crop'}
                                            alt={hotel.name}
                                            fill
                                            className="object-cover"
                                        />
                                        <div className="absolute top-4 right-4">
                                            <span className="px-3 py-1 bg-white bg-opacity-90 text-gray-800 rounded-full text-sm font-medium">
                                                {hotel.category}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">{hotel.name}</h3>
                                        <p className="text-gray-600 mb-4">{hotel.location}</p>
                                        
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="flex items-center">
                                                {Array.from({ length: 5 }).map((_, index) => (
                                                    <span key={index} className="text-yellow-400 text-sm">
                                                        {index < Math.floor(hotel.rating) ? '★' : '☆'}
                                                    </span>
                                                ))}
                                            </div>
                                            <span className="text-sm text-gray-600">{hotel.rating} stars</span>
                                        </div>

                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <p className="text-2xl font-bold text-yellow-600">${hotel.offerPrice}</p>
                                                <p className="text-sm text-gray-500 line-through">${hotel.pricePerNight}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-gray-600">Per night</p>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <p className="text-sm text-gray-600 mb-2">Room Types:</p>
                                            <div className="flex flex-wrap gap-1">
                                                {hotel.roomTypes?.slice(0, 2).map((room, index) => (
                                                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                                        {room.type}
                                                    </span>
                                                ))}
                                                {hotel.roomTypes?.length > 2 && (
                                                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                                                        +{hotel.roomTypes.length - 2} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            <Link
                                                href={`/hotel-manager/edit-hotel/${hotel._id}`}
                                                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg font-medium text-center transition-colors"
                                            >
                                                Edit
                                            </Link>
                                            <button 
                                                onClick={() => deleteHotel(hotel._id)}
                                                className="flex-1 bg-red-200 hover:bg-red-300 text-red-800 py-2 px-4 rounded-lg font-medium transition-colors"
                                            >
                                                Delete
                                            </button>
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

export default HotelList