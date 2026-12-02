import { BookingModel, ListingModel, ReviewModel } from '../models/dbStore.js';

const SERVICE_FEE_RATE = 0.12;

function toUtcMidnight(dateInput) {
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function datesOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

// @desc    Get all unavailable (confirmed) date ranges for a property
// @route   GET /api/bookings/unavailable-dates/:propertyId
// @access  Public
export const getUnavailableDates = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const confirmedBookings = await BookingModel.find({
      propertyId,
      status: 'confirmed'
    });

    const ranges = confirmedBookings.map((b) => ({
      bookingId: b._id,
      checkInDate: b.checkInDate,
      checkOutDate: b.checkOutDate
    }));

    res.json(ranges);
  } catch (error) {
    console.error('Get unavailable dates error:', error);
    res.status(500).json({ message: 'Server error fetching unavailable dates' });
  }
};

// @desc    Create a booking with strict double-booking prevention & server-side pricing
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const { propertyId, checkInDate, checkOutDate, numGuests, paymentMethod } = req.body;

    if (!propertyId || !checkInDate || !checkOutDate || !numGuests) {
      return res.status(400).json({ message: 'Please provide property, check-in, check-out, and guest count' });
    }

    const start = toUtcMidnight(checkInDate);
    const end = toUtcMidnight(checkOutDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid check-in or check-out date format' });
    }

    if (end <= start) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date' });
    }

    const property = await ListingModel.findById(propertyId);
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (!property.isActive) {
      return res.status(400).json({ message: 'This property is currently paused and not accepting bookings' });
    }

    if (property.hostId.toString() === req.user.id.toString()) {
      return res.status(400).json({ message: 'Hosts cannot book their own property' });
    }

    const guestCount = Number(numGuests);
    if (guestCount < 1 || guestCount > Number(property.maxGuests)) {
      return res.status(400).json({
        message: `Guest count must be between 1 and ${property.maxGuests}`
      });
    }

    // Double-booking prevention check against all confirmed bookings
    const existingConfirmed = await BookingModel.find({
      propertyId,
      status: 'confirmed'
    });

    const hasConflict = existingConfirmed.some((existing) =>
      datesOverlap(start, end, toUtcMidnight(existing.checkInDate), toUtcMidnight(existing.checkOutDate))
    );

    if (hasConflict) {
      return res.status(409).json({
        message: 'Selected dates overlap with an existing confirmed reservation. Please choose different dates.'
      });
    }

    // Authoritative server-side price calculation
    const nightsCount = Math.round((end - start) / (1000 * 60 * 60 * 24));
    const pricePerNightSnapshot = Number(property.pricePerNight);
    const cleaningFee = Number(property.cleaningFee || 0);
    const nightsSubtotal = nightsCount * pricePerNightSnapshot;
    const serviceFee = Math.round(nightsSubtotal * SERVICE_FEE_RATE);
    const totalPrice = nightsSubtotal + cleaningFee + serviceFee;

    const isInstantPaid = paymentMethod === 'stripe_test' || paymentMethod === 'razorpay_test' || !paymentMethod;

    const booking = await BookingModel.create({
      propertyId: property._id.toString(),
      guestId: req.user.id,
      hostId: property.hostId.toString(),
      checkInDate: start.toISOString(),
      checkOutDate: end.toISOString(),
      numGuests: guestCount,
      nightsCount,
      pricePerNightSnapshot,
      cleaningFee,
      serviceFee,
      totalPrice,
      status: isInstantPaid ? 'confirmed' : 'pending',
      paymentStatus: isInstantPaid ? 'paid' : 'unpaid'
    });

    const populated = await BookingModel.findById(booking._id, true);
    res.status(201).json(populated);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error creating booking' });
  }
};

// @desc    Get bookings made by the logged-in guest
// @route   GET /api/bookings/guest
// @access  Private
export const getGuestBookings = async (req, res) => {
  try {
    const bookings = await BookingModel.find({ guestId: req.user.id }, true);
    const guestReviews = await ReviewModel.find({ guestId: req.user.id });
    const reviewedBookingIds = new Set(guestReviews.map((r) => r.bookingId?.toString()));

    const enriched = bookings.map((b) => ({
      ...b,
      hasReviewed: reviewedBookingIds.has(b._id.toString())
    }));

    res.json(enriched);
  } catch (error) {
    console.error('Get guest bookings error:', error);
    res.status(500).json({ message: 'Server error fetching your trips' });
  }
};

// @desc    Get incoming reservations for the logged-in host's properties
// @route   GET /api/bookings/host
// @access  Private
export const getHostBookings = async (req, res) => {
  try {
    const bookings = await BookingModel.find({ hostId: req.user.id }, true);
    res.json(bookings);
  } catch (error) {
    console.error('Get host bookings error:', error);
    res.status(500).json({ message: 'Server error fetching host reservations' });
  }
};

// @desc    Update booking status (confirm, complete, cancel)
// @route   PATCH /api/bookings/:id/status
// @access  Private
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

    const booking = await BookingModel.findById(req.params.id, true);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const isHost = booking.hostId.toString() === req.user.id.toString();
    const isGuest = booking.guestId.toString() === req.user.id.toString();

    if (!isHost && !isGuest) {
      return res.status(403).json({ message: 'Not authorized to modify this booking' });
    }

    if ((status === 'confirmed' || status === 'completed') && !isHost) {
      return res.status(403).json({ message: 'Only the property host can confirm or complete bookings' });
    }

    // If confirming a pending booking, verify no overlapping confirmed bookings exist
    if (status === 'confirmed' && booking.status !== 'confirmed') {
      const existingConfirmed = await BookingModel.find({
        propertyId: booking.propertyId,
        status: 'confirmed'
      });
      const conflict = existingConfirmed.some(
        (b) =>
          b._id.toString() !== booking._id.toString() &&
          datesOverlap(
            toUtcMidnight(booking.checkInDate),
            toUtcMidnight(booking.checkOutDate),
            toUtcMidnight(b.checkInDate),
            toUtcMidnight(b.checkOutDate)
          )
      );
      if (conflict) {
        return res.status(409).json({
          message: 'Cannot confirm: dates overlap with another confirmed booking'
        });
      }
    }

    const updates = { status };
    if (status === 'cancelled' && booking.paymentStatus === 'paid') {
      updates.paymentStatus = 'refunded';
    } else if (status === 'confirmed' && booking.paymentStatus === 'unpaid') {
      updates.paymentStatus = 'paid';
    }

    await BookingModel.findByIdAndUpdate(req.params.id, updates, { new: true });
    const refreshed = await BookingModel.findById(req.params.id, true);
    res.json(refreshed);
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error updating booking status' });
  }
};
