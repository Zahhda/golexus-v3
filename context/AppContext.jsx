'use client'
import { useAuth, useUser } from "@clerk/nextjs";
import axios from "axios";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, useMemo, useCallback } from "react";
import toast from "react-hot-toast";

export const AppContext = createContext();

export const useAppContext = () => {
    return useContext(AppContext)
}

export const AppContextProvider = (props) => {

    const currency = process.env.NEXT_PUBLIC_CURRENCY || '₹'
    const router = useRouter()

    const { user } = useUser()
    const { getToken } = useAuth()

    const [hotels, setHotels] = useState([])
    const [userData, setUserData] = useState(false)
    const [isHotelManager, setIsHotelManager] = useState(false)
    const [bookings, setBookings] = useState({})
    const [cartItems, setCartItems] = useState({})
    const [wishlist, setWishlist] = useState([])

    const fetchHotelData = useCallback(async () => {
        try {
            console.log('Fetching hotel data...');
            const {data} = await axios.get('/api/hotel/list')

            if (data.success) {
                console.log(`Loaded ${data.hotels?.length || 0} hotels`);
                setHotels(data.hotels || [])
            } else {
                console.error('Hotel data fetch failed:', data.message);
                toast.error(data.message || 'Failed to load hotels')
                setHotels([])
            }

        } catch (error) {
            console.error('Error fetching hotels:', error);
            toast.error(error.message || 'Failed to load hotels')
            setHotels([])
        }
    }, []);

    const fetchUserData = useCallback(async () => {
        try {
            if (!user) {
                return;
            }

            if (user.publicMetadata?.role === 'seller' || user.publicMetadata?.role === 'hotel_manager') {
                setIsHotelManager(true)
            }

            const token = await getToken()

            const { data } = await axios.get('/api/user/data', { headers: { Authorization: `Bearer ${token}` } })

            if (data.success) {
                setUserData(data.user)
                setBookings(data.user.bookings)
            } else {
                console.error('User data fetch failed:', data.message)
            }

        } catch (error) {
            console.error('Error fetching user data:', error)
        }
    }, [user, getToken]);

    const createBooking = useCallback(async (hotelId, bookingData) => {

        if (!user) {
            toast('Please login',{
                icon: '⚠️',
              })
            throw new Error('User not logged in')
        }

        try {
            const token = await getToken()
            const { data } = await axios.post('/api/booking/create', {
                userId: user.id,
                hotelId,
                checkIn: bookingData.checkIn,
                checkOut: bookingData.checkOut,
                guests: bookingData.guests,
                rooms: bookingData.rooms,
                roomType: bookingData.roomType,
                guestInfo: bookingData.guestInfo,
                specialRequests: bookingData.specialRequests
            }, {headers:{Authorization: `Bearer ${token}`}} )
            
            if (data.success) {
                toast.success('Booking created successfully')
                return {
                    booking: data.booking,
                    bookingId: data.bookingId,
                    message: data.message
                }
            } else {
                toast.error(data.message)
                throw new Error(data.message)
            }
        } catch (error) {
            console.error('Booking creation error:', error)
            toast.error(error.message)
            throw error
        }
    }, [user, getToken]);

    const updateBooking = useCallback(async (bookingId, updateData) => {

        try {
            const token = await getToken()
            const { data } = await axios.post('/api/booking/update', {
                bookingId,
                ...updateData
            }, {headers:{Authorization: `Bearer ${token}`}} )
            
            if (data.success) {
                toast.success('Booking updated successfully')
                return data.booking
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }, [getToken]);

    const getBookingCount = useCallback(() => {
        return Object.keys(bookings).length;
    }, [bookings]);

    const getBookingAmount = useCallback(() => {
        let totalAmount = 0;
        for (const bookingId in bookings) {
            let booking = bookings[bookingId];
            if (booking.amount) {
                totalAmount += booking.amount;
            }
        }
        return Math.floor(totalAmount * 100) / 100;
    }, [bookings]);

    // Cart functions (for compatibility)
    const addToCart = useCallback((itemId) => {
        setCartItems(prev => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + 1
        }));
    }, []);

    const updateCartQuantity = useCallback((itemId, quantity) => {
        setCartItems(prev => ({
            ...prev,
            [itemId]: quantity
        }));
    }, []);

    const getCartCount = useCallback(() => {
        let total = 0;
        for (const itemId in cartItems) {
            total += cartItems[itemId] || 0;
        }
        return total;
    }, [cartItems]);

    const getCartAmount = useCallback(() => {
        let totalAmount = 0;
        for (const itemId in cartItems) {
            const product = hotels.find(hotel => hotel._id === itemId);
            if (product && cartItems[itemId] > 0) {
                totalAmount += product.offerPrice * cartItems[itemId];
            }
        }
        return Math.floor(totalAmount * 100) / 100;
    }, [cartItems, hotels]);

    // Wishlist functions
    const addToWishlist = useCallback((hotelId) => {
        if (!wishlist.includes(hotelId)) {
            setWishlist(prev => [...prev, hotelId]);
            toast.success('Added to wishlist');
        } else {
            toast.error('Already in wishlist');
        }
    }, [wishlist]);

    const removeFromWishlist = useCallback((hotelId) => {
        setWishlist(prev => prev.filter(id => id !== hotelId));
        toast.success('Removed from wishlist');
    }, []);

    const toggleWishlist = useCallback((hotelId) => {
        if (wishlist.includes(hotelId)) {
            removeFromWishlist(hotelId);
        } else {
            addToWishlist(hotelId);
        }
    }, [wishlist, addToWishlist, removeFromWishlist]);

    const isInWishlist = useCallback((hotelId) => {
        return wishlist.includes(hotelId);
    }, [wishlist]);

    const getWishlistCount = useCallback(() => {
        return wishlist.length;
    }, [wishlist]);

    useEffect(() => {
        fetchHotelData()
    }, [fetchHotelData])

    useEffect(() => {
        if (user) {
            fetchUserData()
        }
    }, [user, fetchUserData])

    const value = useMemo(() => ({
        user, getToken,
        currency, router,
        isHotelManager, setIsHotelManager,
        userData, fetchUserData,
        hotels, fetchHotelData,
        bookings, setBookings,
        createBooking, updateBooking,
        getBookingCount, getBookingAmount,
        cartItems, setCartItems, addToCart, updateCartQuantity, getCartCount, getCartAmount,
        wishlist, setWishlist, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist, getWishlistCount
    }), [
        user, getToken, currency, router, isHotelManager, userData, fetchUserData,
        hotels, fetchHotelData, bookings, createBooking, updateBooking,
        getBookingCount, getBookingAmount, cartItems, addToCart, updateCartQuantity,
        getCartCount, getCartAmount, wishlist, addToWishlist, removeFromWishlist,
        toggleWishlist, isInWishlist, getWishlistCount
    ])

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}