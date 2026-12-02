import { ReviewModel, BookingModel } from '../models/dbStore.js';

// @desc    Create a review for a completed/confirmed stay
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
  try {
    const { propertyId, bookingId, rating, comment } = req.body;

    if (!propertyId || !rating || !comment || !comment.trim()) {
      return res.status(400).json({ message: 'Property ID, rating (1-5), and comment are required' });
    }

    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5 stars' });
    }

    let targetBooking = null;
    if (bookingId) {
      targetBooking = await BookingModel.findById(bookingId);
      if (!targetBooking || targetBooking.guestId.toString() !== req.user.id.toString()) {
        return res.status(403).json({ message: 'Invalid booking for review' });
      }
      if (!['confirmed', 'completed'].includes(targetBooking.status)) {
        return res.status(400).json({ message: 'Only confirmed or completed stays can be reviewed' });
      }
    } else {
      const bookings = await BookingModel.find({
        propertyId,
        guestId: req.user.id
      });
      targetBooking = bookings.find((b) => ['confirmed', 'completed'].includes(b.status));
      if (!targetBooking) {
        return res.status(400).json({ message: 'You need a confirmed or completed stay to review this property' });
      }
    }

    const existing = await ReviewModel.findOne({ bookingId: targetBooking._id.toString() });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted a review for this stay' });
    }

    const review = await ReviewModel.create({
      propertyId: propertyId.toString(),
      bookingId: targetBooking._id.toString(),
      guestId: req.user.id,
      rating: numericRating,
      comment: comment.trim()
    });

    res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Server error creating review' });
  }
};

// @desc    Get all reviews for a property
// @route   GET /api/reviews/property/:id  (and /api/reviews/listing/:id)
// @access  Public
export const getReviewsForProperty = async (req, res) => {
  try {
    const reviews = await ReviewModel.find({ propertyId: req.params.id }, true);
    res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error fetching reviews' });
  }
};
