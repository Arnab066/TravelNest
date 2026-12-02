import express from 'express';
import {
  getListings,
  getMyProperties,
  getListingById,
  createListing,
  updateListing,
  deleteListing
} from '../controllers/listingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getListings);
router.get('/my-properties', protect, getMyProperties);
router.get('/:id', getListingById);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);

export default router;
