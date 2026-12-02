import express from 'express';
import {
  getUnavailableDates,
  createBooking,
  getGuestBookings,
  getHostBookings,
  updateBookingStatus
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/unavailable-dates/:propertyId', getUnavailableDates);
router.get('/guest', protect, getGuestBookings);
router.get('/host', protect, getHostBookings);
router.get('/', protect, getGuestBookings);
router.post('/', protect, createBooking);
router.patch('/:id/status', protect, updateBookingStatus);

export default router;
