// Password hash below is bcrypt hash of "password123"
const DEMO_HASH = '$2a$10$gM5hqgiuKu84WLOutZ7bROpso69paSUaMPEz1kwR1uj1mV.OobEm.';

export const defaultDbData = {
  users: [
    {
      _id: 'c067a484899f21728bb4cb84',
      name: 'John Doe',
      email: 'guest@travelnest.com',
      password: DEMO_HASH,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      role: 'guest',
      isHost: false,
      phone: '+1 (415) 555-0192',
      createdAt: '2026-01-12T10:00:00.000Z'
    },
    {
      _id: 'a5acbb4fa564f116b1bd1762',
      name: 'Sarah Connor',
      email: 'host@travelnest.com',
      password: DEMO_HASH,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      role: 'host',
      isHost: true,
      phone: '+1 (212) 555-0147',
      createdAt: '2026-01-08T16:33:37.402Z'
    }
  ],
  listings: [
    {
      _id: '2ec04874ae9488638d84a81b',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Alpine Meadow A-Frame Chalet',
      description:
        'Escape to a secluded timber A-frame chalet in the heart of the Swiss Alps. Features an outdoor cedar hot tub, wood-burning fireplace, floor-to-ceiling panoramic windows overlooking the Matterhorn, a gourmet kitchen, and direct ski-in/ski-out access.',
      propertyType: 'Cabin',
      category: 'Cabins',
      location: {
        city: 'Zermatt',
        state: 'Valais',
        country: 'Switzerland',
        address: '42 Matterhornstrasse, 3920 Zermatt',
        latitude: 46.0207,
        longitude: 7.7491
      },
      pricePerNight: 245,
      cleaningFee: 65,
      maxGuests: 6,
      bedrooms: 3,
      beds: 4,
      bathrooms: 2,
      amenities: ['WiFi', 'Kitchen', 'Hot Tub', 'Fireplace', 'Parking', 'Workspace', 'TV'],
      images: [
        'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1486496146582-9ffcd0b2b2b7?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.9,
      reviewCount: 2,
      createdAt: '2026-02-08T16:33:37.403Z'
    },
    {
      _id: '4cb0e0dfd1e65e21c338c4bc',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Sun-Kissed Oia Caldera Cliffside Villa',
      description:
        'Perched high on the iconic cliffs of Santorini, this whitewashed Cycladic cave villa delivers unobstructed sunset panoramas over the Aegean Sea. Includes a private heated infinity plunge pool, shaded stone terrace, and daily artisan breakfast delivery.',
      propertyType: 'Villa',
      category: 'Villas',
      location: {
        city: 'Oia',
        state: 'Santorini',
        country: 'Greece',
        address: '18 Nikolaou Nomikou, Oia 847 02',
        latitude: 36.4618,
        longitude: 25.3753
      },
      pricePerNight: 380,
      cleaningFee: 90,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ['WiFi', 'AC', 'Pool', 'Kitchen', 'TV', 'Ocean View'],
      images: [
        'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 5.0,
      reviewCount: 1,
      createdAt: '2026-02-12T12:15:00.000Z'
    },
    {
      _id: 'bf24b95bf0c4bb19d6bc8332',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Kyoto Bamboo Forest Garden Home',
      description:
        'Immerse yourself in authentic Japanese craftsmanship inside this restored Machiya townhouse tucked beside a tranquil Zen rock garden. Enjoy custom tatami living spaces, a deep Hinoki cypress soaking tub, high-speed fiber WiFi, and a curated tea room.',
      propertyType: 'Entire Home',
      category: 'Entire Homes',
      location: {
        city: 'Kyoto',
        state: 'Kansai',
        country: 'Japan',
        address: '214 Saga Tenryuji, Ukyo Ward, Kyoto',
        latitude: 35.0169,
        longitude: 135.6713
      },
      pricePerNight: 185,
      cleaningFee: 45,
      maxGuests: 4,
      bedrooms: 2,
      beds: 3,
      bathrooms: 1.5,
      amenities: ['WiFi', 'AC', 'Kitchen', 'Workspace', 'Washer', 'Parking'],
      images: [
        'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.85,
      reviewCount: 1,
      createdAt: '2026-02-18T09:00:00.000Z'
    },
    {
      _id: '3c08ed53c65eb173e02d2834',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Sunset Overwater Turquoise Bungalow',
      description:
        'Step directly from your private timber sun deck into crystal-clear turquoise lagoon waters. This beachfront Maldives bungalow includes an infinity plunge pool, outdoor rainfall shower, snorkeling gear, and uninterrupted sunset horizon views.',
      propertyType: 'Villa',
      category: 'Beachfront',
      location: {
        city: 'Malé Atoll',
        state: 'Kaafu',
        country: 'Maldives',
        address: 'North Malé Lagoon Jetty 7, Maldives',
        latitude: 4.2105,
        longitude: 73.5413
      },
      pricePerNight: 520,
      cleaningFee: 110,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      amenities: ['WiFi', 'AC', 'Pool', 'TV', 'Ocean View', 'Beach Access'],
      images: [
        'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.95,
      reviewCount: 1,
      createdAt: '2026-03-01T14:20:00.000Z'
    },
    {
      _id: '5050e2ec783a9390a031cb10',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Sleek Manhattan Skyline Loft Apartment',
      description:
        'Experience New York City from above in this architectural SoHo glass loft. Floor-to-ceiling windows frame the Manhattan skyline, complemented by a chef-grade kitchen, dedicated dual-monitor workspace, rooftop lounge access, and in-unit laundry.',
      propertyType: 'Apartment',
      category: 'Entire Homes',
      location: {
        city: 'New York',
        state: 'New York',
        country: 'USA',
        address: '148 Mercer Street, Apt 14B, New York, NY',
        latitude: 40.7248,
        longitude: -73.9986
      },
      pricePerNight: 310,
      cleaningFee: 85,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ['WiFi', 'AC', 'Kitchen', 'Workspace', 'TV', 'Gym', 'Washer'],
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.88,
      reviewCount: 0,
      createdAt: '2026-03-10T11:00:00.000Z'
    },
    {
      _id: 'e39c2d8bd620d5c643aa76ec',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Artisan Courtyard Private Suite in Lisbon',
      description:
        'A sunlit private suite inside a historic Alfama residence featuring hand-painted azulejo tiles, a private Juliet balcony overlooking terracotta rooftops, espresso bar, and fast fiber WiFi for remote travelers.',
      propertyType: 'Private Room',
      category: 'Private Rooms',
      location: {
        city: 'Lisbon',
        state: 'Lisbon',
        country: 'Portugal',
        address: 'Rua de São Miguel 34, Alfama, Lisbon',
        latitude: 38.7117,
        longitude: -9.1303
      },
      pricePerNight: 95,
      cleaningFee: 25,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      amenities: ['WiFi', 'AC', 'Workspace', 'TV'],
      images: [
        'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.8,
      reviewCount: 0,
      createdAt: '2026-03-15T08:30:00.000Z'
    },
    {
      _id: '7d14a928f1b34c8890e2ab45',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'The Grand Amalfi Boutique Hotel Suite',
      description:
        'An elevated Mediterranean boutique hotel suite with vaulted limestone ceilings, private sea-view terrace, 24-hour concierge, rooftop saltwater pool, and complimentary valet parking along the Amalfi Coast.',
      propertyType: 'Hotel Room',
      category: 'Hotels',
      location: {
        city: 'Positano',
        state: 'Campania',
        country: 'Italy',
        address: 'Via Cristoforo Colombo 82, Positano',
        latitude: 40.6281,
        longitude: 14.4850
      },
      pricePerNight: 295,
      cleaningFee: 40,
      maxGuests: 3,
      bedrooms: 1,
      beds: 2,
      bathrooms: 1,
      amenities: ['WiFi', 'AC', 'Pool', 'Parking', 'TV', 'Ocean View'],
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.92,
      reviewCount: 0,
      createdAt: '2026-03-22T15:10:00.000Z'
    },
    {
      _id: '9f82c410ab3456de7812bc91',
      hostId: 'a5acbb4fa564f116b1bd1762',
      title: 'Malibu Coastal Modern Beach House',
      description:
        'Wake up to crashing Pacific waves in this glass-wrapped Malibu beach house with direct sand access, fire pit lounge, chef kitchen, EV charger parking, and panoramic oceanfront decks.',
      propertyType: 'Entire Home',
      category: 'Beachfront',
      location: {
        city: 'Malibu',
        state: 'California',
        country: 'USA',
        address: '22410 Pacific Coast Hwy, Malibu, CA',
        latitude: 34.0355,
        longitude: -118.6780
      },
      pricePerNight: 460,
      cleaningFee: 120,
      maxGuests: 8,
      bedrooms: 4,
      beds: 5,
      bathrooms: 3.5,
      amenities: ['WiFi', 'AC', 'Pool', 'Kitchen', 'Parking', 'TV', 'Fireplace', 'Beach Access'],
      images: [
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80'
      ],
      isActive: true,
      ratingAverage: 4.96,
      reviewCount: 0,
      createdAt: '2026-04-01T10:00:00.000Z'
    }
  ],
  bookings: [
    {
      _id: 'b10101010101010101010101',
      propertyId: '2ec04874ae9488638d84a81b',
      guestId: 'c067a484899f21728bb4cb84',
      hostId: 'a5acbb4fa564f116b1bd1762',
      checkInDate: '2026-10-10T00:00:00.000Z',
      checkOutDate: '2026-10-14T00:00:00.000Z',
      numGuests: 2,
      nightsCount: 4,
      pricePerNightSnapshot: 245,
      cleaningFee: 65,
      serviceFee: 98,
      totalPrice: 1143,
      status: 'completed',
      paymentStatus: 'paid',
      createdAt: '2026-09-15T12:00:00.000Z'
    },
    {
      _id: 'b20202020202020202020202',
      propertyId: '4cb0e0dfd1e65e21c338c4bc',
      guestId: 'c067a484899f21728bb4cb84',
      hostId: 'a5acbb4fa564f116b1bd1762',
      checkInDate: '2026-12-18T00:00:00.000Z',
      checkOutDate: '2026-12-22T00:00:00.000Z',
      numGuests: 2,
      nightsCount: 4,
      pricePerNightSnapshot: 380,
      cleaningFee: 90,
      serviceFee: 152,
      totalPrice: 1762,
      status: 'confirmed',
      paymentStatus: 'paid',
      createdAt: '2026-11-20T09:30:00.000Z'
    }
  ],
  reviews: [
    {
      _id: 'r10101010101010101010101',
      propertyId: '2ec04874ae9488638d84a81b',
      bookingId: 'b00000000000000000000001',
      guestId: 'c067a484899f21728bb4cb84',
      rating: 5,
      comment: 'Breathtaking views of the Alps every morning! The cedar hot tub after skiing was unforgettable and Sarah was a super responsive host.',
      createdAt: '2026-08-18T14:20:00.000Z'
    },
    {
      _id: 'r20202020202020202020202',
      propertyId: '4cb0e0dfd1e65e21c338c4bc',
      bookingId: 'b00000000000000000000002',
      guestId: 'c067a484899f21728bb4cb84',
      rating: 5,
      comment: 'Watching the Santorini sunset from our own infinity pool felt like a dream. Spotless villa and seamless check-in.',
      createdAt: '2026-09-02T11:10:00.000Z'
    },
    {
      _id: 'r30303030303030303030303',
      propertyId: 'bf24b95bf0c4bb19d6bc8332',
      bookingId: 'b00000000000000000000003',
      guestId: 'c067a484899f21728bb4cb84',
      rating: 5,
      comment: 'Peaceful, spotless, and authentically designed. The Hinoki soaking tub and bamboo garden view made our Kyoto trip magical.',
      createdAt: '2026-09-25T16:45:00.000Z'
    },
    {
      _id: 'r40404040404040404040404',
      propertyId: '3c08ed53c65eb173e02d2834',
      bookingId: 'b00000000000000000000004',
      guestId: 'c067a484899f21728bb4cb84',
      rating: 5,
      comment: 'Crystal-clear water right off the deck! Snorkeling with tropical fish every morning was unreal.',
      createdAt: '2026-10-05T19:00:00.000Z'
    }
  ]
};
