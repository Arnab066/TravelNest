import { ListingModel, BookingModel, UserModel } from '../models/dbStore.js';

const PROPERTY_TYPE_ALIASES = {
  'entire home': 'Entire Home',
  'entire homes': 'Entire Home',
  'entire house': 'Entire Home',
  house: 'Entire Home',
  'private room': 'Private Room',
  'private rooms': 'Private Room',
  room: 'Private Room',
  villa: 'Villa',
  villas: 'Villa',
  apartment: 'Apartment',
  apartments: 'Apartment',
  cabin: 'Cabin',
  cabins: 'Cabin',
  'hotel room': 'Hotel Room',
  'boutique hotel': 'Hotel Room',
  hotel: 'Hotel Room',
  hotels: 'Hotel Room'
};

function normalizePropertyType(val) {
  if (!val) return null;
  const key = String(val).trim().toLowerCase();
  return PROPERTY_TYPE_ALIASES[key] || val;
}

function datesOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

// @desc    Search and filter active listings with availability & sorting
// @route   GET /api/listings
// @access  Public
export const getListings = async (req, res) => {
  try {
    const {
      location,
      checkIn,
      checkOut,
      guests,
      propertyType,
      category,
      minPrice,
      maxPrice,
      bedrooms,
      beds,
      amenities,
      sort
    } = req.query;

    let listings = await ListingModel.find({ isActive: true }, true);

    // 1. Location filter (case-insensitive across city, state, country, address, title)
    if (location && location.trim()) {
      const needle = location.trim().toLowerCase();
      listings = listings.filter((l) => {
        const loc = l.location || {};
        const haystack = [loc.city, loc.state, loc.country, loc.address, l.title]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(needle);
      });
    }

    // 2. Category / PropertyType filter
    if (category && category !== 'All') {
      const catLower = category.trim().toLowerCase();
      const mappedType = normalizePropertyType(category);
      listings = listings.filter((l) => {
        if ((l.category || '').toLowerCase() === catLower) return true;
        if (mappedType && (l.propertyType || '').toLowerCase() === mappedType.toLowerCase()) return true;
        if (catLower === 'beachfront') {
          return (
            (l.category || '').toLowerCase() === 'beachfront' ||
            (l.amenities || []).some((a) => a.toLowerCase().includes('beach') || a.toLowerCase().includes('ocean'))
          );
        }
        return false;
      });
    }

    if (propertyType && propertyType !== 'All') {
      const normalized = normalizePropertyType(propertyType);
      listings = listings.filter(
        (l) => (l.propertyType || '').toLowerCase() === normalized.toLowerCase()
      );
    }

    // 3. Guest capacity
    if (guests && Number(guests) > 0) {
      const minGuests = Number(guests);
      listings = listings.filter((l) => Number(l.maxGuests) >= minGuests);
    }

    // 4. Price range
    if (minPrice !== undefined && minPrice !== '') {
      const minP = Number(minPrice);
      if (!Number.isNaN(minP)) {
        listings = listings.filter((l) => Number(l.pricePerNight) >= minP);
      }
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const maxP = Number(maxPrice);
      if (!Number.isNaN(maxP)) {
        listings = listings.filter((l) => Number(l.pricePerNight) <= maxP);
      }
    }

    // 5. Bedrooms and beds
    if (bedrooms && Number(bedrooms) > 0) {
      const minBedrooms = Number(bedrooms);
      listings = listings.filter((l) => Number(l.bedrooms) >= minBedrooms);
    }
    if (beds && Number(beds) > 0) {
      const minBeds = Number(beds);
      listings = listings.filter((l) => Number(l.beds) >= minBeds);
    }

    // 6. Amenities (must contain ALL selected amenities)
    if (amenities) {
      const requiredAmenities = (Array.isArray(amenities) ? amenities : String(amenities).split(','))
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean);

      if (requiredAmenities.length > 0) {
        listings = listings.filter((l) => {
          const listingAmenities = (l.amenities || []).map((a) => a.toLowerCase());
          return requiredAmenities.every((reqAm) =>
            listingAmenities.some((la) => la === reqAm || la.includes(reqAm))
          );
        });
      }
    }

    // 7. Date-range availability exclusion (exclude listings with overlapping confirmed bookings)
    if (checkIn && checkOut) {
      const reqStart = new Date(checkIn);
      const reqEnd = new Date(checkOut);
      if (!Number.isNaN(reqStart.getTime()) && !Number.isNaN(reqEnd.getTime()) && reqEnd > reqStart) {
        const confirmedBookings = await BookingModel.find({ status: 'confirmed' });
        const unavailablePropertyIds = new Set();

        for (const booking of confirmedBookings) {
          const bStart = new Date(booking.checkInDate);
          const bEnd = new Date(booking.checkOutDate);
          if (datesOverlap(reqStart, reqEnd, bStart, bEnd)) {
            unavailablePropertyIds.add(booking.propertyId.toString());
          }
        }

        listings = listings.filter((l) => !unavailablePropertyIds.has(l._id.toString()));
      }
    }

    // 8. Sorting
    switch (sort) {
      case 'price_asc':
        listings.sort((a, b) => Number(a.pricePerNight) - Number(b.pricePerNight));
        break;
      case 'price_desc':
        listings.sort((a, b) => Number(b.pricePerNight) - Number(a.pricePerNight));
        break;
      case 'rating_desc':
        listings.sort((a, b) => Number(b.ratingAverage || 0) - Number(a.ratingAverage || 0));
        break;
      case 'newest':
      default:
        listings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    res.json(listings);
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ message: 'Server error fetching listings' });
  }
};

// @desc    Get properties owned by logged-in host with booking counts & earnings summary
// @route   GET /api/listings/my-properties
// @access  Private
export const getMyProperties = async (req, res) => {
  try {
    const properties = await ListingModel.find({ hostId: req.user.id }, true);
    const hostBookings = await BookingModel.find({ hostId: req.user.id });

    const now = new Date();
    let totalEarnings = 0;
    let upcomingCheckIns = 0;

    const enrichedProperties = properties
      .map((prop) => {
        const propBookings = hostBookings.filter(
          (b) => b.propertyId.toString() === prop._id.toString()
        );
        const validBookings = propBookings.filter((b) =>
          ['confirmed', 'completed'].includes(b.status)
        );
        const propEarnings = validBookings.reduce((sum, b) => {
          const hostPayout = Number(b.totalPrice || 0) - Number(b.serviceFee || 0);
          return sum + Math.max(0, hostPayout);
        }, 0);

        const propUpcoming = propBookings.filter(
          (b) => b.status === 'confirmed' && new Date(b.checkInDate) >= now
        ).length;

        totalEarnings += propEarnings;
        upcomingCheckIns += propUpcoming;

        return {
          ...prop,
          bookingCount: propBookings.length,
          confirmedCount: validBookings.length,
          upcomingCount: propUpcoming,
          earnings: Math.round(propEarnings)
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      properties: enrichedProperties,
      summary: {
        totalEarnings: Math.round(totalEarnings),
        activeListings: properties.filter((p) => p.isActive).length,
        totalListings: properties.length,
        upcomingCheckIns,
        totalBookings: hostBookings.length
      }
    });
  } catch (error) {
    console.error('Get my properties error:', error);
    res.status(500).json({ message: 'Server error fetching host properties' });
  }
};

// @desc    Get single listing by ID
// @route   GET /api/listings/:id
// @access  Public
export const getListingById = async (req, res) => {
  try {
    const listing = await ListingModel.findById(req.params.id, true);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    res.json(listing);
  } catch (error) {
    console.error('Get listing by ID error:', error);
    res.status(500).json({ message: 'Server error fetching listing' });
  }
};

// @desc    Create a new property listing
// @route   POST /api/listings
// @access  Private
export const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      propertyType,
      category,
      location,
      pricePerNight,
      cleaningFee,
      maxGuests,
      bedrooms,
      beds,
      bathrooms,
      amenities,
      images
    } = req.body;

    if (!title || !description || !pricePerNight || !location || !location.city || !location.country) {
      return res.status(400).json({
        message: 'Title, description, price per night, city, and country are required'
      });
    }

    if (Number(pricePerNight) < 1) {
      return res.status(400).json({ message: 'Price per night must be at least $1' });
    }

    const normalizedType = normalizePropertyType(propertyType) || 'Entire Home';
    const defaultCategoryMap = {
      'Entire Home': 'Entire Homes',
      'Private Room': 'Private Rooms',
      Villa: 'Villas',
      Apartment: 'Entire Homes',
      Cabin: 'Cabins',
      'Hotel Room': 'Hotels'
    };

    // Ensure user is upgraded to Host Mode when they publish a listing
    if (!req.user.isHost) {
      await UserModel.findByIdAndUpdate(req.user.id, { isHost: true, role: 'host' });
    }

    const listing = await ListingModel.create({
      hostId: req.user.id,
      title: title.trim(),
      description: description.trim(),
      propertyType: normalizedType,
      category: category || defaultCategoryMap[normalizedType] || 'Entire Homes',
      location: {
        city: location.city.trim(),
        state: (location.state || '').trim(),
        country: location.country.trim(),
        address: (location.address || '').trim(),
        latitude: Number(location.latitude || 0),
        longitude: Number(location.longitude || 0)
      },
      pricePerNight: Number(pricePerNight),
      cleaningFee: Number(cleaningFee || 0),
      maxGuests: Number(maxGuests || 2),
      bedrooms: Number(bedrooms ?? 1),
      beds: Number(beds || 1),
      bathrooms: Number(bathrooms || 1),
      amenities: Array.isArray(amenities) ? amenities : [],
      images:
        Array.isArray(images) && images.length > 0
          ? images
          : ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80'],
      isActive: true,
      ratingAverage: 0,
      reviewCount: 0
    });

    res.status(201).json(listing);
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ message: error.message || 'Server error creating listing' });
  }
};

// @desc    Update listing or toggle active/paused status (owner-only)
// @route   PUT /api/listings/:id
// @access  Private
export const updateListing = async (req, res) => {
  try {
    const listing = await ListingModel.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (listing.hostId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this listing' });
    }

    const allowedFields = [
      'title',
      'description',
      'propertyType',
      'category',
      'location',
      'pricePerNight',
      'cleaningFee',
      'maxGuests',
      'bedrooms',
      'beds',
      'bathrooms',
      'amenities',
      'images',
      'isActive'
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.propertyType) {
      updates.propertyType = normalizePropertyType(updates.propertyType);
    }

    const updatedListing = await ListingModel.findByIdAndUpdate(req.params.id, updates, {
      new: true
    });

    res.json(updatedListing);
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ message: 'Server error updating listing' });
  }
};

// @desc    Delete listing (owner-only)
// @route   DELETE /api/listings/:id
// @access  Private
export const deleteListing = async (req, res) => {
  try {
    const listing = await ListingModel.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    if (listing.hostId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await ListingModel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ message: 'Server error deleting listing' });
  }
};
