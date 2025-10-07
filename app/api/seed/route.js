import connectDB from '@/config/db'
import Hotel from '@/models/Product'
import { NextResponse } from 'next/server'

const hotels = [
    {
        userId: 'demo-user-1',
        name: 'The Ritz-Carlton Maldives',
        description: 'Luxury resort with overwater villas and pristine beaches. Experience unparalleled luxury in the heart of the Maldives with world-class service and breathtaking ocean views.',
        location: 'Fari Islands, Maldives',
        city: 'Malé',
        country: 'Maldives',
        pricePerNight: 99600,
        offerPrice: 79680,
        images: [
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop'
        ],
        amenities: ['Spa', 'Private Beach', 'Overwater Villa', 'Fine Dining', 'Water Sports', 'Kids Club', 'Concierge', 'Room Service'],
        rating: 4.8,
        roomTypes: [
            { type: 'Overwater Villa', price: 99600, maxGuests: 2, available: 5 },
            { type: 'Beach Villa', price: 66400, maxGuests: 4, available: 8 },
            { type: 'Garden Villa', price: 49800, maxGuests: 2, available: 12 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'luxury',
        date: Date.now()
    },
    {
        userId: 'demo-user-2',
        name: 'Aman Tokyo',
        description: 'Urban luxury with traditional Japanese aesthetics. Discover the perfect blend of modern comfort and traditional Japanese hospitality in the heart of Tokyo.',
        location: 'Otemachi, Tokyo',
        city: 'Tokyo',
        country: 'Japan',
        pricePerNight: 124500,
        offerPrice: 99600,
        images: [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop'
        ],
        amenities: ['Spa', 'Michelin Restaurant', 'City Views', 'Concierge', 'Fitness Center', 'Library', 'Cultural Tours', 'Tea Ceremony'],
        rating: 4.9,
        roomTypes: [
            { type: 'Deluxe Room', price: 124500, maxGuests: 2, available: 3 },
            { type: 'Suite', price: 207500, maxGuests: 4, available: 2 },
            { type: 'Presidential Suite', price: 332000, maxGuests: 6, available: 1 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'luxury',
        date: Date.now()
    },
    {
        userId: 'demo-user-3',
        name: 'Four Seasons Resort Bora Bora',
        description: 'Tropical paradise with crystal clear waters. Immerse yourself in the beauty of French Polynesia with overwater bungalows and pristine beaches.',
        location: 'Bora Bora, French Polynesia',
        city: 'Bora Bora',
        country: 'French Polynesia',
        pricePerNight: 149400,
        offerPrice: 119520,
        images: [
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop'
        ],
        amenities: ['Overwater Bungalows', 'Snorkeling', 'Spa', 'Beach Access', 'Water Sports', 'Fine Dining', 'Sunset Cruises', 'Cultural Shows'],
        rating: 4.7,
        roomTypes: [
            { type: 'Overwater Bungalow', price: 149400, maxGuests: 3, available: 4 },
            { type: 'Beachfront Villa', price: 182600, maxGuests: 4, available: 3 },
            { type: 'Garden Villa', price: 99600, maxGuests: 2, available: 6 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'resort',
        date: Date.now()
    },
    {
        userId: 'demo-user-4',
        name: 'The Plaza New York',
        description: 'Historic luxury hotel in the heart of Manhattan. Experience the grandeur of New York City with Central Park views and legendary service.',
        location: '5th Avenue, New York',
        city: 'New York',
        country: 'USA',
        pricePerNight: 66400,
        offerPrice: 53120,
        images: [
            'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop'
        ],
        amenities: ['Central Park Views', 'Historic Architecture', 'Fine Dining', 'Shopping', 'Concierge', 'Fitness Center', 'Business Center', 'Valet Parking'],
        rating: 4.6,
        roomTypes: [
            { type: 'Deluxe Room', price: 66400, maxGuests: 2, available: 8 },
            { type: 'Suite', price: 124500, maxGuests: 4, available: 4 },
            { type: 'Presidential Suite', price: 249000, maxGuests: 6, available: 1 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'business',
        date: Date.now()
    },
    {
        userId: 'demo-user-5',
        name: 'Burj Al Arab Jumeirah',
        description: 'Iconic sail-shaped hotel with unparalleled luxury. Experience the epitome of luxury in Dubai with breathtaking views and world-class amenities.',
        location: 'Jumeirah Beach, Dubai',
        city: 'Dubai',
        country: 'UAE',
        pricePerNight: 166000,
        offerPrice: 132800,
        images: [
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop'
        ],
        amenities: ['Private Beach', 'Helipad', 'Luxury Suites', 'Fine Dining', 'Spa', 'Shopping', 'Sky Bar', 'Personal Butler'],
        rating: 4.8,
        roomTypes: [
            { type: 'Deluxe Suite', price: 166000, maxGuests: 2, available: 3 },
            { type: 'Royal Suite', price: 415000, maxGuests: 4, available: 2 },
            { type: 'Presidential Suite', price: 664000, maxGuests: 6, available: 1 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'luxury',
        date: Date.now()
    },
    {
        userId: 'demo-user-6',
        name: 'Hotel de Crillon Paris',
        description: 'Historic palace hotel with French elegance. Discover the charm of Paris with this magnificent palace hotel offering timeless luxury.',
        location: 'Place de la Concorde, Paris',
        city: 'Paris',
        country: 'France',
        pricePerNight: 99600,
        offerPrice: 79680,
        images: [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=600&fit=crop'
        ],
        amenities: ['Historic Palace', 'Michelin Restaurant', 'Spa', 'City Views', 'Concierge', 'Art Collection', 'Wine Cellar', 'Garden Terrace'],
        rating: 4.7,
        roomTypes: [
            { type: 'Deluxe Room', price: 99600, maxGuests: 2, available: 5 },
            { type: 'Suite', price: 166000, maxGuests: 4, available: 3 },
            { type: 'Presidential Suite', price: 332000, maxGuests: 6, available: 1 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'luxury',
        date: Date.now()
    },
    {
        userId: 'demo-user-7',
        name: 'The Savoy London',
        description: 'Legendary hotel on the River Thames. Experience British elegance and tradition in this iconic London landmark.',
        location: 'Strand, London',
        city: 'London',
        country: 'UK',
        pricePerNight: 49800,
        offerPrice: 39840,
        images: [
            'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop'
        ],
        amenities: ['River Views', 'Historic Bar', 'Fine Dining', 'Theater District', 'Concierge', 'Fitness Center', 'Afternoon Tea', 'Chauffeur Service'],
        rating: 4.5,
        roomTypes: [
            { type: 'Deluxe Room', price: 49800, maxGuests: 2, available: 10 },
            { type: 'Suite', price: 99600, maxGuests: 4, available: 5 },
            { type: 'Royal Suite', price: 207500, maxGuests: 6, available: 2 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'business',
        date: Date.now()
    },
    {
        userId: 'demo-user-8',
        name: 'Mandarin Oriental Bangkok',
        description: 'Riverside luxury with traditional Thai hospitality. Experience the perfect blend of modern luxury and Thai culture.',
        location: 'Chao Phraya River, Bangkok',
        city: 'Bangkok',
        country: 'Thailand',
        pricePerNight: 33200,
        offerPrice: 26560,
        images: [
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop'
        ],
        amenities: ['River Views', 'Spa', 'Thai Restaurant', 'Rooftop Pool', 'Concierge', 'Cultural Tours', 'Cooking Classes', 'Tuk Tuk Tours'],
        rating: 4.6,
        roomTypes: [
            { type: 'Deluxe Room', price: 33200, maxGuests: 2, available: 8 },
            { type: 'Suite', price: 66400, maxGuests: 4, available: 4 },
            { type: 'Presidential Suite', price: 124500, maxGuests: 6, available: 1 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'luxury',
        date: Date.now()
    },
    {
        userId: 'demo-user-9',
        name: 'The Langham Sydney',
        description: 'Harbor views and contemporary luxury. Enjoy stunning views of Sydney Harbor and the Opera House from this modern luxury hotel.',
        location: 'Circular Quay, Sydney',
        city: 'Sydney',
        country: 'Australia',
        pricePerNight: 41500,
        offerPrice: 33200,
        images: [
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop'
        ],
        amenities: ['Harbor Views', 'Rooftop Pool', 'Fine Dining', 'Opera House Views', 'Concierge', 'Fitness Center', 'Wine Bar', 'Harbor Cruises'],
        rating: 4.4,
        roomTypes: [
            { type: 'Deluxe Room', price: 41500, maxGuests: 2, available: 12 },
            { type: 'Suite', price: 83000, maxGuests: 4, available: 6 },
            { type: 'Presidential Suite', price: 166000, maxGuests: 6, available: 2 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'business',
        date: Date.now()
    },
    {
        userId: 'demo-user-10',
        name: 'The Oberoi Udaipur',
        description: 'Palace hotel on Lake Pichola. Experience royal luxury in this magnificent palace hotel with stunning lake views.',
        location: 'Lake Pichola, Udaipur',
        city: 'Udaipur',
        country: 'India',
        pricePerNight: 58100,
        offerPrice: 46480,
        images: [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop'
        ],
        amenities: ['Lake Views', 'Palace Architecture', 'Spa', 'Cultural Experiences', 'Fine Dining', 'Boat Rides', 'Elephant Rides', 'Royal Gardens'],
        rating: 4.8,
        roomTypes: [
            { type: 'Deluxe Room', price: 58100, maxGuests: 2, available: 6 },
            { type: 'Suite', price: 116200, maxGuests: 4, available: 4 },
            { type: 'Presidential Suite', price: 232400, maxGuests: 6, available: 2 }
        ],
        checkInTime: '15:00',
        checkOutTime: '11:00',
        category: 'resort',
        date: Date.now()
    }
];

export async function POST(request) {
    try {
        await connectDB();

        // Clear existing hotels
        await Hotel.deleteMany({});
        console.log('Cleared existing hotels');

        // Insert new hotels
        const insertedHotels = await Hotel.insertMany(hotels);
        console.log(`Successfully seeded ${insertedHotels.length} hotels`);

        return NextResponse.json({ 
            success: true, 
            message: `Successfully seeded ${insertedHotels.length} hotels`,
            count: insertedHotels.length
        });

    } catch (error) {
        console.error('Error seeding hotels:', error);
        return NextResponse.json({ 
            success: false, 
            message: error.message 
        }, { status: 500 });
    }
}
